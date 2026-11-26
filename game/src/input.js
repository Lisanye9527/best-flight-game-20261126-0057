// Flight controls: held keys drive pitch / roll / throttle axes, taps queue one-shot actions.
export const ACT_START = 1;
export const ACT_PAUSE = 2;

const PITCH_UP = new Set(['ArrowDown', 'KeyS']);
const PITCH_DOWN = new Set(['ArrowUp', 'KeyW']);
const ROLL_LEFT = new Set(['ArrowLeft', 'KeyA']);
const ROLL_RIGHT = new Set(['ArrowRight', 'KeyD']);
const THROTTLE_UP = new Set(['ShiftLeft', 'ShiftRight', 'KeyE']);
const THROTTLE_DOWN = new Set(['ControlLeft', 'KeyQ']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  const held = new Set();
  let queued = 0;
  let mousePitch = 0;
  let mouseRoll = 0;
  let mouseDown = false;

  window.addEventListener('keydown', (ev) => {
    held.add(ev.code);
    if (CONFIRM.has(ev.code) && !ev.repeat) queued |= ACT_START;
    else if (PAUSE.has(ev.code) && !ev.repeat) queued |= ACT_PAUSE;
    if ([...PITCH_UP, ...PITCH_DOWN, ...ROLL_LEFT, ...ROLL_RIGHT].includes(ev.code)) ev.preventDefault();
  });
  window.addEventListener('keyup', (ev) => held.delete(ev.code));
  window.addEventListener('blur', () => held.clear());
  target.addEventListener('pointerdown', (ev) => { mouseDown = true; queued |= ACT_START; updateMouse(ev); });
  target.addEventListener('pointerup', () => { mouseDown = false; mousePitch = 0; mouseRoll = 0; });
  target.addEventListener('pointermove', (ev) => { if (mouseDown) updateMouse(ev); });
  function updateMouse(ev) {
    const r = target.getBoundingClientRect();
    mouseRoll = ((ev.clientX - r.left) / r.width - 0.5) * 2;
    mousePitch = ((ev.clientY - r.top) / r.height - 0.5) * 2;
  }
  const any = (set) => [...set].some((c) => held.has(c));
  return {
    axes() {
      return {
        pitch: (any(PITCH_UP) ? 1 : 0) - (any(PITCH_DOWN) ? 1 : 0) + mousePitch,
        roll: (any(ROLL_RIGHT) ? 1 : 0) - (any(ROLL_LEFT) ? 1 : 0) + mouseRoll,
        throttle: (any(THROTTLE_UP) ? 1 : 0) - (any(THROTTLE_DOWN) ? 1 : 0),
      };
    },
    takeActions() { const a = queued; queued = 0; return a; },
  };
}
