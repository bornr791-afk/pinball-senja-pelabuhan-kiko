// Pinball Senja: fisika bola — gravitasi, pantulan dinding, flipper,
// bumper, slingshot, target, jalur lampu, ramp, dan drain.
// Semua fungsi di sini murni angka: tanpa canvas, tanpa DOM.

import {
  BALL, BALL_SAVE_SECONDS, FLIPPER, GRAVITY, MULTIPLIER_MAX,
  PLUNGER, RAMP, SLINGSHOT, BUMPER, LANE, TARGET, STEP,
} from './config.js';
import { TABLE, flipperTip, nearestOnRamp, rampPoint } from './table.js';
import { addScore, armPlunger, drainBall, setMessage, SCREEN_PLAY } from './state.js';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

/** Titik terdekat pada ruas garis ke (x,y), beserta jaraknya. */
function closestOnSegment(x, y, s) {
  const dx = s.x2 - s.x1;
  const dy = s.y2 - s.y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((x - s.x1) * dx + (y - s.y1) * dy) / len2;
  t = clamp(t, 0, 1);
  const cx = s.x1 + t * dx;
  const cy = s.y1 + t * dy;
  return { x: cx, y: cy, dist: Math.hypot(x - cx, y - cy) };
}

/** Pantulkan bola dari sebuah ruas: kembalikan true bila terjadi tabrakan. */
function collideSegment(ball, s, bounce) {
  const c = closestOnSegment(ball.x, ball.y, s);
  if (c.dist >= ball.r || c.dist === 0) return false;
  const nx = (ball.x - c.x) / c.dist;
  const ny = (ball.y - c.y) / c.dist;
  ball.x = c.x + nx * ball.r;
  ball.y = c.y + ny * ball.r;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + bounce) * vn * nx;
    ball.vy -= (1 + bounce) * vn * ny;
    return true;
  }
  return false;
}

/** Pantulkan bola dari lingkaran (bumper): kembalikan true bila kena. */
function collideCircle(ball, cx, cy, r, bounce, kick) {
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const dist = Math.hypot(dx, dy);
  const min = r + ball.r;
  if (dist >= min || dist === 0) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  ball.x = cx + nx * min;
  ball.y = cy + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + bounce) * vn * nx;
    ball.vy -= (1 + bounce) * vn * ny;
  }
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed < kick) {
    const k = kick / (speed || 1);
    ball.vx *= k;
    ball.vy *= k;
  }
  return true;
}

/** Gerakkan satu flipper menuju sudut tujuannya; catat kecepatan sudutnya. */
function stepFlipper(f, target, dt) {
  const speed = f.pressed ? FLIPPER.upSpeed : FLIPPER.downSpeed;
  const dir = target > f.angle ? 1 : -1;
  const next = f.angle + dir * speed * dt;
  const reached = dir > 0 ? next >= target : next <= target;
  f.angVel = (reached ? target : next) - f.angle;
  f.angVel /= dt;
  f.angle = reached ? target : next;
}

/** Tabrakan bola dengan flipper yang sedang berayun. */
function collideFlipper(ball, side, f) {
  const def = TABLE.flippers[side];
  const tip = flipperTip(def, f.angle);
  const seg = { x1: def.pivot.x, y1: def.pivot.y, x2: tip.x, y2: tip.y };
  const c = closestOnSegment(ball.x, ball.y, seg);
  if (c.dist >= ball.r || c.dist === 0) return false;
  const nx = (ball.x - c.x) / c.dist;
  const ny = (ball.y - c.y) / c.dist;
  // Kecepatan ujung flipper (ayunan sudut x jari-jari).
  const rx = c.x - def.pivot.x;
  const ry = c.y - def.pivot.y;
  const tvx = -f.angVel * ry;
  const tvy = f.angVel * rx;
  const rvx = ball.vx - tvx;
  const rvy = ball.vy - tvy;
  const vn = rvx * nx + rvy * ny;
  ball.x = c.x + nx * ball.r;
  ball.y = c.y + ny * ball.r;
  if (vn < 0) {
    ball.vx -= (1 + 0.35) * vn * nx;
    ball.vy -= (1 + 0.35) * vn * ny;
  }
  return true;
}

/** Luncurkan bola dari peluncur dengan kekuatan 0..1. */
export function launchBall(s) {
  const power = clamp(s.plunger.power, 0, 1);
  s.ball.x = PLUNGER.x;
  s.ball.y = PLUNGER.restY;
  s.ball.vx = 0;
  s.ball.vy = -(PLUNGER.minSpeed + power * (PLUNGER.maxSpeed - PLUNGER.minSpeed));
  s.ball.onRamp = false;
  s.plunger.charging = false;
  s.plunger.armed = false;
  s.plunger.power = 0;
  s.ballSave = BALL_SAVE_SECONDS;
  s.events.push({ type: 'launch', x: s.ball.x, y: s.ball.y });
}

