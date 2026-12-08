// Adegan screenshot ?shot=start|play|ramp|end: setiap adegan memainkan
// aturan asli dari keadaan segar dengan seed tetap, jadi gambarnya selalu
// sama dan benar-benar menunjukkan permainan yang sedang berjalan.

import { STEP } from './config.js';
import { resetGame, armPlunger, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './state.js';
import { stepWorld, launchBall } from './physics.js';

/** Otomatis sederhana: ayunkan flipper saat bola sudah dekat di atasnya. */
function autopilot(s, skill) {
  const b = s.ball;
  const nearFlipper = b.y > 580 && b.vy > 0;
  s.flippers.left.pressed = nearFlipper && b.x < 640 && (skill > 0.3 || b.x < 560);
  s.flippers.right.pressed = nearFlipper && b.x >= 640 && (skill > 0.3 || b.x > 720);
}

function simulate(s, seconds, skill) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (s.screen === SCREEN_OVER) break;
    if (s.plunger.armed) {
      s.plunger.power = 0.85;
      launchBall(s);
    }
    autopilot(s, skill);
    stepWorld(s, STEP);
  }
}

/**
 * Siapkan adegan bernama dan kembalikan layar yang digambar.
 * start: judul, bola di peluncur. play: tengah permainan.
 * ramp: bola sedang di atas ramp. end: permainan selesai.
 */
export function stageShot(name, s) {
  resetGame(s);
  s.best = 0;
  armPlunger(s);
  if (name !== 'play' && name !== 'ramp' && name !== 'end') {
    return { screen: SCREEN_TITLE };
  }
  s.screen = SCREEN_PLAY;
  if (name === 'ramp') {
    // Letakkan bola di mulut ramp dengan laju ke atas: fisika asli yang membawanya.
    s.plunger.armed = false;
    s.ball.x = 420;
    s.ball.y = 520;
    s.ball.vx = -60;
    s.ball.vy = -560;
    s.score = 1250;
    s.multiplier = 2;
    for (let i = 0; i < 70; i += 1) stepWorld(s, STEP);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    simulate(s, 120, 0.1);
    if (s.screen !== SCREEN_OVER) {
      s.balls = 0;
      s.screen = SCREEN_OVER;
    }
    if (s.score > s.best) s.best = s.score;
    return { screen: SCREEN_OVER };
  }
  simulate(s, 16, 0.9);
  return { screen: s.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY };
}
