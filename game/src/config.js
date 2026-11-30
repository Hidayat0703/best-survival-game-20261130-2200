// Survival tuning, shared by simulation and interface. Seconds are simulation seconds.
export const VIEW = { width: 1280, height: 720 };
export const MAP = { width: 1800, height: 1200 };
export const STEP = 1 / 60;
export const SEED = 1839;
export const CYCLE = { dusk: 50, night: 72, dawn: 148, end: 160 };
export const RIDGE = { x: 900, y: 580 };
export const PLAYER = { speed: 176, reach: 120, attackDelay: 0.36 };
export const COLORS = {
  ink: '#0b1c23', panel: '#102a30', border: '#55706c', paper: '#f6e6c5',
  muted: '#9db4ac', gold: '#ffcb77', flame: '#ff844d', mint: '#b3d3a2', red: '#ef806c',
};
export const RECIPES = [
  { key: 'Digit1', title: 'Campfire', wood: 4, stone: 3, hint: 'A circle the wolves cannot cross' },
  { key: 'Digit2', title: 'Torch', wood: 2, stone: 1, hint: 'Carry the light. It burns away.' },
  { key: 'Digit3', title: 'Ridge spear', wood: 3, stone: 2, hint: 'Keep teeth beyond arm’s reach' },
];
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function timeOfDay(elapsed) {
  if (elapsed >= CYCLE.dawn) return 'DAWN';
  if (elapsed >= CYCLE.night) return 'NIGHT';
  if (elapsed >= CYCLE.dusk) return 'DUSK';
  return 'DAY';
}
