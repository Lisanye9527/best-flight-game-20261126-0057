// Flight model and course state. No DOM, no drawing: step(dt, axes) advances the plane
// along the valley, checks rings, the ground and the final runway.
import { COURSE, PLANE } from './config.js';
import { seededRandom } from './rng.js';

export const EV_RING = 1;
export const EV_MISS = 2;
export const EV_CRASH = 4;
export const EV_LANDED = 8;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function buildRings(rand) {
  const rings = [];
  for (let i = 0; i < COURSE.ringCount; i++) {
    rings.push({
      z: 420 + i * COURSE.ringEvery + rand() * 90,
      x: (rand() * 2 - 1) * 0.55,
      alt: 70 + rand() * 150,
      radius: 34,
      passed: false, missed: false,
    });
  }
  return rings;
}

export function createWorld(seed) {
  const rand = seededRandom(seed);
  const state = {
    x: 0, alt: PLANE.startAlt, speed: PLANE.startSpeed,
    dist: 0, heading: 0, bank: 0, pitch: 0, throttle: 0.55,
    rings: buildRings(rand), ringsHit: 0, score: 0,
    time: 0, over: false, landed: false, message: '',
    flash: 0,
  };
  function reset() {
    const r = seededRandom(seed);
    Object.assign(state, {
      x: 0, alt: PLANE.startAlt, speed: PLANE.startSpeed, dist: 0, heading: 0,
      bank: 0, pitch: 0, throttle: 0.55, rings: buildRings(r), ringsHit: 0,
      score: 0, time: 0, over: false, landed: false, message: '', flash: 0,
    });
  }
  function step(dt, axes) {
    if (state.over) return 0;
    let ev = 0;
    state.time += dt;
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    state.throttle = clamp(state.throttle + axes.throttle * 0.45 * dt, 0, 1);
    const targetSpeed = PLANE.minSpeed + state.throttle * (PLANE.maxSpeed - PLANE.minSpeed);
    state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 1.6);
    state.pitch = clamp(axes.pitch, -1, 1);
    state.bank += ((clamp(axes.roll, -1, 1)) - state.bank) * Math.min(1, dt * 6);
    state.alt = clamp(state.alt + state.pitch * PLANE.pitchRate * dt - (state.speed < 34 ? 9 * dt : 0), PLANE.minAlt, PLANE.maxAlt);
    state.x = clamp(state.x + state.bank * PLANE.rollRate * dt * 0.55, -1.25, 1.25);
    state.heading = (state.heading + state.bank * 14 * dt + 360) % 360;
    state.dist += state.speed * dt;
    state.score = Math.floor(state.dist / 10) + state.ringsHit * 150;

    for (const ring of state.rings) {
      if (ring.passed || ring.missed) continue;
      if (state.dist >= ring.z) {
        const dx = (state.x - ring.x) * 90;
        const dy = state.alt - ring.alt;
        if (Math.hypot(dx, dy) <= ring.radius) {
          ring.passed = true; state.ringsHit += 1; state.flash = 0.7; ev |= EV_RING;
        } else { ring.missed = true; ev |= EV_MISS; }
      }
    }
    if (state.alt <= 2 && state.dist < COURSE.runwayAt - 260) {
      state.over = true; state.message = 'Crashed into the valley floor'; ev |= EV_CRASH;
    } else if (state.dist >= COURSE.runwayAt) {
      state.over = true;
      const grade = state.ringsHit >= 10 ? 'S' : state.ringsHit >= 7 ? 'A' : state.ringsHit >= 4 ? 'B' : 'C';
      if (state.alt <= 26 && state.speed <= 62 && Math.abs(state.x) < 0.42) {
        state.landed = true; state.score += 400; state.message = `Smooth landing! Pilot grade ${grade}`; ev |= EV_LANDED;
      } else if (state.alt <= 8) {
        state.landed = true; state.score += 150; state.message = `Rough landing — down but safe. Grade ${grade}`; ev |= EV_LANDED;
      } else {
        state.message = 'Flew past the runway — flight over'; ev |= EV_CRASH;
      }
    }
    return ev;
  }
  return { state, reset, step };
}
