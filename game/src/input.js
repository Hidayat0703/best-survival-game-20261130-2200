// Real DOM input only. Presses are consumed once; held keys steer every fixed step.
export function createInput(canvas) {
  const held = new Set();
  const presses = [];
  let pointer = { x: 640, y: 360 };
  const allowed = /^(Key[WASDEFRP]|Arrow(Up|Down|Left|Right)|Digit[123]|Space|Enter|Escape)$/;
  window.addEventListener('keydown', (event) => {
    if (!allowed.test(event.code)) return;
    event.preventDefault();
    held.add(event.code);
    if (!event.repeat) presses.push(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  function locate(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer = { x: (event.clientX - bounds.left) * 1280 / bounds.width,
      y: (event.clientY - bounds.top) * 720 / bounds.height };
  }
  canvas.addEventListener('pointermove', locate);
  canvas.addEventListener('pointerdown', (event) => { locate(event); presses.push('Click'); });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return {
    read() {
      return { x: Number(held.has('KeyD') || held.has('ArrowRight')) - Number(held.has('KeyA') || held.has('ArrowLeft')),
        y: Number(held.has('KeyS') || held.has('ArrowDown')) - Number(held.has('KeyW') || held.has('ArrowUp')),
        rest: held.has('KeyR'), pointer, presses: presses.splice(0) };
    },
  };
}
