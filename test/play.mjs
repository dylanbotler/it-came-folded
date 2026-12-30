// Plays the page in a real browser. URL as the argument.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const pw = chromium || (await import(process.env.PLAYWRIGHT)).default.chromium;
const url = process.argv[2], shots = process.argv[3];
const b = await pw.launch();
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok', m); };
for (const [w, h, still] of [[1280, 800, false], [400, 760, true], [320, 568, true], [800, 400, true]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: still ? 'reduce' : 'no-preference' });
  const bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text()));
  p.on('requestfailed', r => bad.push(r.url())); p.on('response', r => r.status() > 399 && bad.push(r.url()));
  const shot = async s => shots && p.screenshot({ path: `${shots}/${w}-${s}.png` });
  const nap = () => p.waitForTimeout(still ? 80 : 1100);
  const press = async s => { await p.click(s); await nap(); };
  const say = () => p.textContent('#say');
  const panels = () => p.locator('#sheet button.p').count();
  // the fold tabs in reading order, as [text, box]
  const drag = async (fx, fy, tx, ty) => {
    await p.evaluate(() => document.querySelector('#bonnet').scrollIntoView({ block: 'center' }));
    const r = await p.evaluate(() => { const q = [...document.querySelectorAll('#sheet button.p')].map(e => e.getBoundingClientRect());
      return { l: Math.min(...q.map(e => e.left)), t: Math.min(...q.map(e => e.top)), r: Math.max(...q.map(e => e.right)), b: Math.max(...q.map(e => e.bottom)) }; });
    const at = (x, y) => [r.l + x * (r.r - r.l), r.t + y * (r.b - r.t)];
    await p.mouse.move(...at(fx, fy)); await p.mouse.down(); await p.mouse.move(...at((fx + tx) / 2, (fy + ty) / 2), { steps: 4 });
    await p.mouse.move(...at(tx, ty), { steps: 4 }); await p.mouse.up(); await nap();
  };
  await p.goto(url); await nap(); await shot('flat');
  ok(await panels() === 8, `${w}: eight panels`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: no sideways scroll`);
  const start = await say();
  await press('#stow'); ok(await say() !== start, `${w}: too big for the glovebox: ${await say()}`);
  await press('#turn'); await shot('back'); await press('#turn');
  // as printed on the back
  const printed = async () => { await drag(.95, .3, .6, .3); ok(await panels() === 6, `${w}: 1`); await drag(.5, .1, .5, .9); ok(await panels() === 3, `${w}: 2`);
    await drag(.5, .5, .95, .5); ok(await panels() === 2, `${w}: 3`); await shot('two'); await drag(.1, .5, .9, .5); ok(await panels() === 1, `${w}: 4`); };
  for (const [btn, word] of [['#a', 'It is left'], ['#b', 'isn’t'], ['#c', 'Gantry']]) {
    await printed(); await press('#stow');
    ok((await say()).includes('And that’s the back'), `${w}: both covers`); await shot('which');
    ok(await p.isVisible('#post'), `${w}: signpost`);
    await press(btn); ok((await say()).includes(word), `${w}: ${btn}`); ok(!await p.isVisible('#post'), `${w}: signpost gone`);
    if (btn !== '#c') { ok(await panels() === 1 || await p.locator('#sheet .p').count() === 8, `${w}: shut`); await shot('there'); await press('#a'); }
    ok(await panels() === 8, `${w}: open again`);
  }
  // every tab works, and unfold undoes it
  const count = await p.locator('#bonnet .tab, #sheet .tab').count();
  ok(count === 8, `${w}: eight tabs (${count})`);
  for (let i = 0; i < count; i++) { await p.locator('.tab').nth(i).click(); await nap(); assert.ok(await panels() < 8); await press('#undo'); assert.equal(await panels(), 8); }
  ok(true, `${w}: every tab folds and unfolds`);
  // tap for a closer look, by mouse and by key
  await p.locator('#sheet button.p').nth(5).click(); ok(await p.locator('#close').evaluate(d => d.open), `${w}: closer`); await shot('close');
  await p.keyboard.press('Escape'); ok(!await p.locator('#close').evaluate(d => d.open), `${w}: shut again`);
  await p.locator('#sheet button.p').nth(0).focus(); await p.keyboard.press('Enter'); ok(await p.locator('#close').evaluate(d => d.open), `${w}: closer by key`); await p.keyboard.press('Escape');
  // fold any old how, twenty times: it always ends, and always goes in
  const seen = new Set();
  for (let k = 0; k < (still ? 20 : 3); k++) {
    for (let m = 0; await p.locator('.tab').count(); m++) { assert.ok(m < 9); await p.locator('.tab').nth(Math.random() * await p.locator('.tab').count() | 0).click(); await nap(); }
    await press('#stow'); const t = await say(); seen.add(t); assert.ok(!/undefined|NaN/.test(t), t);
    if (k === 1) await shot('stowed');
    if (await p.isVisible('#post')) await press('#c'); else await press('#a');
    assert.equal(await panels(), 8); assert.ok(!/undefined/.test(await say()));
  }
  ok(true, `${w}: any old how, ${seen.size} remarks`); await shot('end');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: still no sideways scroll`);
  ok(!bad.length, `${w}: no errors ${bad}`);
  await p.close();
}
await b.close(); console.log(n, 'fine');
