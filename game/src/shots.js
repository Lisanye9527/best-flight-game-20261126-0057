// Deterministic screenshot scenes: advance the real flight model with a simple
// ring-chasing autopilot for a fixed time, so ?shot= frames are repeatable.
import { TICK } from './config.js';
import { SCR_OVER, SCR_PLAY, SCR_TITLE } from './render.js';

function pilot(state) {
  const next = state.rings.find((r) => !r.passed && !r.missed);
  if (!next) return { pitch: state.alt > 40 ? -0.2 : 0.3, roll: -state.x * 0.8, throttle: -0.2 };
  return {
    pitch: Math.max(-1, Math.min(1, (next.alt - state.alt) / 45)),
    roll: Math.max(-1, Math.min(1, (next.x - state.x) * 1.6)),
    throttle: 0,
  };
}
export function stageShot(name, world) {
  world.reset();
  if (name === 'play' || name === 'play2') {
    const secs = name === 'play' ? 14 : 30;
    for (let i = 0; i < secs / TICK; i++) world.step(TICK, pilot(world.state));
    return { screen: SCR_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    for (let i = 0; i < 95 / TICK && !world.state.over; i++) world.step(TICK, pilot(world.state));
    if (!world.state.over) { // force a representative end frame if the pilot landed the course early in sim time
      for (let i = 0; i < 60 / TICK && !world.state.over; i++) world.step(TICK, { pitch: 0, roll: 0, throttle: 0.4 });
    }
    return { screen: SCR_OVER, best: world.state.score };
  }
  for (let i = 0; i < 3 / TICK; i++) world.step(TICK, { pitch: 0, roll: 0, throttle: 0 });
  return { screen: SCR_TITLE, best: 0 };
}
