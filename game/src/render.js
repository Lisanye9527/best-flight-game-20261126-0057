// Chase-view renderer: sky, hills, perspective valley floor with fields, a river and a
// road, the runway near the end of the course, target rings, the plane and the HUD.
import { COLORS, COURSE, FONT, VIEW } from './config.js';

export const SCR_TITLE = 'title';
export const SCR_PLAY = 'play';
export const SCR_PAUSED = 'paused';
export const SCR_OVER = 'over';

const FOCAL = 340;
function project(state, wx, alt, z) {
  const dz = Math.max(18, z - state.dist);
  const s = FOCAL / dz;
  return {
    x: VIEW.w / 2 + (wx - state.x) * 620 * s - state.bank * 26 * s,
    y: VIEW.horizon + (state.alt - alt) * 2.1 * s + 150 * s,
    s,
  };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const r = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * r);
    canvas.height = Math.round(window.innerHeight * r);
    view.scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
    view.x = (canvas.width - VIEW.w * view.scale) / 2;
    view.y = (canvas.height - VIEW.h * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function txt(v, x, y, size, color, align = 'left', bold = false) {
    ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(v, x, y);
  }
  function ground(state) {
    // Perspective strips: near strips are tall, far strips thin. One scale rules
    // every width: pxPer = FOCAL / dz pixels per world unit at that depth.
    let y = VIEW.h;
    let dz = 14;
    while (y > VIEW.horizon) {
      const z = state.dist + dz;
      const seg = Math.floor(z / 90);
      const palette = [COLORS.fieldA, COLORS.fieldB, COLORS.fieldC, COLORS.fieldD];
      const pxPer = FOCAL / dz;
      const h = Math.max(2, dz * 0.5);
      const cx = VIEW.w / 2 - state.x * 46 * pxPer - state.bank * 18;
      const riverHalf = 15 * pxPer;
      const roadHalf = 3.2 * pxPer;
      // Fields: left and right of the river/road corridor, checker by segment.
      ctx.fillStyle = palette[seg % 4];
      ctx.fillRect(0, y - h, VIEW.w, h + 1);
      ctx.fillStyle = palette[(seg + 2) % 4];
      ctx.fillRect(cx, y - h, VIEW.w - cx, h + 1);
      // The river runs along the left of the road for a few segments at a time.
      if (seg % 11 < 4) {
        ctx.fillStyle = COLORS.river;
        ctx.fillRect(cx - riverHalf * 2 - roadHalf, y - h, riverHalf * 2, h + 1);
      }
      // Centre road with a dashed line.
      ctx.fillStyle = COLORS.road;
      ctx.fillRect(cx - roadHalf, y - h, roadHalf * 2, h + 1);
      if (seg % 2 === 0) {
        ctx.fillStyle = COLORS.roadLine;
        ctx.fillRect(cx - Math.max(1, roadHalf * 0.12), y - h, Math.max(2, roadHalf * 0.24), h + 1);
      }
      y -= h; dz *= 1.3;
    }
    ctx.fillStyle = COLORS.farHill;
    ctx.beginPath(); ctx.moveTo(0, VIEW.horizon);
    for (let x = 0; x <= VIEW.w; x += 80) ctx.lineTo(x, VIEW.horizon - 34 - Math.abs(Math.sin((x + state.dist * 0.4) * 0.01)) * 46);
    ctx.lineTo(VIEW.w, VIEW.horizon); ctx.closePath(); ctx.fill();
  }
  function runway(state) {
    const dz = COURSE.runwayAt - state.dist;
    if (dz < -80 || dz > 1700) return;
    const near = project(state, 0, 0, COURSE.runwayAt);
    const far = project(state, 0, 0, COURSE.runwayAt + 420);
    const wNear = 190 * near.s * 3.2, wFar = 190 * far.s * 3.2;
    ctx.fillStyle = COLORS.runway;
    ctx.beginPath();
    ctx.moveTo(far.x - wFar / 2, far.y); ctx.lineTo(far.x + wFar / 2, far.y);
    ctx.lineTo(near.x + wNear / 2, near.y); ctx.lineTo(near.x - wNear / 2, near.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = COLORS.runwayMark; ctx.lineWidth = Math.max(1, 4 * near.s);
    ctx.beginPath(); ctx.moveTo((far.x + near.x) / 2, far.y); ctx.lineTo((far.x + near.x) / 2, near.y); ctx.stroke();
    txt('RUNWAY', near.x, near.y + 26, Math.max(12, 30 * near.s), COLORS.runwayMark, 'center', true);
  }
  function scenery(state) {
    // Clouds drift slowly overhead; town blocks and trees sit at fixed course spots.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 263 - state.dist * 0.6) % 1500 + 1500) % 1500 - 110;
      const cy = 46 + (i % 3) * 44;
      ctx.beginPath(); ctx.ellipse(cx, cy, 62, 17, 0, 0, Math.PI * 2); ctx.ellipse(cx + 34, cy + 4, 42, 13, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 26; i++) {
      const z = 260 + i * 197;
      const side = i % 2 === 0 ? -1 : 1;
      const wx = side * (0.85 + (i % 5) * 0.16);
      const dz = z - state.dist;
      if (dz < 20 || dz > 1300) continue;
      const p = project(state, wx, 0, z);
      const s = Math.min(54, Math.max(2, 26 * p.s * 3));
      if (i % 4 === 0) { // town block with a roof
        ctx.fillStyle = COLORS.town; ctx.fillRect(p.x - s / 2, p.y - s, s, s);
        ctx.fillStyle = COLORS.roof; ctx.beginPath(); ctx.moveTo(p.x - s / 2, p.y - s); ctx.lineTo(p.x, p.y - s * 1.45); ctx.lineTo(p.x + s / 2, p.y - s); ctx.closePath(); ctx.fill();
      } else { // tree
        ctx.fillStyle = COLORS.tree; ctx.beginPath(); ctx.arc(p.x, p.y - s * 0.7, s * 0.55, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(p.x - 2, p.y - s * 0.5, 4, s * 0.5);
      }
    }
  }
  function rings(state) {
    const sorted = [...state.rings].sort((a, b) => b.z - a.z);
    for (const ring of sorted) {
      if (ring.passed || ring.missed) continue;
      const dz = ring.z - state.dist;
      if (dz < 10 || dz > 1100) continue;
      const p = project(state, ring.x * 1.4, ring.alt, ring.z);
      const r = Math.min(330, ring.radius * p.s * 1.55);
      ctx.lineWidth = Math.max(3, 9 * p.s);
      ctx.strokeStyle = COLORS.ring;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function plane(state) {
    const cx = VIEW.w / 2, cy = 520 + (state.pitch * -26);
    // Soft shadow on the valley floor: tighter and darker the lower the plane flies.
    const shScale = Math.max(0.35, 1 - state.alt / 420);
    ctx.fillStyle = `rgba(0,0,0,${0.10 + shScale * 0.16})`;
    ctx.beginPath(); ctx.ellipse(cx + 26, 690, 120 * shScale, 13 * shScale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(state.bank * 0.5);
    // Spinning propeller blur at the nose (top of the chase view).
    ctx.fillStyle = 'rgba(230,240,245,0.45)';
    ctx.beginPath(); ctx.ellipse(0, -58, 30 + Math.sin(state.time * 40) * 3, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLORS.planeWing;
    ctx.beginPath(); ctx.moveTo(-92, 12); ctx.lineTo(92, 12); ctx.lineTo(58, 30); ctx.lineTo(-58, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = COLORS.planeBody;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLORS.planeTrim;
    ctx.beginPath(); ctx.ellipse(0, -22, 12, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLORS.planeWing;
    ctx.fillRect(-34, 38, 68, 12);
    ctx.restore();
  }
  function gauge(x, y, label, value, unit) {
    ctx.fillStyle = 'rgba(8,24,38,0.72)'; ctx.fillRect(x, y, 168, 62);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.strokeRect(x, y, 168, 62);
    txt(label, x + 12, y + 22, 15, COLORS.hudDim);
    txt(`${value} ${unit}`, x + 12, y + 50, 26, COLORS.hud, 'left', true);
  }
  function hud(state) {
    gauge(22, 20, 'ALTITUDE', Math.round(state.alt * 3), 'ft');
    gauge(22, 92, 'SPEED', Math.round(state.speed * 1.9), 'kt');
    gauge(1090, 20, 'HEADING', String(Math.round((360 - state.heading) % 360)).padStart(3, '0'), 'deg');
    gauge(1090, 92, 'RINGS', `${state.ringsHit} / ${state.rings.length}`, '');
    txt(`SCORE ${state.score}`, VIEW.w / 2, 48, 30, COLORS.hud, 'center', true);
    txt(`DIST ${Math.round(state.dist)} m  ·  THR ${Math.round(state.throttle * 100)}%`, VIEW.w / 2, 78, 17, COLORS.hudDim, 'center');
    if (state.flash > 0) txt('RING! +150', VIEW.w / 2, 150, 34, COLORS.accent, 'center', true);
    // Next-ring guide arrow and distance, plus landing guidance on final approach.
    const next = state.rings.find((r) => !r.passed && !r.missed);
    if (next) {
      const dx = next.x - state.x;
      const arrow = dx < -0.12 ? '◀' : dx > 0.12 ? '▶' : '▲';
      txt(`NEXT RING ${arrow} ${Math.max(0, Math.round(next.z - state.dist))} m`, VIEW.w / 2, 108, 19, COLORS.accent, 'center', true);
    } else if (state.dist > COURSE.runwayAt - 1400) {
      const ok = state.alt <= 30 && state.speed <= 62;
      txt(ok ? 'ON GLIDE PATH — HOLD IT' : 'FINAL: SLOW DOWN & DESCEND TO RUNWAY', VIEW.w / 2, 108, 19, ok ? COLORS.ringHit : COLORS.accent, 'center', true);
    }
    // Altitude tape on the right edge.
    ctx.fillStyle = 'rgba(8,24,38,0.55)'; ctx.fillRect(1216, 190, 44, 300);
    const frac = Math.min(1, state.alt / 320);
    ctx.fillStyle = COLORS.accent; ctx.fillRect(1216, 190 + 300 * (1 - frac) - 3, 44, 6);
  }
  function panel(title, lines, prompt) {
    ctx.fillStyle = COLORS.panel; ctx.fillRect(290, 170, 700, 380);
    ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 3; ctx.strokeRect(290, 170, 700, 380);
    txt(title, VIEW.w / 2, 262, 52, COLORS.hud, 'center', true);
    lines.forEach((l, i) => txt(l, VIEW.w / 2, 322 + i * 34, 22, COLORS.hudDim, 'center'));
    txt(prompt, VIEW.w / 2, 510, 24, COLORS.accent, 'center', true);
  }
  function draw(state, screen, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b1622'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 60);
    sky.addColorStop(0, COLORS.skyTop); sky.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 60);
    ctx.fillStyle = COLORS.sun; ctx.beginPath(); ctx.arc(1080, 92, 38, 0, Math.PI * 2); ctx.fill();
    ground(state);
    scenery(state);
    runway(state);
    rings(state);
    plane(state);
    if (screen === SCR_TITLE) {
      panel('SKY CIRCUIT', ['Fly the valley, thread every gold ring,', 'then land gently on the far runway.', `Best score: ${best}`,
        'Arrows / WASD: pitch & roll · Shift/Q: throttle'], 'Press SPACE or click to take off');
      return;
    }
    hud(state);
    if (screen === SCR_PAUSED) panel('PAUSED', ['The valley will wait.'], 'Press P to resume');
    else if (screen === SCR_OVER) {
      panel(state.landed ? 'LANDED' : 'FLIGHT OVER',
        [state.message, `Score ${state.score}  ·  Rings ${state.ringsHit}/${state.rings.length}`, `Best ${best}`],
        'Press SPACE or click to fly again');
    }
  }
  return { draw };
}
