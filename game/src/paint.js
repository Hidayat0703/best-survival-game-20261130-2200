// Small shared canvas primitives. All artwork is drawn from these shapes.
import { COLORS } from './config.js';
export function polygon(c, points, fill, stroke = null, width = 1) {
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
export function ellipse(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
export function line(c, points, color, width = 1) {
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
export function text(c, value, x, y, size = 16, color = COLORS.paper, align = 'left', weight = 500, family = 'sans-serif') {
  c.font = `${weight} ${size}px ${family}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(value, x, y);
}
export function panel(c, x, y, w, h, fill = COLORS.panel) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, 7); c.fill();
  c.strokeStyle = '#6b827357'; c.lineWidth = 1; c.stroke();
}
export function glow(c, x, y, radius, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius); g.addColorStop(0, color); g.addColorStop(1, '#ffbd5a00');
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
