# Pinball Senja — Pelabuhan Kiko

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/bornr791-afk/pinball-senja-pelabuhan-kiko/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/bornr791-afk/pinball-senja-pelabuhan-kiko/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

Game pinball di browser desktop, berbahasa Indonesia, bertema senja di pelabuhan. Kiko si kucing menonton dari atas meja sementara kamu menjaga bola tetap hidup: bumper, slingshot, jalur lampu, target, dan satu ramp melengkung yang memberi 500 poin.

## Cara main

- **Z** atau **←**: flipper kiri. **/** atau **→**: flipper kanan. Bisa juga diklik di layar (kiri/kanan bawah).
- **Spasi**: tahan untuk mengisi daya peluncur, lepas untuk meluncurkan bola.
- **P**: jeda. **R**: main lagi.

## Aturan skor

- Bumper: 100 poin. Slingshot: 50 poin. Jalur lampu: 250 poin (ketiga lampu menyala = bonus 1.000 + pengali naik). Target: 150 poin (ketiga target jatuh = bonus 750). Ramp: 500 poin. Pengali maksimal x3, hilang saat bola jatuh.
- 3 bola per permainan. Bola pertama yang jatuh dalam 6 detik setelah diluncurkan diselamatkan Kiko.

## Menjalankan

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di Chrome desktop. Tanpa internet, tanpa build.

## Memeriksa dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Dibangun untuk kompetisi make.fun "Make the best pinball game" ($175).
