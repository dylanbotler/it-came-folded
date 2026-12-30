// The folding, and nothing else. No page in here, so node can run it too.
//
// The sheet is COLS by ROWS panels. A state is a Map from "x,y" to a stack of
// layers, bottom first. A layer is one panel: which one (c, r), and whether it
// has been mirrored left-right (mx) and top-bottom (my) since it lay flat.
// Mirrored once: you see the back. Mirrored both ways: the front, upside down.

export const COLS = 4, ROWS = 2;

const key = (x, y) => x + ',' + y;
const xy = k => k.split(',').map(Number);

export function flat() {
  const s = new Map();
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) s.set(key(c, r), [{ c, r, mx: 1, my: 1 }]);
  return s;
}

export function box(s) {
  const p = [...s.keys()].map(xy), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  return { x0, y0, w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1 };
}

const mirror = (stack, axis) => [...stack].reverse().map(l =>
  axis === 'x' ? { ...l, mx: -l.mx } : { ...l, my: -l.my });

// Fold along the crease at `at` (between at-1 and at). `side` is the side that
// moves: -1 is left or top, 1 is right or bottom. It always lands on top.
export function fold(s, { axis, at, side }) {
  const out = new Map(), moving = [];
  for (const [k, stack] of s) {
    const p = xy(k), v = axis === 'x' ? p[0] : p[1];
    if ((side < 0) === (v < at)) moving.push([p, stack]);
    else out.set(k, stack);
  }
  for (const [[x, y], stack] of moving) {
    const k = axis === 'x' ? key(2 * at - 1 - x, y) : key(x, 2 * at - 1 - y);
    out.set(k, [...(out.get(k) || []), ...mirror(stack, axis)]);
  }
  return out;
}

export function turn(s) {
  const { x0, w } = box(s), out = new Map();
  for (const [k, stack] of s) {
    const [x, y] = xy(k);
    out.set(key(2 * x0 + w - 1 - x, y), mirror(stack, 'x'));
  }
  return out;
}

export function folds(s) {
  const { x0, y0, w, h } = box(s), out = [];
  for (let i = 1; i < w; i++) for (const side of [-1, 1]) out.push({ axis: 'x', at: x0 + i, side });
  for (let i = 1; i < h; i++) for (const side of [-1, 1]) out.push({ axis: 'y', at: y0 + i, side });
  return out;
}

export const isPacket = s => s.size === 1;

// What you see of one layer from above. `c` is where the panel is on the map
// side; on the back the columns run the other way.
export function face(l) {
  const back = l.mx * l.my < 0;
  return { back, c: back ? COLS - 1 - l.c : l.c, r: l.r, upside: l.my < 0 };
}
export const faceName = f => (f.back ? 'B' : 'A') + f.r + f.c;

export const topOf = stack => face(stack[stack.length - 1]);
export const underOf = stack => face(mirror(stack, 'x')[stack.length - 1]);
export const mirrored = mirror;

// The same packet, whichever way up it is lying. The order of the panels isn't
// enough: the same order can be folded with the map inside or outside.
export function name(s) {
  const say = st => st.map(l => l.r * COLS + l.c + (l.mx * l.my > 0 ? 'a' : 'b')).join('');
  const st = [...s.values()][0], a = say(st), b = say(mirror(st, 'x'));
  return a < b ? a : b;
}
