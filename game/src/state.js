// Pinball Senja: keadaan permainan — skor, bola, lampu, dan layar.
// Tidak ada gambar atau DOM di sini, jadi logikanya bisa diuji di Node.

import { BALL, BALLS, BALL_SAVE_SECONDS, FLIPPER, PLUNGER } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createBall() {
  return {
    x: PLUNGER.x, y: PLUNGER.restY, vx: 0, vy: 0, r: BALL.radius,
    onRamp: false, rampT: 0, rampSpeed: 0,
    trail: [],
  };
}

export function createState(random) {
  const s = {
    random,
    screen: SCREEN_TITLE,
    time: 0,
    score: 0,
    best: 0,
    balls: BALLS,
    multiplier: 1,
    rampCount: 0,
    ball: createBall(),
    flippers: {
      left: { angle: FLIPPER.leftRest, angVel: 0, pressed: false },
      right: { angle: FLIPPER.rightRest, angVel: 0, pressed: false },
    },
    plunger: { power: 0, charging: false, armed: false },
    ballSave: 0,
    message: '',
    messageTimer: 0,
    shake: 0,
    events: [],
    particles: [],
    popups: [],
  };
  return s;
}

/** Mulai permainan baru dari nol. */
export function resetGame(s) {
  s.score = 0;
  s.balls = BALLS;
  s.multiplier = 1;
  s.rampCount = 0;
  s.time = 0;
  s.events = [];
  s.particles = [];
  s.popups = [];
  s.plunger.power = 0;
  s.plunger.charging = false;
  s.plunger.armed = false;
  s.ball = createBall();
  s.flippers.left.angle = FLIPPER.leftRest;
  s.flippers.right.angle = FLIPPER.rightRest;
  s.ballSave = 0;
}

/** Letakkan bola di peluncur, siap diluncurkan. */
export function armPlunger(s) {
  s.ball = createBall();
  s.plunger.power = 0;
  s.plunger.charging = false;
  s.plunger.armed = true;
}

/** Tambah skor (dikalikan pengali), dengan teks melayang di (x,y). */
export function addScore(s, points, x, y) {
  const gained = points * s.multiplier;
  s.score += gained;
  s.popups.push({ x, y, text: `+${gained}`, life: 0.9, max: 0.9 });
  return gained;
}

export function setMessage(s, text, seconds = 2) {
  s.message = text;
  s.messageTimer = seconds;
}

/** Bola jatuh ke drain: simpanan Kiko, bola berikut, atau game over. */
export function drainBall(s) {
  if (s.ballSave > 0) {
    setMessage(s, 'Kiko menyelamatkan bola!', 1.6);
    armPlunger(s);
    s.screen = SCREEN_PLAY;
    return 'saved';
  }
  s.balls -= 1;
  s.multiplier = 1;
  if (s.balls <= 0) {
    s.screen = SCREEN_OVER;
    if (s.score > s.best) s.best = s.score;
    return 'over';
  }
  setMessage(s, `Bola ${s.balls} tersisa`, 1.4);
  armPlunger(s);
  s.screen = SCREEN_PLAY;
  return 'next';
}
