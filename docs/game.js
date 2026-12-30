import * as F from './fold.js';
import { A, B, PW, PH, NAMES } from './sheet.js';
import * as SAY from './talk.js';

const $ = id => document.getElementById(id);
const bonnet = $('bonnet'), sheet = $('sheet');
const COVER = 'B03', BACK = 'B11';
const still = matchMedia('(prefers-reduced-motion: reduce)');

const HOLE = 'M600 432 C611 430 617 440 616 451 C618 462 607 468 598 466 C587 468 584 458 585 448 C583 438 590 431 600 432z';
const FRAY = `<path d="${HOLE}" fill="none" stroke="#fff" stroke-width="15"/><path d="${HOLE}" fill="none" stroke="#b9b196" stroke-width="3"/>`;

// The printing goes in once; every panel borrows its piece of it. The hole is a
// real hole, so you can see whatever is underneath.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<clipPath id="holed"><path clip-rule="evenodd" d="M0 0H1200V900H0z${HOLE}"/></clipPath>
<g id="sideA" clip-path="url(#holed)">${A}${FRAY}</g><g id="sideB" clip-path="url(#holed)">${B}${FRAY}</g></defs></svg>`);

const art = f => `<svg viewBox="${f.c * PW} ${f.r * PH} ${PW} ${PH}" aria-hidden="true"${f.upside ? ' style="transform:rotate(180deg)"' : ''}><use href="#side${f.back ? 'B' : 'A'}"/></svg>`;

let state = F.flat(), past = [], leg = 0, busy = false, phase = 'fold', refused = 0, size = 100;
const heard = {};
const look = { x: 0, y: 0 }; // where the grid's 0,0 is on the bonnet

const say = t => { $('say').textContent = t; };

// ---------- drawing ----------

function measure() {
  const b = F.box(state), W = bonnet.clientWidth, H = bonnet.clientHeight;
  size = Math.min((W - (b.h > 1 ? 62 : 24)) / b.w, (H - 74) / b.h / 1.5, 230);
  look.x = (W - b.w * size) / 2 - b.x0 * size - (b.h > 1 && W < 700 ? 19 : 0);
  look.y = (H - 50 - b.h * size * 1.5) / 2 - b.y0 * size * 1.5 + 4;
}
const shade = f => `linear-gradient(${(f.c + f.r) % 2 ? 90 : 270}deg, rgb(44 42 51 / .13), transparent 22%, transparent 80%, rgb(255 255 255 / .22))`;

function panel(x, y, layer, depth, top) {
  const f = F.face(layer), el = document.createElement(top ? 'button' : 'div');
  el.className = 'p';
  el.style.cssText = `left:${x * size}px;top:${y * size * 1.5}px;width:${size}px;height:${size * 1.5}px;`;
  el.innerHTML = art(f) + `<span class="shade" style="background:${shade(f)}"></span>`;
  if (depth) el.style.boxShadow = `0 ${Math.min(depth, 7)}px 0 -0.5px #cfc8b0, 0 ${depth + 3}px 9px rgb(60 10 0 / .35)`;
  if (top) {
    el.setAttribute('aria-label', `Look closely: ${NAMES[F.faceName(f)]}${f.upside ? ', upside down' : ''}`);
    el.onclick = e => { if (e.detail === 0) peer(f); };
    el.face = f;
  }
  return el;
}
function stackUp(into, x, y, stack, live) {
  stack.forEach((l, i) => into.append(panel(x, y, l, i === 0 ? stack.length : 0, live && i === stack.length - 1)));
}
const cells = s => [...s].map(([k, st]) => [...k.split(',').map(Number), st]);
const place = () => { sheet.style.transform = `translate(${look.x}px, ${look.y}px)`; };

bonnet.insertAdjacentHTML('beforeend', `<svg id="post" viewBox="0 0 360 300" aria-hidden="true" hidden>
<g stroke="#2c2a33" stroke-width="4" stroke-linejoin="round"><path d="M170 26h20v290h-20z" fill="#fffdf6"/><path d="M170 150h20v28h-20zM170 206h20v28h-20z" fill="#2c2a33"/>
<circle cx="180" cy="18" r="13" fill="#fffdf6"/><path d="M166 48H40L14 71l26 23h126z" fill="#fffdf6"/><path d="M194 58h126l26 23-26 23H194z" fill="#fffdf6"/></g>
<g font-size="17" text-anchor="middle" fill="#2c2a33"><text x="100" y="77">Awaiting letters</text><text x="258" y="87">Awaiting letters</text></g></svg>`);
const live = () => phase === 'fold';
function draw() {
  measure(); place();
  sheet.replaceChildren();
  // left to right, top to bottom, so the tab key goes the way you'd read
  for (const [x, y, st] of cells(state).sort((p, q) => p[1] - q[1] || p[0] - q[0])) stackUp(sheet, x, y, st, true);
  if (live()) tabs();
  buttons();
}

