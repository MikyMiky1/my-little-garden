import { CardBuilder } from './cards.js';
import { color as toColor } from './color.js';
import {
  TAU,
  clamp,
  frameQuat,
  lerp,
  mulberry32,
  norm,
  rand,
  randomQuat,
  sub,
  len,
  cross,
  add,
  mul,
} from './math.js';

/**
 * The shape vocabulary.
 *
 * A flower describes itself as surfaces and threads; this file turns those into
 * cards. Everything a flower needs to exist is here, so a flower file is only
 * the geometry that makes it that flower and nothing else:
 *
 *   sheet  a parametric surface (a petal, a lip, a leaf, a disc)
 *   rope   a curve with cards rolled around it (a stem, a filament, a tendril)
 *   dots   loose marks in space (seeds, spores, embers)
 *   blade  a leaf shortcut: a strip that grows out and bends over
 *
 * All four take the same colour, size and timing options, so a flower can hand
 * over a function of (u, v) and get a gradient, a stagger and an occlusion pass
 * for free.
 */

const DEFAULT_SIZE = 0.045;

/**
 * `density` (0..1] coarsens the grid everywhere at once: surfaces fit fewer,
 * slightly larger cards, dots keep a fraction of their marks, threads take
 * shorter steps. It exists so a very detailed flower can be held to a card
 * budget without losing any of its parts: the anatomy stays, the resolution
 * drops.
 */
