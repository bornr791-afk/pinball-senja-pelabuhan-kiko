// Pinball Senja: bentuk meja — dinding, bumper, slingshot, jalur lampu,
// target, ramp, flipper, dan jalur peluncur. Semua angka di sini, fisika
// di physics.js hanya membaca data ini.

import { FLIPPER, PLUNGER } from './config.js';

/** Satu ruas dinding: garis dari (x1,y1) ke (x2,y2). */
function seg(x1, y1, x2, y2, bounce = 0.55) {
  return { x1, y1, x2, y2, bounce };
}

/** Titik-titik kurva ramp (bezier kuadrat) untuk digambar dan dilalui bola. */
function rampSamples() {
  const p0 = { x: 420, y: 540 };
  const c = { x: 300, y: 180 };
  const p1 = { x: 740, y: 130 };
  const pts = [];
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40;
    const u = 1 - t;
    pts.push({
      x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
      y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
    });
  }
  let length = 0;
  for (let i = 1; i < pts.length; i += 1) {
    length += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return { p0, c, p1, pts, length };
}

const ramp = rampSamples();

export const TABLE = {
  /** Dinding tetap meja (bola memantul). */
  walls: [
    seg(48, 48, 48, 540), // dinding kiri
    seg(48, 48, 1180, 48), // dinding atas
    seg(48, 540, 500, 610), // pemandu bawah kiri (bertemu poros flipper)
    seg(1180, 540, 780, 610), // pemandu bawah kanan (bertemu poros flipper)
    seg(1232, 48, 1232, 672), // dinding luar jalur peluncur
    seg(1180, 48, 1232, 48), // atap jalur peluncur
    seg(1180, 672, 1232, 672), // lantai jalur peluncur
    seg(1180, 150, 1180, 672, 0.4), // pembatas jalur peluncur
    seg(1180, 72, 1232, 150, 0.7), // lengkung atas: membelokkan bola ke lapangan
  ],

  /** Tiga bumper bundar di atas. */
  bumpers: [
    { x: 450, y: 185, r: 34, flash: 0 },
    { x: 640, y: 145, r: 34, flash: 0 },
    { x: 830, y: 185, r: 34, flash: 0 },
  ],

  /** Dua slingshot segitiga di atas flipper. `face` adalah sisi aktifnya. */
  slingshots: [
    { points: [[360, 480], [480, 525], [360, 580]], face: [0, 1], flash: 0 },
    { points: [[920, 480], [800, 525], [920, 580]], face: [0, 1], flash: 0 },
  ],

  /** Tiga jalur lampu (rollover) di bawah dinding atas. */
  lanes: [
    { x: 480, y: 108, r: 17, lit: false },
    { x: 640, y: 98, r: 17, lit: false },
    { x: 800, y: 108, r: 17, lit: false },
  ],

  /** Tiga target tegak di dinding kiri. */
  targets: [
    { x: 78, y: 250, w: 40, h: 46, up: true },
    { x: 78, y: 312, w: 40, h: 46, up: true },
    { x: 78, y: 374, w: 40, h: 46, up: true },
  ],

  /** Ramp melengkung di sisi kiri atas. */
  ramp,

  /** Flipper: poros, panjang, sudut istirahat dan aktif. */
  flippers: {
    left: { pivot: { x: 500, y: 610 }, length: FLIPPER.length },
    right: { pivot: { x: 780, y: 610 }, length: FLIPPER.length },
  },

  /** Peluncur dan garis drain (bola di bawah garis ini = jatuh). */
  plunger: { x: PLUNGER.x, restY: PLUNGER.restY },
  drainY: 686,

  /** Gerbang jalur peluncur: bola dari lapangan tak boleh masuk jalur. */
  laneGate: { x: 1180, yMin: 48, yMax: 150 },
};

/** Ujung flipper dari sudutnya. */
export function flipperTip(flipper, angle) {
  return {
    x: flipper.pivot.x + Math.cos(angle) * flipper.length,
    y: flipper.pivot.y + Math.sin(angle) * flipper.length,
  };
}

/** Titik terdekat pada ramp dari (x,y): jarak, parameter t, dan arah singgung. */
export function nearestOnRamp(x, y) {
  let best = null;
  for (let i = 0; i < ramp.pts.length; i += 1) {
    const p = ramp.pts[i];
    const d = Math.hypot(x - p.x, y - p.y);
    if (best === null || d < best.dist) best = { i, dist: d, px: p.x, py: p.y };
  }
  const i = best.i;
  const a = ramp.pts[Math.max(0, i - 1)];
  const b = ramp.pts[Math.min(ramp.pts.length - 1, i + 1)];
  const tx = b.x - a.x;
  const ty = b.y - a.y;
  const tl = Math.hypot(tx, ty) || 1;
  return { t: i / (ramp.pts.length - 1), dist: best.dist, px: best.px, py: best.py, tx: tx / tl, ty: ty / tl };
}

/** Titik pada kurva ramp untuk parameter t (0..1). */
export function rampPoint(t) {
  const u = 1 - t;
  return {
    x: u * u * ramp.p0.x + 2 * u * t * ramp.c.x + t * t * ramp.p1.x,
    y: u * u * ramp.p0.y + 2 * u * t * ramp.c.y + t * t * ramp.p1.y,
  };
}
