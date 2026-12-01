# ONE-ARMED PROVER

A slot machine for AI math. Spin Lean tactics, burn tokens, chase P vs NP.

Live: https://badprompts.pages.dev/one-armed-prover/

- Real slot math: weighted reel strips, 5×3 reels, 20 paylines, wilds (`sorry`), scatters (`QED`),
  free spins ("SERIES A"), bonus buy ("BUY BENCHMARK"), linked mystery progressive jackpots.
- The RTP is computed exactly from the reel strips (`src/engine.js`, `exactRTP`) and checked by Monte Carlo.
- Satire: the kernel audits every win that used `sorry`, the hype ticker oversells every win,
  and P vs NP pays out "pending peer review".

## Develop

No build step. Serve `src/` with any static server:

    python3 -m http.server 5181 --directory src

Open `http://localhost:5181/#debug` to get `window.oap` test hooks (force jackpots, free spins, going broke).

    npm run rtp            # exact RTP + Monte Carlo per machine
    node tools/rtp.js --tune   # re-tune paytables to each machine's target RTP

## Deploy

Copy `src/*` into `badprompts/one-armed-prover/` and deploy badprompts.