export function sculpt(builder = new CardBuilder(), { rnd = mulberry32(1), atlas = null, phraseCount = 1, origin = [0, 0, 0], cardScale = 1, density = 1 } = {}) {
  // two separate effects, because they are two different things: `dens` is how
  // fine the grid is (more cards), `cardS` is how big each card is drawn. Card
  // size falls only gently with density, so a dense flower is more sentences
  // rather than the same sentences drawn smaller.
  const dens = 1 / Math.sqrt(Math.max(0.05, density));
  const cardS = 1 / Math.pow(Math.max(0.05, density), 0.15);
  const marks = atlas ? atlas.marks : {};
  const mark = (name) => (atlas ? atlas.mark(name) : 0);

  /** A cell index for a word card, spread across the phrases the flower chose. */
  const word = () => Math.floor(rnd() * Math.max(1, phraseCount));

  const resolve = (v, ...args) => (typeof v === 'function' ? v(...args) : v);

  /** One card. Everything else in this file funnels through here. */
  function card(o) {
    // a flower may hand over a hex string, a THREE.Color, or a function of the
    // surface; the packed arrays only ever take a colour object
    if (typeof o.c === 'string') o.c = toColor(o.c);
    const from = o.from ?? o.sp ?? [origin[0] + rand(rnd, -0.05, 0.05), origin[1] + rand(rnd, -0.05, 0.05), origin[2] + rand(rnd, -0.05, 0.05)];
    const q = o.q ?? frameQuat(o.n ?? [0, 0, 1], o.up ?? [0, 1, 0], o.roll ?? 0);
    builder.add({
      p: o.p,
      q,
      sp: from,
      sq: o.sq ?? randomQuat(rnd),
      s: o.s ?? DEFAULT_SIZE,
      c: o.c,
      start: o.start ?? 0.34,
      span: o.span ?? 0.26,
      seed: o.seed ?? rnd(),
      arc: o.arc ?? 0,
      m: o.m ?? 0,
      phrase: o.phrase ?? word(),
      shade: o.shade ?? 1,
    });
  }

  /**
   * Fill a surface with cards.
   *
   *   surface(u, v) -> { p, n, up?, roll?, s?, c?, shade? }
   *
   * u and v run over their ranges; the grid is sampled in the middle of each
   * cell with a jitter of up to `jitter` of a cell, and the card size defaults
   * to just over the local sample spacing so the surface stays closed.
   */
  /**
   * Fill a surface with cards.
   *
   *   surface(u, v) -> { p, n?, up?, c?, shade?, start?, span?, from? }
   *
   * The card count comes from the surface itself: measure how far it runs in u
   * and in v, then fit cards of the wanted width along one and four along the
   * other, because every card is four times as wide as it is tall. A flower
   * only says how big a card should be on this surface, not how many to use.
   */
  function sheet(o) {
    const {
      surface,
      u = [0, 1],
      v = [0, 1],
      jitter = 0.4,
      size,
      color,
      start,
      span,
      arc = 0,
      m = 0,
      shade = 1,
      from,
      roll = 0,
      skip,
      phrase,
      maxCols = 150,
      maxRows = 340,
    } = o;

    const cardW = (resolve(size) ?? 0.03) * cardScale * dens;
    let cols = o.cols;
    let rows = o.rows;

    if (!cols || !rows) {
      const run = (axis) => {
        let total = 0;
        let prev = null;
        for (let k = 0; k <= 6; k++) {
          const f = k / 6;
          const hit =
            axis === 'u'
              ? surface(lerp(u[0], u[1], f), (v[0] + v[1]) / 2)
              : surface((u[0] + u[1]) / 2, lerp(v[0], v[1], f));
          if (hit && hit.p && prev) total += len(sub(hit.p, prev));
          if (hit && hit.p) prev = hit.p;
        }
        return total;
      };
      cols = cols || clamp(Math.round(run('u') / cardW), 2, maxCols);
      rows = rows || clamp(Math.round(run('v') / (cardW / 4)), 2, maxRows);
    }

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const uu = lerp(u[0], u[1], (i + 0.5 + rand(rnd, -jitter, jitter)) / cols);
        const vv = lerp(v[0], v[1], (j + 0.5 + rand(rnd, -jitter, jitter)) / rows);
        if (skip && skip(uu, vv)) continue;

        const hit = surface(uu, vv);
        if (!hit || !hit.p) continue;

        // a surface may hand back its normal, or leave it to be worked out from
        // the way it is bending there
        if (!hit.n) {
          const e = 0.004;
          const a = surface(clamp(uu + e, u[0], u[1]), vv);
          const b = surface(clamp(uu - e, u[0], u[1]), vv);
          const c = surface(uu, clamp(vv + e, v[0], v[1]));
          const d = surface(uu, clamp(vv - e, v[0], v[1]));
          if (a && b && c && d) {
            const cr = cross(sub(a.p, b.p), sub(c.p, d.p));
            if (len(cr) > 1e-9) hit.n = norm(cr);
          }
        }

        card({
          p: hit.p,
          n: hit.n ?? [0, 0, 1],
          up: hit.up,
          roll: hit.roll ?? resolve(roll, uu, vv, hit),
          s: resolve(size, uu, vv, hit) !== undefined ? resolve(size, uu, vv, hit) * cardS : cardW,
          c: hit.c ?? resolve(color, uu, vv, hit),
          start: hit.start ?? resolve(start, uu, vv, hit),
          span: hit.span ?? resolve(span, uu, vv, hit),
          shade: hit.shade ?? resolve(shade, uu, vv, hit),
          arc: resolve(arc, uu, vv, hit),
          m: resolve(m, uu, vv, hit),
          from: from ? resolve(from, uu, vv, hit) : hit.from,
          phrase: resolve(phrase, uu, vv, hit) ?? word(),
        });
      }
    }
  }

  /**
   * A curve with cards rolled around it: a stem, a stamen, a tendril, a thread.
   * Two cards per step at a quarter turn from each other, so the line reads
   * solid from any angle instead of disappearing edge-on.
   */
  function rope(o) {
    const {
      curve,
      steps = 60,
      size = 0.03,
      color,
      start = 0.16,
      span = 0.3,
      arc = 0,
      m = 1,
      from,
      sides = 2,
      taper = null,
      phrase,
    } = o;

    const stride = Math.max(2, Math.round(steps / dens));
    let prev = null;
    for (let i = 0; i <= stride; i++) {
      const t = i / stride;
      const hit = curve(t);
      if (!hit || !hit.p) continue;
      const p = hit.p;
      const tangent = hit.tangent ?? (prev ? norm(sub(p, prev)) : [0, 1, 0]);
      prev = p;
      const n = hit.n ?? tangent;
      const scale = (taper ? taper(t) : 1) * size;
      for (let k = 0; k < sides; k++) {
        const roll = (k / sides) * TAU + (hit.roll ?? 0);
        card({
          p,
          n,
          up: hit.up ?? [0, 1, 0],
          roll,
          s: scale,
          c: resolve(color, t, p),
          start: resolve(start, t),
          span: resolve(span, t),
          arc: resolve(arc, t),
          m: resolve(m, t),
          from: from ? resolve(from, t) : hit.from,
          phrase: resolve(phrase, t) ?? word(),
          shade: hit.shade,
        });
      }
    }
  }

  /** Loose marks: seeds on the wind, dust in the light, embers off a fire. */
  function dots(o) {
    const {
      count = 200,
      at,
      size = 0.02,
      color,
      start = 0.3,
      span = 0.3,
      arc = 0,
      m = 0,
      from,
      mark: markName = 'dot',
      shade = 1,
      normal,
      phrase,
    } = o;
    const cell = markName ? mark(markName) : null;
    const marks = Math.max(1, Math.round(count * density));

    for (let i = 0; i < marks; i++) {
      const hit = at(i / marks, i);
      if (!hit || !hit.p) continue;
      card({
        p: hit.p,
        n: hit.n ?? (normal ? resolve(normal, i) : [0, 0, 1]),
        s: resolve(size, i / count, hit) ?? size,
        c: resolve(color, i / count, hit),
        start: resolve(start, i / count),
        span: resolve(span, i / count),
        arc: resolve(arc, i / count),
        m: resolve(m, i / count),
        from: from ? resolve(from, i / count) : hit.from,
        phrase: phrase !== undefined ? resolve(phrase, i / count) : cell ?? word(),
        shade: resolve(shade, i / count),
        roll: rand(rnd, 0, TAU),
      });
    }
  }

  /**
   * A leaf or a grass blade: a strip from `at` along `dir`, `length` long,
   * `width` wide, bending over by `bend` and twisting by `twist`.
   */
  function blade(o) {
    const {
      at = [0, 0, 0],
      dir = [0, 1, 0],
      length = 0.5,
      width = 0.09,
      bend = 0.35,
      twist = 0,
      cup = 0.35,
      cols,
      rows,
      color,
      size,
      start,
      span,
      m = 1,
      from,
    } = o;

    const up = norm(dir);
    let side = cross(up, [0, 0, 1]);
    if (len(side) < 1e-4) side = cross(up, [1, 0, 0]);
    side = norm(side);
    const face = norm(cross(side, up));

    const point = (u, v) => {
      // v along the blade, u across it; the tip curls in the plane of `bend`
      const drop = bend * v * v;
      const taper = Math.sin(Math.PI * Math.pow(v, 0.65)) * (1 - 0.15 * v);
      const across = (u * 2 - 1) * width * taper;
      const cupY = -cup * width * (1 - Math.pow((u * 2 - 1), 2)) * (1 - v);
      const p = add(
        add(add(at, mul(up, v * length)), mul(side, across)),
        mul(face, drop + cupY),
      );
      return p;
    };

    sheet({
      cols,
      rows,
      u: [0, 1],
      v: [0.02, 1],
      color,
      size,
      start,
      span,
      m,
      from,
      surface: (u, v) => {
        // a leaf is a flat thing: its cards all face the same way and only the
        // twist turns them, so the strip reads as one surface instead of a mess
        let n = face;
        if (twist) {
          const a = twist * v;
          n = add(mul(face, Math.cos(a)), mul(side, Math.sin(a)));
        }
        return { p: point(u, v), n, up };
      },
    });
  }

  return {
    builder,
    rnd,
    atlas,
    marks,
    mark,
    word,
    card,
    sheet,
    rope,
    dots,
    blade,
    resolve,
  };
}

