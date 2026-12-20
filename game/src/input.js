// input.js — keyboard and mouse, turned into one steering request per frame.
export function makeInput(canvas, hooks) {
  const keys = new Set();
  const mouse = { x: 0.5, y: 0.5, active: false };
  addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) hooks.key(e.code);
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = (e.clientY - r.top) / r.height;
    mouse.active = true;
  });
  canvas.addEventListener('mousedown', () => hooks.click());
  canvas.addEventListener('mouseleave', () => { mouse.active = false; });

  return {
    read() {
      let bank = 0, pitch = 0, throttle = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) bank -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) bank += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) pitch -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) pitch += 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) throttle += 1;
      if (keys.has('ControlLeft') || keys.has('ControlRight')) throttle -= 1;
      if (mouse.active && bank === 0 && pitch === 0) {
        bank = Math.max(-1, Math.min(1, (mouse.x - 0.5) * 2.6));
        pitch = Math.max(-1, Math.min(1, (0.5 - mouse.y) * 2.2));
      }
      return { bank, pitch, throttle };
    },
  };
}
