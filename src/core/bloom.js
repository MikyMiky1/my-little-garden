import { mulberry32 } from './rng.js';

/**
 * How a flower opens.
 *
 * Every card carries a start time and a span, and the renderer turns those into
 * a growth curve. The same flower, with the same cards, can therefore perform
 * many different ways just by rewriting those two numbers: nothing else about
 * the plant changes, so a replay is a different performance of the same flower.
 *
 * A performance is a choreography, and a choreography is a rank over the cards:
 * which card opens first, which one last. Nine ranks come out of the geometry
 * the flower was already built with, its radius, its height, its angle round the
 * axis and the order it was made in, and each one can be read forwards or
 * backwards, so there are eighteen orders. Each order is then paced three ways
 * and spread over three widths of the timeline, and the two orders the flowers
 * were authored with are kept as they are.
 *
 * The pool that comes out is not assumed to be varied. `distinct` throws away
 * any performance that opens a stand-in flower the way one already in the pool
 * does, so the page never carries two animations a person cannot tell apart.
 *
 * Nothing here is picked by hand and nothing is picked by the visitor: a visit
 * deals every flower its own performance from the pool (see `dealPerformances`),
 * so no two species repeat one, and the next visit deals a different set.
 */

const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* --------------------------------------------------------------- geometry */

/** A fixed number per card in 0..1: the same card always gets the same one. */
function hash(i) {
  let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * The flower, as a choreography sees it, in the numbers a rank can use: how far
 * a card sits from the axis, how high up the plant, which way round the axis,
 * which ring of the flower, and its own fixed noise.
 */
function geometryOf(data) {
  const { count, pos } = data;
  let rmax = 0;
  let ymin = Infinity;
  let ymax = -Infinity;
  for (let i = 0; i < count; i++) {
    const r = Math.hypot(pos[i * 3], pos[i * 3 + 2]);
    if (r > rmax) rmax = r;
    const y = pos[i * 3 + 1];
    if (y < ymin) ymin = y;
    if (y > ymax) ymax = y;
  }
  const radius = rmax || 1;
  const height = ymax - ymin || 1;

  const r = new Float32Array(count);
  const y = new Float32Array(count);
  const a = new Float32Array(count);
  const ring = new Float32Array(count);
  const noise = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const nr = Math.hypot(pos[i * 3], pos[i * 3 + 2]) / radius;
    r[i] = nr;
    y[i] = (pos[i * 3 + 1] - ymin) / height;
    a[i] = ((Math.atan2(pos[i * 3 + 2], pos[i * 3]) + TAU) % TAU) / TAU;
    ring[i] = Math.round(nr * 4) / 4;
    noise[i] = hash(i);
  }
  return { r, y, a, ring, noise };
}

/** The order a choreography reads the cards in. */
const ORDERS = {
  /** the heart first, the flower opening outward from the middle */
  heart: (i, g) => g.r[i],
  /** the plant from the ground up */
  root: (i, g) => g.y[i],
  /** one side of the flower first, travelling round the axis */
  wind: (i, g) => g.a[i],
  /** the order the cards were made in, scrambled by the golden ratio */
  spiral: (i) => (i * 0.6180339887498949) % 1,
  /** a wave that climbs as it turns */
  tide: (i, g) => (g.a[i] * 0.7 + g.y[i] * 0.3) % 1,
  /** whorl by whorl: each ring of the flower opens as one */
  layers: (i, g) => g.ring[i] + g.y[i] * 0.02,
  /** a diagonal front, angle and radius together */
  weave: (i, g) => (g.a[i] * 1.5 + g.r[i]) % 1,
  /** no order at all: it sparkles open */
  seed: (i, g) => g.noise[i],
  /** the heart and the rim first, the two fronts meeting in the middle */
  meet: (i, g) => -Math.abs(g.r[i] - 0.55),
};

/** How the queue is paced: an exponent on the rank, so most cards are early or late. */
const TEMPOS = [
  { word: 'rushed', p: 0.72 },
  { word: 'steady', p: 1 },
  { word: 'held', p: 1.42 },
];

/** How much of the performance the queue itself is spread over. */
const SPREADS = [
  { word: 'tight', v: 0.5 },
  { word: 'open', v: 0.65 },
  { word: 'wide', v: 0.8 },
];

/** An average card takes this much of the performance to arrive. */
const SETTLE = 0.3;

/* --------------------------------------------------------------- timing */

/**
 * The timing a performance writes onto a flower: a start and a span per card.
 *
 * The queue is spread over `spread` of the timeline and paced by `tempo`, and
 * what is left over is the time a card itself takes to arrive, so the last card
 * to start still lands inside the performance. The cards keep the variation in
 * travel time the flower was built with, scaled so an average card takes
 * `SETTLE` of the run.
 */
export function timingFor(performance, data) {
  const { count, start, span } = data;
  if (!count || !performance) return null;

  // the two authored orders keep the timing the flower was built with
  if (performance.order === 'grow') return { start, span };
  if (performance.order === 'unmake') {
    const out = new Float32Array(count);
    for (let i = 0; i < count; i++) out[i] = clamp01(1 - (start[i] + span[i]));
    return { start: out, span };
  }

  const g = geometryOf(data);
  const key = ORDERS[performance.order];
  const keys = new Float32Array(count);
  for (let i = 0; i < count; i++) keys[i] = key(i, g);

  const queue = new Array(count);
  for (let i = 0; i < count; i++) queue[i] = i;
  queue.sort((p, q) => keys[p] - keys[q]);

  let mean = 0;
  for (let i = 0; i < count; i++) mean += span[i];
  const scale = SETTLE / (mean / count || SETTLE);

  const outSpan = new Float32Array(count);
  let widest = 0;
  for (let i = 0; i < count; i++) {
    const s = Math.min(SETTLE * 1.4, Math.max(SETTLE * 0.7, span[i] * scale));
    outSpan[i] = s;
    if (s > widest) widest = s;
  }

  const room = Math.max(0, 1 - widest);
  const last = count > 1 ? count - 1 : 1;
  const outStart = new Float32Array(count);
  for (let k = 0; k < count; k++) {
    const rank = performance.back ? 1 - k / last : k / last;
    outStart[queue[k]] = room * performance.spread * Math.pow(rank, performance.tempo);
  }
  return { start: outStart, span: outSpan };
}

