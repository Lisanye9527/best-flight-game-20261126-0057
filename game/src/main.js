// Boot, screens and the fixed-step loop for Sky Circuit.
// ?seed=N fixes the course layout. ?shot=start|play|play2|end&seed=N stages a scene.
import { BEST_KEY, TICK } from './config.js';
import { createWorld, EV_LANDED, EV_RING } from './world.js';
import { ACT_PAUSE, ACT_START, createInput } from './input.js';
import { createRenderer, SCR_OVER, SCR_PAUSED, SCR_PLAY, SCR_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);

function readBest() { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ } }

if (shot) {
  const scene = stageShot(shot, world);
  let painted = 0;
  const paint = () => {
    renderer.draw(world.state, scene.screen, scene.best);
    if (++painted < 3) requestAnimationFrame(paint); else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas);
  let screen = SCR_TITLE;
  let best = readBest();
  let acc = 0; let last = performance.now();
  const announce = (m) => { status.textContent = m; };
  function start() { world.reset(); screen = SCR_PLAY; announce('Airborne. Fly through the gold rings.'); }
  function finish() {
    screen = SCR_OVER;
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
    announce(`${world.state.message} Score ${world.state.score}.`);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, MAX_FRAME); last = now;
    const acts = input.takeActions();
    if ((acts & ACT_START) && (screen === SCR_TITLE || screen === SCR_OVER)) start();
    else if ((acts & ACT_PAUSE) && screen === SCR_PLAY) { screen = SCR_PAUSED; announce('Paused.'); }
    else if ((acts & (ACT_PAUSE | ACT_START)) && screen === SCR_PAUSED) screen = SCR_PLAY;
    if (screen === SCR_PLAY) {
      while (acc >= TICK && screen === SCR_PLAY) {
        const ev = world.step(TICK, input.axes());
        acc -= TICK;
        if (world.state.over) { finish(); break; }
        if (ev & EV_RING) announce('Ring! Plus 150.');
        if (ev & EV_LANDED) announce('Landed.');
      }
    } else acc = 0;
    renderer.draw(world.state, screen, best);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCR_PLAY) screen = SCR_PAUSED;
  });
  announce('Sky Circuit. Press Space to take off.');
  requestAnimationFrame(frame);
}
