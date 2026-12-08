// Pinball Senja — Pelabuhan Kiko: semua angka dan warna di satu tempat.
// Meja pinball 1280x720 (lanskap). Semua aturan main membaca dari sini,
// jadi menyeimbangkan game berarti mengubah angka di sini saja.

export const FIELD = { width: 1280, height: 720 };

/** Langkah simulasi tetap: 60 kali per detik, apa pun kecepatan layar. */
export const STEP = 1 / 60;

/** Gravitasi bola, piksel per detik kuadrat. */
export const GRAVITY = 1500;

export const BALL = { radius: 11, restitution: 0.45, maxSpeed: 1600 };

/** Bola per permainan, dan berapa detik "simpanan Kiko" setelah peluncuran. */
export const BALLS = 3;
export const BALL_SAVE_SECONDS = 6;

/** Peluncur (plunger) di jalur kanan: kecepatan luncur min dan maks. */
export const PLUNGER = { x: 1206, restY: 648, minSpeed: 1300, maxSpeed: 1550 };

export const FLIPPER = {
  length: 130,
  /** Sudut istirahat (radian, 0 = mendatar ke kanan) dan sudut aktif. */
  leftRest: Math.PI * 0.14,
  leftActive: Math.PI * -0.22,
  rightRest: Math.PI * 0.86,
  rightActive: Math.PI * 1.22,
  /** Kecepatan ayun naik dan turun, radian per detik. */
  upSpeed: 12,
  downSpeed: 16,
  /** Pukulan tambahan saat flipper naik dan mengenai bola. */
  kick: 620,
};

export const BUMPER = { radius: 34, kick: 460, points: 100 };
export const SLINGSHOT = { points: 50, kick: 300 };
export const LANE = { radius: 17, points: 250, allLitBonus: 1000 };
export const TARGET = { points: 150, allDownBonus: 750 };
export const RAMP = { points: 500, engageSpeed: 200, minRideSpeed: 130 };
export const MULTIPLIER_MAX = 3;

/** Skor dan warna meja saat senja di pelabuhan. */
export const PALETTE = {
  skyTop: '#1b1740',
  skyMid: '#4b2a63',
  horizon: '#e2703a',
  sea: '#274b63',
  wood: '#7a4a2b',
  woodDark: '#5d3620',
  woodLight: '#96683f',
  brass: '#d9a441',
  brassDark: '#9c7327',
  felt: '#3d2b52',
  flipper: '#ff8c42',
  flipperDark: '#d95f1e',
  bumperA: '#ff5d73',
  bumperB: '#2ec4b6',
  bumperC: '#ffd166',
  ball: '#f4f1de',
  text: '#f4f1de',
  muted: '#b9b3c9',
  panel: '#241f38',
  kiko: '#e8912d',
  kikoDark: '#b96a18',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Skor terbaik disimpan di browser ini saja. */
export const BEST_KEY = 'senja-pinball.best';
