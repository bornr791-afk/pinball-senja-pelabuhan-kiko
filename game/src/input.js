// Pinball Senja: masukan keyboard dan mouse/touch — flipper kiri/kanan,
// peluncur, jeda, mulai, dan ulangi. Tanpa ini game tidak bisa dimainkan.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // tombol yang baru ditekan (tepi naik)
  let pointerLeft = false;
  let pointerRight = false;
  let pointerLaunch = false;

  function keyOf(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyZ') return 'left';
    if (e.code === 'ArrowRight' || e.code === 'Slash') return 'right';
    if (e.code === 'Space' || e.code === 'ArrowDown') return 'launch';
    if (e.code === 'Enter') return ACTION_CONFIRM;
    if (e.code === 'KeyP') return ACTION_PAUSE;
    if (e.code === 'KeyR') return ACTION_RESTART;
    return null;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyOf(e);
    if (k === null) return;
    e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    const k = keyOf(e);
    if (k !== null) keys.delete(k);
  });
  window.addEventListener('blur', () => keys.clear());

  function zoneOf(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    if (x > 1180) return 'launch';
    if (y > 480) return x < 640 ? 'left' : 'right';
    return null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    const z = zoneOf(e);
    if (z === 'left') pointerLeft = true;
    else if (z === 'right') pointerRight = true;
    else if (z === 'launch') pointerLaunch = true;
    else pressed.add(ACTION_CONFIRM);
  });
  window.addEventListener('pointerup', () => {
    pointerLeft = false;
    pointerRight = false;
    pointerLaunch = false;
  });

  return {
    get left() { return keys.has('left') || pointerLeft; },
    get right() { return keys.has('right') || pointerRight; },
    get launch() { return keys.has('launch') || pointerLaunch; },
    /** Ambil dan hapus semua tombol yang baru ditekan sejak frame lalu. */
    takePressed() {
      const out = [...pressed];
      pressed.clear();
      return out;
    },
  };
}