const SAYS = { 'x-1': ['▶', 'Fold the left over to the right'], x1: ['◀', 'Fold the right over to the left'], 'y-1': ['▼', 'Fold the top down over the bottom'], y1: ['▲', 'Fold the bottom up over the top'] };
function tabs() {
  const b = F.box(state);
  for (const f of F.folds(state)) {
    const t = document.createElement('button'), [mark, words] = SAYS[f.axis + f.side];
    const n = f.at - b[f.axis + '0'], of = (f.axis === 'x' ? b.w : b.h) - 1;
    t.className = 'tab'; t.textContent = mark;
    t.setAttribute('aria-label', words + (of > 1 ? `, at crease ${n} of ${of}` : ''));
    const wide = Math.min(36, Math.floor(size / 2) - 4), near = f.side < 0 ? -wide - 2 : 2;
    t.style.width = t.style.height = wide + 'px';
    t.style.left = (f.axis === 'x' ? f.at * size + near : (b.x0 + b.w) * size + 8) + 'px';
    t.style.top = (f.axis === 'y' ? f.at * size * 1.5 + near : (b.y0 + b.h) * size * 1.5 + 12) + 'px';
    t.onclick = () => doFold(f);
    sheet.append(t);
  }
}

// Pull the moving part off the sheet and stand it on a hinge.
function lift(f) {
  sheet.replaceChildren();
  const flap = document.createElement('div'); flap.className = 'flap';
  const hinge = f.axis === 'x' ? f.at * size : f.at * size * 1.5;
  flap.style.transformOrigin = f.axis === 'x' ? `${hinge}px 0` : `0 ${hinge}px`;
  for (const [x, y, st] of cells(state)) {
    const v = f.axis === 'x' ? x : y;
    if ((f.side < 0) !== (v < f.at)) { stackUp(sheet, x, y, st); continue; }
    stackUp(flap, x, y, st);
    const under = document.createDocumentFragment();
    stackUp(under, x, y, F.mirrored(st, f.axis));
    for (const el of under.children) el.style.transform = f.axis === 'x' ? 'rotateY(180deg)' : 'rotateX(180deg)';
    flap.append(under);
  }
  sheet.append(flap);
  const sign = f.axis === 'x' ? (f.side < 0 ? 1 : -1) : (f.side < 0 ? -1 : 1);
  return a => { flap.style.transform = `rotate${f.axis === 'x' ? 'Y' : 'X'}(${sign * a}deg)`; };
}

function swing(set, from, to, ms) {
  if (still.matches) { set(to); return Promise.resolve(); }
  return new Promise(done => {
    const t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
      set(from + (to - from) * e);
      k < 1 ? requestAnimationFrame(step) : done();
    })(t0);
  });
}

// ---------- doing ----------

async function doFold(f, from = 0, set = lift(f)) {
  if (busy) return; busy = true;
  await swing(set, from, 180, 420 * (1 - from / 180) + 60);
  past.push(state); state = F.fold(state, f);
  busy = false; draw();
  const b = F.box(state);
  if (F.isPacket(state)) {
    const f = F.topOf([...state.values()][0]);
    say(`One panel. On the front: ${NAMES[F.faceName(f)].replace(/^how to refold it.*/, 'how to refold it')}${f.upside ? ', upside down' : ''}.`);
  } else $('say').dataset.size = `${b.w} by ${b.h}`;
}
async function turnOver() {
  if (busy) return; busy = true;
  const b = F.box(state), mid = (b.x0 + b.w / 2);
  const set = lift({ axis: 'x', at: b.x0 + b.w, side: -1 });
  const flap = sheet.querySelector('.flap'); flap.style.transformOrigin = `${mid * size}px 0`;
  await swing(set, 0, 180, 520);
  past.push(state); state = F.turn(state); busy = false; draw();
}

function buttons() {
  const choose = { fold: [], stowed: ['Drive on'], which: ['“Left.”', '“Right.”', 'Open the map'], there: ['Open it anyway'] }[phase];
  for (const id of ['stow', 'turn', 'undo', 'open']) $(id).hidden = phase !== 'fold';
  $('undo').disabled = $('open').disabled = !past.length;
  ['a', 'b', 'c'].forEach((id, i) => { $(id).hidden = !choose[i]; $(id).textContent = choose[i] || ''; });
  $('post').toggleAttribute('hidden', phase !== 'which');
  $('how').hidden = phase !== 'fold' || leg > 0;
}
function go(p, focus) { phase = p; draw(); if (focus) $(focus).focus({ preventScroll: true }); }