/** A small helper for the loop most flowers write: petals around an axis. */
export function whorl(count, fn, offset = 0) {
  for (let i = 0; i < count; i++) fn((i / count) * TAU + offset, i / count, i);
}

/** Curve helpers, so flower files stay about flowers. */
export const curves = {
  /** A stem: rises, leans, and can arc over. */
  stem: ({ height = 1, lean = 0.1, arc = 0, phase = 0 } = {}) => (t) => {
    const p = [
      Math.sin(t * Math.PI * 0.5 + phase) * lean + Math.sin(t * 2.4) * arc,
      t * height,
      Math.cos(t * Math.PI * 0.5 + phase) * lean * 0.6,
    ];
    const d = [
      Math.cos(t * Math.PI * 0.5 + phase) * lean * 0.5 + Math.cos(t * 2.4) * arc * 2.4,
      height,
      -Math.sin(t * Math.PI * 0.5 + phase) * lean * 0.3,
    ];
    return { p, tangent: norm(d) };
  },
  /** A hanging chain: falls away from a point and swings. */
  droop: ({ from = [0, 0, 0], length = 0.8, out = 0.25, swing = 0.05 } = {}) => (t) => {
    const p = [
      from[0] + out * Math.sin(t * 1.4) + Math.sin(t * 5) * swing * t,
      from[1] - t * length,
      from[2] + out * 0.4 * t,
    ];
    return { p, tangent: [out * Math.cos(t * 1.4) * 1.4, -length, out * 0.4] };
  },
};
