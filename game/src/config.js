// Sky Circuit tuning. Logical canvas is 1280x720; the renderer letterboxes it.
export const VIEW = { w: 1280, h: 720, horizon: 300 };
export const TICK = 1 / 60;
export const BEST_KEY = 'sky-circuit.best';
export const COURSE = { length: 5200, ringEvery: 340, ringCount: 12, runwayAt: 4900 };
export const PLANE = {
  minSpeed: 26, maxSpeed: 95, startSpeed: 48,
  minAlt: 0, maxAlt: 320, startAlt: 120,
  pitchRate: 68, rollRate: 1.9, throttleRate: 42,
};
export const COLORS = {
  skyTop: '#2f7fc4', skyLow: '#bfe3f2', sun: '#fff3b0',
  farHill: '#7aa06b', nearHill: '#5d8a52',
  fieldA: '#79b657', fieldB: '#5da047', fieldC: '#c9b458', fieldD: '#8fbf6a',
  river: '#3d9bc4', road: '#6b6f75', roadLine: '#f5eeda',
  town: '#d8cfc0', roof: '#b5533c', tree: '#2f6b2f',
  runway: '#3c4046', runwayMark: '#ffffff',
  planeBody: '#e8483f', planeWing: '#f7f7f7', planeTrim: '#20303e',
  ring: '#ffb400', ringHit: '#39d353', hud: '#ffffff', hudDim: '#cfe8f5',
  panel: 'rgba(10,26,40,0.88)', accent: '#ffd94d',
};
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
