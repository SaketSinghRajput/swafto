// SUS scorer for the synthetic panel. usage: node panel/swafto/sus.mjs "name:a1,...,a10" ... [--stretch=ca,gig]
// Odd items score answer-1, even items 5-answer; sum x 2.5. Prints per persona, mean (all, target), median, range,
// and the count of scale-end answers (1s and 5s) across all answers. Synthetic: trend only.
const args = process.argv.slice(2);
const stretch = (args.find(a => a.startsWith('--stretch=')) || '--stretch=ca,gig').slice(10).split(',');
const rows = args.filter(a => !a.startsWith('--')).map(a => { const [n, s] = a.split(':'); const v = s.split(',').map(Number);
  if (v.length !== 10 || v.some(x => !Number.isInteger(x) || x < 1 || x > 5)) throw new Error('bad ' + a);
  return { n, v, t: v.reduce((acc, x, i) => acc + (i % 2 === 0 ? x - 1 : 5 - x), 0) * 2.5 }; });
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
rows.forEach(r => console.log(r.n.padEnd(12), r.t, r.v.join(',')));
const all = rows.map(r => r.t), tgt = rows.filter(r => !stretch.includes(r.n)).map(r => r.t);
const flat = rows.flatMap(r => r.v);
console.log('n', rows.length, 'mean all', mean(all).toFixed(1), 'mean target', tgt.length ? mean(tgt).toFixed(1) : '-', 'median', med(all), 'min', Math.min(...all), 'max', Math.max(...all));
console.log('answers', flat.length, 'ones', flat.filter(x => x === 1).length, 'fives', flat.filter(x => x === 5).length,
  'dist', [1, 2, 3, 4, 5].map(k => `${k}:${flat.filter(x => x === k).length}`).join(' '));
