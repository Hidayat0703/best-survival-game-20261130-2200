// The survival simulation: gathering, hunger, fuel and the one-night win condition.
// No browser objects or drawing here; every random decision comes from the seed.
import { CYCLE, MAP, PLAYER, RIDGE, clamp, distance, timeOfDay } from './config.js';
import { createRandom } from './random.js';
import { craft, tendFire } from './crafting.js';
import { updateWolves, strikeWolves } from './creatures.js';

export function createWorld(seed) {
  const random = createRandom(seed);
  const resources = [];
  const add = (kind, x, y) => resources.push({ kind, x, y, hp: kind === 'wood' ? 3 : kind === 'stone' ? 2 : 1, depleted: false, shake: 0, variant: random() });
  // The first resources teach the loop without asking the player to cross the map.
  add('wood', 800, 660); add('stone', 950, 710); add('berry', 1030, 610);
  add('wood', 720, 540); add('stone', 1030, 470); add('wood', 1110, 550);
  add('berry', 790, 420); add('wood', 1180, 740); add('stone', 720, 790);
  for (let i = 0; i < 64; i++) {
    const x = 90 + random() * 1620, y = 160 + random() * 950;
    if (Math.hypot(x - 900, y - 610) < 315) continue;
    add(i % 7 === 0 ? 'berry' : i % 4 === 0 ? 'stone' : 'wood', x, y);
  }
  const flecks = Array.from({ length: 650 }, () => ({ x: random() * MAP.width, y: random() * MAP.height,
    r: random() * 3 + 1, v: random(), a: random() * 6.28 }));
  const state = {
    phase: 'title', elapsed: 0, day: 1, weather: 'Clear skies', player: { x: 900, y: 650, facing: -0.7, health: 100, hunger: 100, torch: 0, spear: false, attack: 0, hurt: 0, dash: 0, dodge: 0 },
    inventory: { wood: 0, stone: 0, berry: 0 }, camp: null, resources, flecks, wolves: [],
    particles: [], floats: [], message: 'Gather before the ridge grows dark.', messageTime: 5,
    stats: { gathered: 0, crafted: 0, kills: 0, eaten: 0, fed: 0 }, cue: null,
  };
  function say(text, cue = 'craft') { state.message = text; state.messageTime = 4; state.cue = cue; }
  function burst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) state.particles.push({ x, y, vx: (random() - .5) * 120, vy: -20 - random() * 100, life: .5 + random() * .4, color });
  }
  function floating(text, x, y, color = '#ffcf81') { state.floats.push({ text, x, y, life: 1.5, color }); }
  function interact(pointer) {
    const p = state.player;
    if (p.attack > 0) return;
    p.attack = PLAYER.attackDelay;
    p.facing = Math.atan2(pointer.y - p.y, pointer.x - p.x);
    if (strikeWolves(state, pointer, burst, floating)) return;
    const target = resources.filter(r => !r.depleted && distance(r, p) < PLAYER.reach && distance(r, pointer) < 72)
      .sort((a, b) => distance(a, pointer) - distance(b, pointer))[0];
    if (!target) { state.cue = 'swing'; return; }
    target.hp--; target.shake = .25;
    state.cue = 'gather';
    burst(target.x, target.y - 20, target.kind === 'stone' ? '#b9c7bf' : target.kind === 'berry' ? '#eb8d8b' : '#e5bd7b');
    if (target.hp <= 0) {
      target.depleted = true;
      const amount = target.kind === 'wood' ? 4 : 3;
      state.inventory[target.kind] += amount;
      state.stats.gathered += amount;
      floating(`+${amount} ${target.kind === 'berry' ? 'berries' : target.kind}`, target.x, target.y - 55);
      if (state.stats.gathered === 4) say('Timber collected. Find stone; build with [1].', 'gather');
    }
  }
  function start() { state.phase = 'play'; state.cue = 'craft'; }
  function step(dt, input) {
    if (state.phase !== 'play') return;
    const p = state.player;
    const nearFire = state.camp && state.camp.fuel > 0 && distance(p, state.camp) < 160;
    const resting = input.rest && nearFire && !input.x && !input.y;
    const delta = dt * (resting ? 4 : 1);
    const before = timeOfDay(state.elapsed);
    state.elapsed += delta;
    const period = timeOfDay(state.elapsed);
    state.weather = state.elapsed >= CYCLE.dusk && state.elapsed < CYCLE.dawn ? 'Ridge rain' : 'Clear skies';
    if (period !== before) say(period === 'NIGHT' ? 'The pack is here. Stay in the firelight.' : period === 'DUSK' ? 'Rain on the ridge. Keep an ember alive.' : 'First light. Hold on.', 'warning');
    p.attack = Math.max(0, p.attack - delta); p.hurt = Math.max(0, p.hurt - delta);
    p.dash = Math.max(0, p.dash - delta); p.dodge = Math.max(0, p.dodge - delta);
    const speed = p.dodge > 0 ? PLAYER.speed * 2.6 : PLAYER.speed;
    const length = Math.hypot(input.x, input.y) || 1;
    p.x = clamp(p.x + input.x / length * speed * delta, 80, MAP.width - 80);
    p.y = clamp(p.y + input.y / length * speed * delta, 170, MAP.height - 80);
    if (input.x || input.y) p.facing = Math.atan2(input.y, input.x);
    p.hunger = Math.max(0, p.hunger - delta * (.27 + (input.x || input.y ? .12 : 0)));
    if (p.hunger <= 0) p.health = Math.max(0, p.health - delta * 2.6);
    if (nearFire && p.hunger > 20) p.health = Math.min(100, p.health + delta * .65);
    if (p.torch > 0 && state.elapsed > CYCLE.dusk) p.torch = Math.max(0, p.torch - delta * .60);
    if (state.camp) state.camp.fuel = Math.max(0, state.camp.fuel - delta * (state.weather === 'Ridge rain' ? 1.02 : .32));
    for (const key of input.presses) {
      if (key === 'Click') interact(input.pointer);
      if (/^Digit[123]$/.test(key)) craft(state, Number(key.at(-1)) - 1, say, burst);
      if (key === 'KeyF') tendFire(state, say, floating);
      if (key === 'KeyE' && state.inventory.berry > 0 && p.hunger < 98) {
        state.inventory.berry--; p.hunger = Math.min(100, p.hunger + 25); state.stats.eaten++;
        floating('+25 hunger', p.x, p.y - 45, '#c4df9c'); state.cue = 'eat';
      }
      if (key === 'Space' && p.dash <= 0 && p.hunger > 6) { p.dodge = .25; p.dash = 2; p.hunger -= 6; state.cue = 'swing'; }
    }
    updateWolves(state, delta, say, burst);
    for (const node of resources) node.shake = Math.max(0, node.shake - delta);
    for (const particle of state.particles) { particle.x += particle.vx * delta; particle.y += particle.vy * delta; particle.vy += 160 * delta; particle.life -= delta; }
    for (const float of state.floats) { float.y -= 24 * delta; float.life -= delta; }
    state.particles = state.particles.filter(particle => particle.life > 0);
    state.floats = state.floats.filter(float => float.life > 0);
    state.messageTime = Math.max(0, state.messageTime - delta);
    if (p.health <= 0) state.phase = 'lost';
    else if (state.elapsed >= CYCLE.end) { state.day = 2; state.phase = 'won'; state.cue = 'win'; }
  }
  return { state, start, step, say };
}
