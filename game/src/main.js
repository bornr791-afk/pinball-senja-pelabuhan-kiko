// Pinball Senja: mulai dan putaran utama — layar judul/main/jeda/akhir,
// langkah tetap 1/60 detik, bunyi bip dari Web Audio, dan mode ?shot=
// untuk screenshot (melukis dua kali lalu menandai window.__shotReady).

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createState, resetGame, armPlunger,
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER } from './state.js';
import { stepWorld, launchBall } from './physics.js';
import { createRenderer } from './render.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

let audio = null;
function beep(freq, dur = 0.07, type = 'square', gain = 0.05) {
  try {
    if (audio === null) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g);
    g.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch {
    // Tanpa suara pun game tetap jalan.
  }
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Penyimpanan bisa mati: skor terbaik hanya bertahan kunjungan ini.
  }
}

function announce(message) {
  status.textContent = message;
}

function startGame() {
  resetGame(state);
  state.best = readBest();
  armPlunger(state);
  state.screen = SCREEN_PLAY;
  announce('Bermain. Tahan Spasi untuk meluncurkan bola.');
}

function endGame() {
  state.screen = SCREEN_OVER;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  announce(`Permainan selesai. Skor ${state.score}. Terbaik ${state.best}.`);
}

/** Bunyi untuk tiap kejadian dari fisika. */
function handleEvents() {
  for (const e of state.events) {
    if (e.type === 'bumper') beep(520, 0.06, 'square', 0.06);
    else if (e.type === 'slingshot') beep(300, 0.05, 'square', 0.05);
    else if (e.type === 'target') beep(660, 0.06, 'triangle', 0.06);
    else if (e.type === 'lane') beep(780, 0.06, 'triangle', 0.05);
    else if (e.type === 'ramp') { beep(880, 0.08, 'triangle', 0.06); setTimeout(() => beep(1170, 0.1, 'triangle', 0.05), 90); }
    else if (e.type === 'drain') beep(160, 0.25, 'sawtooth', 0.05);
    else if (e.type === 'launch') beep(440, 0.05, 'sine', 0.04);
  }
  state.events = [];
}

function runShot(name) {
  const scene = stageShot(name, state);
  state.best = Math.max(state.best, readBest());
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  state.best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const pressed = input.takePressed();

    if (pressed.includes(ACTION_PAUSE) && (state.screen === SCREEN_PLAY || state.screen === SCREEN_PAUSED)) {
      state.screen = state.screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
      announce(state.screen === SCREEN_PAUSED ? 'Jeda.' : 'Lanjut bermain.');
    }
    if (pressed.includes(ACTION_RESTART) && (state.screen === SCREEN_OVER || state.screen === SCREEN_PLAY)) {
      startGame();
    }
    if (state.screen === SCREEN_TITLE && (pressed.includes(ACTION_CONFIRM) || pressed.includes('launch'))) {
      startGame();
    } else if (state.screen === SCREEN_OVER && pressed.includes(ACTION_CONFIRM)) {
      startGame();
    }

    if (state.screen === SCREEN_PLAY) {
      state.flippers.left.pressed = input.left;
      state.flippers.right.pressed = input.right;
      // Peluncur: tahan untuk isi daya, lepas untuk meluncurkan.
      if (state.plunger.armed) {
        if (input.launch) state.plunger.charging = true;
        else if (state.plunger.charging) launchBall(state);
      }
      accumulator += elapsed;
      while (accumulator >= STEP) {
        stepWorld(state, STEP);
        handleEvents();
        if (state.screen === SCREEN_OVER) {
          endGame();
          break;
        }
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }

    renderer.draw(state);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
