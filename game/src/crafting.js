// Resource exchange rules. Wood buys safety, portable light, or reach.
import { RECIPES, RIDGE, distance } from './config.js';
export function craft(state, index, say, burst) {
  const recipe = RECIPES[index], bag = state.inventory, p = state.player;
  if (index === 0 && state.camp) { say('The hearth is built. [F] adds wood to its fire.'); return; }
  if (index === 0 && distance(p, RIDGE) > 180) { say('Build on the sheltered hearth stones at the ridge.'); return; }
  if (index === 1 && p.torch > 20) { say('Your torch is still burning. Save the wood.'); return; }
  if (index === 2 && p.spear) { say('Spear equipped. Click a wolf to thrust.'); return; }
  if (bag.wood < recipe.wood || bag.stone < recipe.stone) { say(`Need ${recipe.wood} wood + ${recipe.stone} stone for ${recipe.title.toLowerCase()}.`, 'deny'); return; }
  bag.wood -= recipe.wood; bag.stone -= recipe.stone;
  if (index === 0) state.camp = { ...RIDGE, fuel: 100 };
  if (index === 1) p.torch = 100;
  if (index === 2) p.spear = true;
  state.stats.crafted++;
  burst(index === 0 ? RIDGE.x : p.x, index === 0 ? RIDGE.y : p.y, '#ffbf65', 22);
  say(index === 0 ? 'Campfire built. Its light turns the pack away.' : index === 1 ? 'Torch lit. Rain consumes the flame.' : 'Spear ready. Two good thrusts turn a wolf back.');
}
export function tendFire(state, say, floating) {
  if (!state.camp || distance(state.player, state.camp) > 170) { say('Move close to your campfire to tend it.'); return; }
  if (state.inventory.wood <= 0) { say('No wood left. Gather more before the flame dies.', 'deny'); return; }
  if (state.camp.fuel > 85) { say('The fire is strong. Save your timber.'); return; }
  state.inventory.wood--; state.camp.fuel = Math.min(100, state.camp.fuel + 25); state.stats.fed++;
  floating('+25 fire', state.camp.x, state.camp.y - 55); say('One log for a little more dawn.');
}
