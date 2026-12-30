// Every packet the sheet can be folded into, turning it over whenever you like.
const F = await import(process.argv[2] || '../docs/fold.js');
const id = s => JSON.stringify([...s].map(([k, v]) => { const b = F.box(s), [x, y] = k.split(','); return [x - b.x0, y - b.y0, v.map(l => [l.c, l.r, l.mx, l.my])]; }).sort());
const seen = new Map(), packets = new Map(), todo = [[F.flat(), []]];
for (const [s, path] of todo) {
  const k = id(s); if (seen.has(k)) continue; seen.set(k, path);
  if (F.isPacket(s)) {
    const st = [...s.values()][0], n = F.name(s);
    if (!packets.has(n)) packets.set(n, { out: [F.faceName(F.topOf(st)), F.faceName(F.underOf(st))].sort().join(' '), path });
    continue;
  }
  todo.push([F.turn(s), [...path, 'turn']]);
  for (const f of F.folds(s)) todo.push([F.fold(s, f), [...path, f.axis + (f.at - F.box(s)[f.axis + '0']) + (f.side < 0 ? '-' : '+')]]);
}
const by = {}, one = {};
for (const v of packets.values()) { (by[v.out] ||= []).push(v); for (const f of v.out.split(' ')) one[f] = (one[f] || 0) + 1; }
console.log('states', seen.size, 'packets', packets.size, 'outsides', Object.keys(by).length);
console.log(Object.entries(by).sort((a, b) => a[1].length - b[1].length).map(([k, v]) => k + ' x' + v.length + ' ' + v[0].path).join(' | '));
console.log(JSON.stringify(one));