/** Satu langkah simulasi penuh (dengan sub-langkah anti-terobosan). */
export function stepWorld(s, dt) {
  const ball = s.ball;
  s.time += dt;
  if (s.ballSave > 0) s.ballSave = Math.max(0, s.ballSave - dt);
  if (s.messageTimer > 0) s.messageTimer = Math.max(0, s.messageTimer - dt);
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 3);

  // Isi daya peluncur naik-turun selagi ditahan.
  if (s.plunger.charging) {
    s.plunger.power = clamp(s.plunger.power + dt * 1.4, 0, 1);
  }

  // Sub-langkah: bola cepat tidak boleh menembus dinding tipis, dan
  // flipper yang berayun cepat harus bergerak tiap sub-langkah juga,
  // supaya bola tidak lolos di antara dua sudut flipper.
  const speed = Math.hypot(ball.vx, ball.vy);
  const n = clamp(Math.ceil((speed * dt) / 9), 3, 6);
  const h = dt / n;
  // Partikel dan teks skor memudar.
  for (const p of s.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  s.particles = s.particles.filter((p) => p.life > 0);
  for (const p of s.popups) { p.life -= dt; p.y -= 30 * dt; }
  s.popups = s.popups.filter((p) => p.life > 0);
  for (const b of TABLE.bumpers) b.flash = Math.max(0, b.flash - dt * 4);
  for (const sl of TABLE.slingshots) sl.flash = Math.max(0, sl.flash - dt * 4);

  // Bola yang sedang di peluncur tidak bergerak.
  if (s.plunger.armed) return;

  for (let i = 0; i < n; i += 1) {
    stepFlipper(s.flippers.left, s.flippers.left.pressed ? FLIPPER.leftActive : FLIPPER.leftRest, h);
    stepFlipper(s.flippers.right, s.flippers.right.pressed ? FLIPPER.rightActive : FLIPPER.rightRest, h);
    stepBall(s, h);
  }
}

