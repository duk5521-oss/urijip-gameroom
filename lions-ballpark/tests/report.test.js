// 조정용 보고서(기본 목록에 없음): bash tests/run.sh report
import { test } from './harness.js';
import { simulate } from './sim.js';
const f = v => v.toFixed(3);
test('보고서', () => {
  const out = [];
  for (const [n, o] of [['mm3', {}], ['rr3', { defense: 'random', offense: 'random' }], ['mm5', { innings: 5 }], ['mm7', { innings: 7 }], ['mm9', { innings: 9 }],
    ['swing', { offense: 'swing' }], ['take', { offense: 'take' }], ['bunt', { offense: 'bunt' }], ['fast', { defense: 'fastball' }], ['curve', { defense: 'curve' }], ['slider', { defense: 'slider' }], ['change', { defense: 'changeup' }]]) {
    const r = simulate({ games: 3000, innings: 3, seed: 5, ...o });
    out.push(`${n} 승${f(r.winRate)} HR${f(r.homeHR)}/${f(r.awayHR)} R${r.avgRuns.map(f)}`);
  }
  throw new Error(out.join(' | '));
});
