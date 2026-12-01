// RTP report + tuner for ONE-ARMED PROVER.
//   node tools/rtp.js          exact RTP per machine + Monte Carlo check
//   node tools/rtp.js --tune   find a pay scale per machine that hits its target RTP
import { MACHINES, buildStrips, exactRTP, spin, LINES } from '../src/engine.js';

const NICE = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 750, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7500, 8000, 10000, 12000, 15000, 20000, 25000, 30000, 40000, 50000];
const nice = (v) => NICE.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const tune = process.argv.includes('--tune');
const N = Number(process.env.SPINS || 300000);

for (const m of MACHINES) {
  const strips = buildStrips(m);
  if (tune) {
    const orig = JSON.parse(JSON.stringify(m.pays));
    let lo = 0.2, hi = 5;
    for (let i = 0; i < 30; i++) {
      const k = (lo + hi) / 2;
      for (const s in orig) m.pays[s] = orig[s].map((v) => nice(v * k));
      exactRTP(m, strips).total > m.target ? (hi = k) : (lo = k);
    }
    for (const s in orig) m.pays[s] = orig[s].map((v) => nice(v * hi));
    // greedy fine-tune: nudge single entries one notch on the nice ladder toward the target
    for (let it = 0; it < 40; it++) {
      const cur = exactRTP(m, strips).total;
      if (Math.abs(cur - m.target) < 0.0015) break;
      let best = null;
      for (const s in m.pays) for (let c = 0; c < 3; c++) {
        const v = m.pays[s][c], i = NICE.indexOf(v), nv = NICE[i + (cur > m.target ? -1 : 1)];
        if (!nv || (c > 0 && nv <= m.pays[s][c - 1]) || (c < 2 && nv >= m.pays[s][c + 1])) continue;
        m.pays[s][c] = nv;
        const t = exactRTP(m, strips).total;
        m.pays[s][c] = v;
        if (!best || Math.abs(t - m.target) < best.d) best = { s, c, nv, d: Math.abs(t - m.target) };
      }
      if (!best) break;
      m.pays[best.s][best.c] = best.nv;
    }
    console.log(`${m.id} pays:`, JSON.stringify(m.pays));
  }
  const ex = exactRTP(m, strips);
  // Monte Carlo, playing free spins out like the game does
  let bet = m.bets[2], wagered = 0, won = 0, hits = 0, ldw = 0, fsTrig = 0, maxWin = 0;
  for (let i = 0; i < N; i++) {
    wagered += bet;
    const r = spin(m, strips, bet);
    let w = r.win;
    if (r.win > 0) hits++;
    if (r.win > 0 && r.win < bet) ldw++;
    if (r.fs) {
      fsTrig++;
      for (let f = 0; f < r.fs[0]; f++) w += spin(m, strips, bet, { free: true, mult: r.fs[1] }).win;
    }
    maxWin = Math.max(maxWin, w / bet);
    won += w;
  }
  const pct = (x) => (100 * x).toFixed(2) + '%';
  console.log(`\n${m.name}  (strip lens ${strips.map((s) => s.length).join('/')})`);
  console.log(`  exact RTP ${pct(ex.total)}  [lines ${pct(ex.line)} · scatter ${pct(ex.scat)} · free spins ${pct(ex.fs)} · jackpots ${pct(ex.jp)}]  target ${pct(m.target)}`);
  console.log(`  MC    RTP ${pct(won / wagered)} over ${N} spins · hit freq ${pct(hits / N)} · LDW ${pct(ldw / N)} · FS 1 in ${Math.round(N / fsTrig)} (exact 1 in ${Math.round(1 / ex.trigger)}) · max win ${Math.round(maxWin)}x · buy ${ex.buyPrice}x`);
}
void LINES;