async function stow() {
  if (busy) return;
  if (!F.isPacket(state)) { say(SAY.TOO_BIG[refused++ % SAY.TOO_BIG.length]); return; }
  const st = [...state.values()][0];
  let top = F.topOf(st), under = F.underOf(st);
  if (F.faceName(under) === COVER) [top, under] = [under, top];
  const t = F.faceName(top), won = t === COVER;
  const li = document.createElement('li'), up = { ...top, upside: false };
  // the back cover is printed the other way up from everything round it
  if (t === BACK) up.upside = true;
  li.innerHTML = art(up); li.setAttribute('aria-label', NAMES[t].split(':').slice(0, 2).join(':'));
  $('row').append(li); $('past').hidden = false;
  say(won ? (F.faceName(under) === BACK ? SAY.BOTH : SAY.COVER) + ' ' + SAY.WHICH : (heard[t] ? SAY.AGAIN : SAY.OUTSIDE)[t]);
  heard[t] = true;
  busy = true;
  sheet.classList.add('away'); sheet.style.transform = `translate(${look.x}px, ${-size * 2}px)`;
  await new Promise(r => setTimeout(r, still.matches ? 0 : 750));
  busy = false;
  phase = won ? 'which' : 'stowed'; buttons(); $('a').focus({ preventScroll: true });
}

function unfold(words) {
  state = F.flat(); past = []; sheet.classList.remove('away');
  say(words); go('fold', 'stow');
}
function arrive(words) {
  // on the bonnet at the harbour, cover up and the right way round
  if (F.faceName(F.topOf([...state.values()][0])) !== COVER) state = F.turn(state);
  if (F.topOf([...state.values()][0]).upside) state = new Map([...state].map(([k, st]) => [k, st.map(l => ({ ...l, mx: -l.mx, my: -l.my }))]));
  sheet.classList.remove('away');
  say(words); go('there', 'a');
}

$('stow').onclick = stow;
$('turn').onclick = turnOver;
$('undo').onclick = () => { if (!busy && past.length) { state = past.pop(); draw(); } };
$('open').onclick = () => { if (!busy) { state = F.flat(); past = []; draw(); } };
$('a').onclick = () => {
  if (phase === 'stowed') { leg++; unfold(SAY.PLACES[leg < SAY.PLACES.length ? leg : 1 + (leg - 1) % (SAY.PLACES.length - 1)]); }
  else if (phase === 'which') arrive(SAY.LEFT);
  else if (phase === 'there') { leg++; unfold(SAY.ANYWAY); }
};
$('b').onclick = () => arrive(SAY.RIGHT);
$('c').onclick = () => { leg++; unfold(SAY.REOPEN); };

function peer(f) { $('big').innerHTML = art({ ...f, upside: f.upside }); $('close').showModal(); }

// ---------- taking hold of the paper ----------

let hold = null;
bonnet.addEventListener('pointerdown', e => {
  const p = e.target.closest('.p');
  if (!p || !p.face || busy || hold || !live() || e.button) return;
  const r = bonnet.getBoundingClientRect();
  hold = { id: e.pointerId, face: p.face, x: e.clientX - r.left - look.x, y: e.clientY - r.top - look.y, f: null, a: 0 };
  bonnet.setPointerCapture(e.pointerId);
});
bonnet.addEventListener('pointermove', e => {
  if (!hold || e.pointerId !== hold.id) return;
  const r = bonnet.getBoundingClientRect();
  const q = { x: e.clientX - r.left - look.x, y: e.clientY - r.top - look.y };
  const dx = q.x - hold.x, dy = q.y - hold.y;
  if (!hold.axis && Math.hypot(dx, dy) < 9) return;
  // once the paper is coming up one way, it takes a real change of mind to go the other
  const lean = hold.axis === 'x' ? 1.6 : hold.axis === 'y' ? 1 / 1.6 : 1;
  const axis = Math.abs(dx) * lean >= Math.abs(dy) ? 'x' : 'y';
  hold.axis = axis;
  const unit = axis === 'x' ? size : size * 1.5, p0 = hold[axis] / unit, p1 = q[axis] / unit, side = p1 > p0 ? -1 : 1;
  // Paper creases halfway between where you took hold and where you've got to.
  const can = F.folds(state).filter(f => f.axis === axis && f.side === side && (side < 0 ? f.at > p0 : f.at < p0));
  if (!can.length) { if (hold.f) { hold.f = null; draw(); } return; }
  const half = (p0 + p1) / 2, f = can.reduce((a, b) => Math.abs(b.at - half) < Math.abs(a.at - half) ? b : a);
  if (!hold.f || hold.f.at !== f.at || hold.f.side !== f.side || hold.f.axis !== f.axis) { hold.f = f; hold.set = lift(f); }
  const d = Math.max(.12, Math.abs(f.at - p0)), cos = Math.max(-1, Math.min(1, (d - Math.abs(p1 - p0)) / d));
  hold.a = Math.min(172, Math.acos(cos) * 180 / Math.PI); hold.set(hold.a);
});
async function drop(e, lost) {
  if (!hold || e.pointerId !== hold.id) return;
  const h = hold; hold = null;
  if (!h.axis) { if (!lost) peer(h.face); return; }
  if (!h.f) return;
  if (h.a > 75 && !lost) return doFold(h.f, h.a, h.set);
  busy = true; await swing(h.set, h.a, 0, 200); busy = false; draw();
}
bonnet.addEventListener('pointerup', e => drop(e));
bonnet.addEventListener('pointercancel', e => drop(e, true));

addEventListener('resize', () => { if (!busy && !hold && !sheet.classList.contains('away')) draw(); });
draw();