function stepBall(s, dt) {
  const ball = s.ball;

  if (ball.onRamp) {
    stepRamp(s, dt);
    return;
  }

  ball.vy += GRAVITY * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx *= BALL.maxSpeed / speed;
    ball.vy *= BALL.maxSpeed / speed;
  }

  // Jejak bola untuk digambar.
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 14) ball.trail.shift();

  // Gerbang jalur peluncur: dari lapangan, bola tak boleh masuk jalur.
  const g = TABLE.laneGate;
  if (ball.vx > 0 && ball.x - ball.r < g.x && ball.x + ball.r > g.x && ball.y > g.yMin && ball.y < g.yMax) {
    ball.x = g.x - ball.r;
    ball.vx = -Math.abs(ball.vx) * 0.6;
  }

  for (const w of TABLE.walls) collideSegment(ball, w, w.bounce);

  // Bumper: pantul keras + skor + kilat.
  for (const b of TABLE.bumpers) {
    if (collideCircle(ball, b.x, b.y, b.r, 0.5, BUMPER.kick)) {
      b.flash = 1;
      addScore(s, BUMPER.points, b.x, b.y - b.r - 8);
      s.events.push({ type: 'bumper', x: b.x, y: b.y });
      s.shake = Math.max(s.shake, 0.25);
      for (let i = 0; i < 8; i += 1) {
        const a = s.random() * Math.PI * 2;
        s.particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.4, color: '#ffd166' });
      }
    }
  }

  // Slingshot: sisi aktif menendang bola.
  for (const sl of TABLE.slingshots) {
    const [ai, bi] = sl.face;
    const a = sl.points[ai];
    const b = sl.points[bi];
    const seg = { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
    const c = closestOnSegment(ball.x, ball.y, seg);
    if (c.dist < ball.r && c.dist > 0) {
      const nx = (ball.x - c.x) / c.dist;
      const ny = (ball.y - c.y) / c.dist;
      ball.x = c.x + nx * ball.r;
      ball.y = c.y + ny * ball.r;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= (1 + 0.6) * vn * nx;
        ball.vy -= (1 + 0.6) * vn * ny;
        ball.vx += nx * SLINGSHOT.kick * 0.4;
        ball.vy += ny * SLINGSHOT.kick * 0.4;
      }
      sl.flash = 1;
      addScore(s, SLINGSHOT.points, c.x, c.y - 10);
      s.events.push({ type: 'slingshot', x: c.x, y: c.y });
    }
  }

  // Target tegak di dinding kiri.
  for (const t of TABLE.targets) {
    if (!t.up) continue;
    const cx = clamp(ball.x, t.x, t.x + t.w);
    const cy = clamp(ball.y, t.y, t.y + t.h);
    if (Math.hypot(ball.x - cx, ball.y - cy) < ball.r) {
      t.up = false;
      addScore(s, TARGET.points, t.x + t.w + 14, t.y + t.h / 2);
      s.events.push({ type: 'target', x: t.x, y: t.y });
      ball.vx = Math.abs(ball.vx) + 60;
      if (TABLE.targets.every((tt) => !tt.up)) {
        addScore(s, TARGET.allDownBonus, 240, 300);
        setMessage(s, 'Semua target kena! Bonus!', 1.6);
        for (const tt of TABLE.targets) tt.up = true;
      }
    }
  }

  // Jalur lampu di atas.
  for (const ln of TABLE.lanes) {
    if (Math.hypot(ball.x - ln.x, ball.y - ln.y) < ln.r + ball.r) {
      if (!ln.lit) {
        ln.lit = true;
        addScore(s, LANE.points, ln.x, ln.y + 26);
        s.events.push({ type: 'lane', x: ln.x, y: ln.y });
        if (TABLE.lanes.every((l) => l.lit)) {
          addScore(s, LANE.allLitBonus, 640, 160);
          s.multiplier = Math.min(MULTIPLIER_MAX, s.multiplier + 1);
          setMessage(s, `Semua lampu menyala! Pengali x${s.multiplier}`, 1.8);
          for (const l of TABLE.lanes) l.lit = false;
        }
      }
    }
  }

  // Flipper (lalu batasi laju supaya pukulan flipper tidak liar).
  collideFlipper(ball, 'left', s.flippers.left);
  collideFlipper(ball, 'right', s.flippers.right);
  const sp2 = Math.hypot(ball.vx, ball.vy);
  if (sp2 > BALL.maxSpeed) {
    ball.vx *= BALL.maxSpeed / sp2;
    ball.vy *= BALL.maxSpeed / sp2;
  }

  // Ramp: masuk dari mulutnya saat bola melaju ke atas.
  if (!ball.onRamp) {
    const near = nearestOnRamp(ball.x, ball.y);
    if (near.t < 0.3 && near.dist < 26) {
      const along = ball.vx * near.tx + ball.vy * near.ty;
      if (along > RAMP.engageSpeed) {
        ball.onRamp = true;
        ball.rampT = near.t;
        ball.rampSpeed = along;
        s.events.push({ type: 'ramp-enter', x: ball.x, y: ball.y });
      }
    }
  }

  // Bola yang luncurannya terlalu lemah jatuh kembali ke peluncur.
  if (!s.plunger.armed && ball.x > 1180 && ball.y > 620 && Math.hypot(ball.vx, ball.vy) < 80) {
    armPlunger(s);
    setMessage(s, 'Luncurkan lagi!', 1.2);
    return;
  }

  // Drain: bola jatuh di bawah meja (hanya saat sedang bermain).
  if (s.screen === SCREEN_PLAY && ball.y - ball.r > TABLE.drainY) {
    s.events.push({ type: 'drain', x: ball.x, y: ball.y });
    drainBall(s);
  }
}

/** Bola sedang di atas ramp: ikuti kurvanya sampai ujung atau kehabisan laju. */
function stepRamp(s, dt) {
  const ball = s.ball;
  const near = nearestOnRamp(ball.x, ball.y);
  // Gravitasi sepanjang singgungan: menanjak melambat, menurun mempercepat.
  ball.rampSpeed += GRAVITY * near.ty * dt * 0.12;
  ball.rampSpeed -= 25 * dt;
  if (ball.rampSpeed < RAMP.minRideSpeed) {
    // Kehabisan laju: jatuh dari ramp apa adanya.
    ball.onRamp = false;
    ball.vx = near.tx * ball.rampSpeed;
    ball.vy = near.ty * ball.rampSpeed + 60;
    return;
  }
  ball.rampT += (ball.rampSpeed * dt) / TABLE.ramp.length;
  if (ball.rampT >= 1) {
    const end = rampPoint(1);
    const t2 = rampPoint(0.97);
    const tx = end.x - t2.x;
    const ty = end.y - t2.y;
    const tl = Math.hypot(tx, ty) || 1;
    ball.onRamp = false;
    ball.x = end.x;
    ball.y = end.y;
    ball.vx = (tx / tl) * Math.max(ball.rampSpeed, 380);
    ball.vy = (ty / tl) * Math.max(ball.rampSpeed, 380);
    s.rampCount += 1;
    addScore(s, RAMP.points, end.x, end.y + 24);
    setMessage(s, 'Ramp! +500', 1.2);
    s.events.push({ type: 'ramp', x: end.x, y: end.y });
    for (let i = 0; i < 10; i += 1) {
      const a = s.random() * Math.PI * 2;
      s.particles.push({ x: end.x, y: end.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, life: 0.5, color: '#2ec4b6' });
    }
    return;
  }
  const p = rampPoint(ball.rampT);
  ball.x = p.x;
  ball.y = p.y;
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 14) ball.trail.shift();
}
