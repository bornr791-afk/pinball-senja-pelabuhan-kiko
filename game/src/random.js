// Angka acak yang bisa diulang: seed yang sama selalu memberi urutan yang sama,
// supaya adegan screenshot selalu sama dan permainan bisa diuji.

/** Generator mulberry32: kecil, cepat, dan deterministik. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
