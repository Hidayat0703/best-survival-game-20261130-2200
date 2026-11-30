// Wolves telegraph a lunge, respect a living fire, and retreat from a spear hit.
import { CYCLE, distance } from './config.js';
export function updateWolves(state, dt, say, burst) {
  const p = state.player;
  if (state.elapsed > 64 && state.wolves.length === 0) {
    state.wolves.push({ x: 1190, y: 405, hp: 3, kind: 'Ridge wolf', cooldown: 0, windup: 0, flee: 0, angle: 2.3 });
    state.wolves.push({ x: 620, y: 815, hp: 3, kind: 'Ash wolf', cooldown: 0, windup: 0, flee: 0, angle: -0.7 });
    state.wolves.push({ x: 1280, y: 800, hp: 3, kind: 'Ridge wolf', cooldown: 0, windup: 0, flee: 0, angle: -2.3 });
    say('A howl beyond the pines. The pack has found you.', 'warning');
  }
  for (const wolf of state.wolves) {
    if (wolf.hp <= 0) continue;
    const d = distance(wolf, p);
    let a = Math.atan2(p.y - wolf.y, p.x - wolf.x);
    wolf.angle = a;
    wolf.cooldown = Math.max(0, wolf.cooldown - dt); wolf.flee = Math.max(0, wolf.flee - dt);
    if (state.elapsed >= CYCLE.dawn) { a += Math.PI; wolf.x += Math.cos(a) * 90 * dt; wolf.y += Math.sin(a) * 90 * dt; continue; }
    const fire = state.camp && state.camp.fuel > 0 ? state.camp : null;
    const fireRadius = fire ? 95 + fire.fuel * .8 : 0;
    const safe = fire && distance(p, fire) < fireRadius - 18;
    if (fire && distance(wolf, fire) < fireRadius + 20) {
      const away = Math.atan2(wolf.y - fire.y, wolf.x - fire.x);
      wolf.x += Math.cos(away) * 45 * dt; wolf.y += Math.sin(away) * 45 * dt;
    } else if (wolf.flee > 0 || (p.torch > 0 && d < 104)) {
      wolf.x -= Math.cos(a) * 43 * dt; wolf.y -= Math.sin(a) * 43 * dt;
    } else if (!(safe && d < 205)) {
      const speed = wolf.windup > 0 ? 0 : 33;
      wolf.x += Math.cos(a) * speed * dt; wolf.y += Math.sin(a) * speed * dt;
    } else {
      const orbit = Math.atan2(wolf.y - fire.y, wolf.x - fire.x) + .11 * dt;
      const radius = Math.max(fireRadius + 26, distance(wolf, fire));
      wolf.x = fire.x + Math.cos(orbit) * radius; wolf.y = fire.y + Math.sin(orbit) * radius;
    }
    if (d < 58 && !safe && wolf.cooldown <= 0) wolf.windup += dt;
    else wolf.windup = 0;
    if (wolf.windup > .55) {
      wolf.windup = 0; wolf.cooldown = 1.9;
      if (p.hurt <= 0 && p.dodge <= 0) { p.health = Math.max(0, p.health - 15); p.hurt = .8; burst(p.x, p.y - 12, '#ec7c6c'); state.cue = 'hurt'; }
    }
  }
  // Pack members claim their own space instead of collapsing into one sprite.
  for (let i=0;i<state.wolves.length;i++) for(let j=i+1;j<state.wolves.length;j++) {
    const a=state.wolves[i], b=state.wolves[j];
    if(a.hp<=0||b.hp<=0) continue;
    const d=distance(a,b);
    if(d<110) { const angle=Math.atan2(b.y-a.y,b.x-a.x),push=(110-d)*Math.min(.5,dt*3); a.x-=Math.cos(angle)*push;a.y-=Math.sin(angle)*push;b.x+=Math.cos(angle)*push;b.y+=Math.sin(angle)*push; }
  }
}
export function strikeWolves(state, pointer, burst, floating) {
  const p = state.player;
  const wolf = state.wolves.find(w => w.hp > 0 && distance(w, pointer) < 65 && distance(w, p) < (p.spear ? 134 : 62));
  if (!wolf) return false;
  wolf.hp -= p.spear ? 2 : 1; wolf.flee = 1.6; wolf.windup = 0;
  burst(wolf.x, wolf.y, '#f5cba0'); state.cue = 'gather';
  if (wolf.hp <= 0) { state.stats.kills++; floating('Pack driven back', wolf.x, wolf.y - 35); }
  return true;
}