/** Rewrite a packed flower's timing so it performs as the given performance. */
export function applyBloom(data, performance) {
  const timing = timingFor(performance, data);
  if (!timing) return data;
  data.start = timing.start;
  data.span = timing.span;
  return data;
}

/* ------------------------------------------------------------------ pool */

function candidates() {
  const list = [
    { order: 'grow', back: false, tempo: 1, spread: 1, name: 'grow', label: 'the order it was made in' },
    { order: 'unmake', back: false, tempo: 1, spread: 1, name: 'unmake', label: 'the last thing made first' },
  ];
  for (const order of Object.keys(ORDERS)) {
    for (const back of [false, true]) {
      const name = back ? `${order} back` : order;
      for (const tempo of TEMPOS) {
        for (const spread of SPREADS) {
          list.push({
            order,
            back,
            tempo: tempo.p,
            spread: spread.v,
            name,
            label: `${name}, ${tempo.word}, ${spread.word}`,
          });
        }
      }
    }
  }
  return list;
}

/**
 * A stand-in flower, for checking the pool against itself: a disc of cards on a
 * stem with two leaves, built the way a real flower is. A performance that
 * opens this one the way another does would not be tellable apart on a real
 * flower either.
 */
function standIn(count = 300) {
  const pos = new Float32Array(count * 3);
  const start = new Float32Array(count);
  const span = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const u = i / count;
    if (u < 0.7) {
      // the head: a disc of cards on the golden angle
      const angle = i * 2.399963229728653;
      const r = Math.sqrt(((i * 37) % 100) / 100) * 0.9;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = 0.05 * r * r;
      pos[i * 3 + 2] = Math.sin(angle) * r;
    } else if (u < 0.9) {
      // the stem, leaning
      const t = (u - 0.7) / 0.2;
      pos[i * 3] = Math.sin(t * 2.1) * 0.04;
      pos[i * 3 + 1] = -1 + t * 1.05;
      pos[i * 3 + 2] = Math.cos(t * 1.7) * 0.04;
    } else {
      // two leaves
      const t = (u - 0.9) / 0.1;
      const side = t < 0.5 ? -1 : 1;
      const k = (t % 0.5) * 2;
      pos[i * 3] = side * (0.12 + k * 0.5);
      pos[i * 3 + 1] = -0.5 + Math.sin(k * Math.PI) * 0.16;
      pos[i * 3 + 2] = k * 0.1 - 0.05;
    }
    start[i] = 0.04 + 0.62 * u;
    span[i] = 0.22;
  }
  return { count, pos, start, span };
}

const STAND_IN = standIn();

/**
 * What a performance looks like over time: for each slice of the run, how much
 * of the flower has started and where that part of it sits.
 */
function fingerprint(performance, bins = 12) {
  const timing = timingFor(performance, STAND_IN);
  const g = geometryOf(STAND_IN);
  const n = STAND_IN.count;
  const cells = Array.from({ length: bins }, () => ({ n: 0, r: 0, y: 0, c: 0, s: 0 }));
  for (let i = 0; i < n; i++) {
    const b = Math.min(bins - 1, Math.max(0, Math.floor(timing.start[i] * bins)));
    cells[b].n += 1;
    cells[b].r += g.r[i];
    cells[b].y += g.y[i];
    cells[b].c += Math.cos(g.a[i] * TAU);
    cells[b].s += Math.sin(g.a[i] * TAU);
  }
  const out = [];
  for (const cell of cells) {
    const k = cell.n || 1;
    out.push(cell.n / n, cell.r / k, cell.y / k, cell.c / k, cell.s / k);
  }
  return out;
}

const apart = (a, b) => {
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    const v = Math.abs(a[i] - b[i]);
    if (v > d) d = v;
  }
  return d;
};

/**
 * Keep a performance only if it opens the stand-in flower differently from
 * every performance already kept: the same queue, the same rhythm and the same
 * shape on screen would make the pool lie about how many animations it holds.
 */
function distinct(list) {
  const kept = [];
  for (const performance of list) {
    const print = fingerprint(performance);
    if (kept.every((k) => apart(k.print, print) >= 0.07)) kept.push({ performance, print });
  }
  return kept.map((k) => k.performance);
}

/** Every performance the garden can play. Larger than the garden, by design. */
export const BLOOM_VARIANTS = distinct(candidates());

/**
 * Which performance each flower gets on this visit.
 *
 * The pool is larger than the garden, so a visit can deal every flower a
 * different one: shuffle the pool from the visit's own number and hand them
 * out. The same visit keeps its performances (a replay, a step back), and the
 * next visit deals a different set.
 */
export function dealPerformances(order, nonce) {
  const deck = Array.from({ length: BLOOM_VARIANTS.length }, (_, i) => i);
  const rnd = mulberry32((nonce | 0) + 1);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const held = deck[i];
    deck[i] = deck[j];
    deck[j] = held;
  }
  const out = new Map();
  order.forEach((id, i) => out.set(id, deck[i % deck.length]));
  return out;
}
