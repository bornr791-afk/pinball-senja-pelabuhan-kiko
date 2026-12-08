// Pinball Senja: semua gambar di kanvas 2D — langit senja, meja kayu,
// bumper menyala, ramp, Kiko, bola, dan layar judul/akhir. Tanpa gambar luar.

import { FIELD, PALETTE, FONT } from './config.js';
import { TABLE, flipperTip, rampPoint } from './table.js';
import { SCREEN_TITLE, SCREEN_PAUSED, SCREEN_OVER } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground(t) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.45, PALETTE.skyMid);
    g.addColorStop(0.75, PALETTE.horizon);
    g.addColorStop(1, '#2a1a33');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Bintang.
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 173) % FIELD.width;
      const y = (i * 97) % 200;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.globalAlpha = tw * 0.8;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Bulan dan laut di kejauhan.
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(150, 110, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.25)';
    ctx.beginPath(); ctx.arc(150, 110, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, 150, FIELD.width, 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      const y = 158 + i * 4;
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + t + i) * 2);
      ctx.stroke();
    }
  }

  function drawFrame() {
    // Bingkai kayu meja.
    ctx.fillStyle = PALETTE.woodDark;
    rr(ctx, 34, 42, 1212, 656, 22); ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, 40, 48, 1200, 644, 18); ctx.fill();
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 2;
    rr(ctx, 40, 48, 1200, 644, 18); ctx.stroke();
    // Lapangan dalam.
    const g = ctx.createRadialGradient(640, 320, 80, 640, 360, 700);
    g.addColorStop(0, '#4a3566');
    g.addColorStop(1, PALETTE.felt);
    ctx.fillStyle = g;
    rr(ctx, 48, 48, 1184, 624, 12); ctx.fill();
    // Bintang dan bulan kecil di langit lapangan.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 24; i += 1) {
      const x = 120 + ((i * 211) % 1000);
      const y = 90 + ((i * 131) % 420);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(1085, 105, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.2)';
    ctx.beginPath(); ctx.arc(1085, 105, 24, 0, Math.PI * 2); ctx.fill();
    // Garis hias di lapangan.
    ctx.strokeStyle = 'rgba(217,164,65,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(640, 380, 250, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(640, 380, 200, 0, Math.PI * 2); ctx.stroke();
  }

  function drawKiko(t) {
    const x = 1168;
    const y = 26;
    const sway = Math.sin(t * 1.8) * 3;
    ctx.save();
    ctx.translate(x, y);
    // Ekor bergoyang.
    ctx.strokeStyle = PALETTE.kikoDark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.quadraticCurveTo(-34, 10 + sway, -30, -8 + sway);
    ctx.stroke();
    // Badan duduk.
    ctx.fillStyle = PALETTE.kiko;
    ctx.beginPath(); ctx.ellipse(0, 8, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
    // Kepala + telinga.
    ctx.beginPath(); ctx.arc(2, -8, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-4, -24); ctx.lineTo(0, -15); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -15); ctx.lineTo(10, -24); ctx.lineTo(13, -14); ctx.closePath(); ctx.fill();
    // Mata dan hidung.
    ctx.fillStyle = '#2b2d42';
    ctx.beginPath(); ctx.arc(-2, -9, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -9, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(2, -4, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawHeader(s) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 44);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(0, 44, FIELD.width, 3);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 22px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText('PINBALL SENJA', 16, 30);
    ctx.font = '16px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Pelabuhan Kiko', 190, 30);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillText(`SKOR ${s.score}`, 420, 30);
    ctx.font = '16px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Terbaik ${s.best}`, 600, 30);
    ctx.fillText(`Pengali x${s.multiplier}`, 760, 30);
    // Bola tersisa sebagai titik-titik.
    for (let i = 0; i < s.balls; i += 1) {
      ctx.fillStyle = PALETTE.ball;
      ctx.beginPath(); ctx.arc(920 + i * 22, 22, 7, 0, Math.PI * 2); ctx.fill();
    }
    drawKiko(s.time);
    ctx.textAlign = 'left';
  }

  function drawBumpers() {
    const colors = [PALETTE.bumperA, PALETTE.bumperB, PALETTE.bumperC];
    TABLE.bumpers.forEach((b, i) => {
      if (b.flash > 0) {
        ctx.fillStyle = `rgba(255,209,102,${b.flash * 0.35})`;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 14, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = colors[i];
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2b2d42';
      ctx.font = 'bold 15px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('100', b.x, b.y + 5);
      ctx.textAlign = 'left';
    });
  }

  function drawSlingshots() {
    for (const sl of TABLE.slingshots) {
      ctx.beginPath();
      ctx.moveTo(sl.points[0][0], sl.points[0][1]);
      for (let i = 1; i < sl.points.length; i += 1) ctx.lineTo(sl.points[i][0], sl.points[i][1]);
      ctx.closePath();
      ctx.fillStyle = sl.flash > 0 ? '#ffd166' : PALETTE.brass;
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function drawLanes() {
    for (const ln of TABLE.lanes) {
      ctx.beginPath(); ctx.arc(ln.x, ln.y, ln.r, 0, Math.PI * 2);
      if (ln.lit) {
        ctx.fillStyle = 'rgba(255,209,102,0.4)';
        ctx.fill();
        ctx.fillStyle = PALETTE.bumperC;
        ctx.beginPath(); ctx.arc(ln.x, ln.y, ln.r - 4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(244,241,222,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }

  function drawTargets() {
    for (const t of TABLE.targets) {
      ctx.fillStyle = t.up ? '#ff8c42' : '#3a3348';
      rr(ctx, t.x, t.y, t.w, t.h, 6); ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 2;
      rr(ctx, t.x, t.y, t.w, t.h, 6); ctx.stroke();
      if (t.up) {
        ctx.fillStyle = '#2b2d42';
        ctx.font = 'bold 18px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('150', t.x + t.w / 2, t.y + t.h / 2 + 6);
        ctx.textAlign = 'left';
      }
    }
  }

  function drawRamp() {
    const pts = TABLE.ramp.pts;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Tabung ramp: lebar, tembus pandang, tepi terang.
    ctx.strokeStyle = 'rgba(46,196,182,0.28)';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (const p of pts) ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(46,196,182,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y - 15);
    for (const p of pts) ctx.lineTo(p.x, p.y - 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y + 15);
    for (const p of pts) ctx.lineTo(p.x, p.y + 15);
    ctx.stroke();
    // Mulut ramp: corong menyala.
    ctx.fillStyle = 'rgba(255,209,102,0.85)';
    ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2d42';
    ctx.font = 'bold 13px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('RAMP', pts[0].x, pts[0].y + 30);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function drawFlippers(s) {
    for (const side of ['left', 'right']) {
      const def = TABLE.flippers[side];
      const f = s.flippers[side];
      const tip = flipperTip(def, f.angle);
      ctx.strokeStyle = PALETTE.flipperDark;
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(def.pivot.x, def.pivot.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
      ctx.strokeStyle = PALETTE.flipper;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(def.pivot.x, def.pivot.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath(); ctx.arc(def.pivot.x, def.pivot.y, 7, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawPlunger(s) {
    // Pegas peluncur.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let y = 660; y >= 620; y -= 8) ctx.lineTo(1206 + (y % 16 === 0 ? -8 : 8), y);
    ctx.stroke();
    // Meter kekuatan.
    if (s.plunger.charging || s.plunger.armed) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      rr(ctx, 1192, 560, 28, 90, 6); ctx.fill();
      ctx.fillStyle = s.plunger.power > 0.75 ? '#ff5d73' : '#ffd166';
      const h = 86 * s.plunger.power;
      rr(ctx, 1194, 560 + 88 - h, 24, h, 5); ctx.fill();
    }
  }

  function drawBall(s) {
    const ball = s.ball;
    if (s.plunger.armed && s.screen !== SCREEN_TITLE) {
      // Bola diam di peluncur.
    }
    // Jejak.
    ball.trail.forEach((p, i) => {
      ctx.fillStyle = `rgba(244,241,222,${(i / ball.trail.length) * 0.25})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, ball.r * (0.4 + 0.6 * (i / ball.trail.length)), 0, Math.PI * 2); ctx.fill();
    });
    const g = ctx.createRadialGradient(ball.x - 3, ball.y - 4, 1, ball.x, ball.y, ball.r + 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, PALETTE.ball);
    g.addColorStop(1, '#9a94a8');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(43,45,66,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawParticles(s) {
    for (const p of s.particles) {
      ctx.globalAlpha = Math.max(0, p.life / 0.5);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups(s) {
    ctx.font = 'bold 18px ' + FONT;
    ctx.textAlign = 'center';
    for (const p of s.popups) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawMessage(s) {
    if (s.messageTimer <= 0 || !s.message) return;
    ctx.font = 'bold 22px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(36,31,56,0.85)';
    const w = ctx.measureText(s.message).width + 36;
    rr(ctx, 640 - w / 2, 84, w, 40, 10); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillText(s.message, 640, 112);
    ctx.textAlign = 'left';
  }

  function drawOverlay(s) {
    if (s.screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20,16,40,0.72)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 64px ' + FONT;
      ctx.fillText('PINBALL SENJA', 640, 220);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '28px ' + FONT;
      ctx.fillText('Pelabuhan Kiko — bola, flipper, dan lampu senja', 640, 268);
      ctx.font = '20px ' + FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('Z / ← flipper kiri  •  / / → flipper kanan  •  Spasi tahan lalu lepas untuk meluncurkan', 640, 340);
      ctx.fillText('Bumper 100  •  Slingshot 50  •  Lampu 250  •  Ramp 500  •  3 bola per permainan', 640, 376);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 24px ' + FONT;
      ctx.fillText('Tekan Spasi atau klik untuk mulai', 640, 440);
      if (s.best > 0) {
        ctx.fillStyle = PALETTE.text;
        ctx.font = '20px ' + FONT;
        ctx.fillText(`Skor terbaik: ${s.best}`, 640, 480);
      }
      ctx.textAlign = 'left';
    } else if (s.screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(20,16,40,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 44px ' + FONT;
      ctx.fillText('JEDA', 640, 360);
      ctx.font = '20px ' + FONT;
      ctx.fillText('Tekan P untuk lanjut', 640, 400);
      ctx.textAlign = 'left';
    } else if (s.screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(20,16,40,0.78)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 52px ' + FONT;
      ctx.fillText('PERMAINAN SELESAI', 640, 280);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '28px ' + FONT;
      ctx.fillText(`Skor akhir: ${s.score}`, 640, 340);
      ctx.fillText(`Skor terbaik: ${s.best}`, 640, 382);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 22px ' + FONT;
      ctx.fillText('Tekan R untuk main lagi', 640, 440);
      ctx.textAlign = 'left';
    }
  }

  function draw(s) {
    ctx.save();
    if (s.shake > 0) {
      ctx.translate((Math.random() - 0.5) * s.shake * 14, (Math.random() - 0.5) * s.shake * 14);
    }
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawBackground(s.time);
    drawFrame();
    drawHeader(s);
    drawLanes();
    drawTargets();
    drawBumpers();
    drawSlingshots();
    drawFlippers(s);
    drawPlunger(s);
    drawBall(s);
    drawRamp();
    drawParticles(s);
    drawPopups(s);
    drawMessage(s);
    drawOverlay(s);
    ctx.restore();
  }

  return { draw };
}
