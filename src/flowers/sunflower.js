import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, mul, rand, sub, norm, cross, clamp } from '../core/math.js';
import { ramp, mix } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Sunflower.
 *
 * The head is the whole flower here: a disc of seeds packed on the spiral that
 * sunflowers actually use, ringed by two rows of rays. Everything sits in one
 * plane that leans toward the camera, so the spiral is legible from the front
 * and the flower still has a stem and a pair of leaves underneath it.
 */

const PH = sample(24);
const HEAD = [0, 1.06, 0.04];
const TILT = -0.22;

const head = (v) => {
  const c = Math.cos(TILT);
  const s = Math.sin(TILT);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
};

export default {
  id: 'sunflower',
  name: 'Sunflower',
  subtitle: 'a spiral of seeds, a ring of rays',
  quote: 'Every seed sits at the same angle to the one before it. Nobody planted it that way.',
  duration: 22,
  seed: 0x51f10,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  subject: { halfHeight: 1.02, halfWidth: 0.9, centerY: 0.74 },
  mood: { background: '#0a0704', bloomStrength: 0.5, bloomRadius: 0.55, bloomThreshold: 0.56 },
  field: { light: [0.35, 0.8, 0.5], rim: 0.16, keyLow: 0.4, wind: 0.007, sway: 0.004 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: HEAD, cardScale: quality.cardScale });
    const q = quality.ratio;

    /* stem and two leaves */
    s.rope({
      curve: (t) => ({
        p: [Math.sin(t * 1.9) * 0.055, t * (HEAD[1] - 0.05), Math.cos(t * 1.3) * 0.04],
        tangent: [0.05, 1, 0],
      }),
      steps: Math.round(54 * q),
      size: 0.062,
      sides: 3,
      color: (t) => mix('#3c5f26', '#789c3c', 0.3 + t * 0.5),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    [
      { at: [0.02, 0.34, 0], dir: [0.55, 0.72, 0.2], len: 0.62, w: 0.15, bend: 0.5, tint: '#4f7a2c' },
      { at: [-0.02, 0.52, 0], dir: [-0.62, 0.6, -0.15], len: 0.54, w: 0.13, bend: 0.55, tint: '#436a26' },
    ].forEach((leaf, i) => {
      s.blade({
        at: leaf.at,
        dir: norm(leaf.dir),
        length: leaf.len,
        width: leaf.w,
        bend: leaf.bend,
        cols: Math.round(5 * q),
        rows: Math.round(16 * q),
        color: (u, v) => mix(leaf.tint, '#9ec25a', v * 0.7 + u * 0.1),
        start: 0.24 + i * 0.05,
        span: 0.24,
        m: 1,
      });
    });

    /* the dark back of the head, so the gaps between seeds read as shadow */
    s.sheet({
      size: 0.032,
      surface: (u, v) => {
        const a = u * TAU;
        const r = 0.31 * Math.sqrt(v);
        return { p: add(HEAD, head([Math.cos(a) * r, Math.sin(a) * r, -0.01])), n: head([0, 0, 1]) };
      },
      color: () => mix('#20120a', '#54300f', 0.5),
      start: 0.34,
      span: 0.2,
    });

    /* the seed spiral */
    s.dots({
      count: Math.round(760 * q),
      mark: 'grain',
      size: 0.026,
      at: (t, i) => {
        const r = 0.30 * Math.sqrt(t + 0.004);
        const a = i * 2.399963229728653;
        const dome = 0.045 * (1 - Math.pow(r / 0.3, 2));
        return {
          p: add(HEAD, head([Math.cos(a) * r, Math.sin(a) * r, dome + 0.01])),
          n: head([0, 0, 1]),
        };
      },
      color: (t) => ramp(['#7a4415', '#c07a24', '#f0b03c', '#ffe08a'], Math.pow(t, 0.55)),
      start: 0.38,
      span: 0.3,
      shade: (t) => 0.75 + 0.35 * t,
    });

    /* rays: two rings, the outer one longer and darker */
    const rings = [
      { count: 21, inner: 0.28, outer: 0.98, width: 0.15, phase: 0, from: 0.42, colors: ['#b04d12', '#ffab24', '#ffe089'] },
      { count: 23, inner: 0.30, outer: 0.78, width: 0.12, phase: 0.14, from: 0.5, colors: ['#c8641a', '#ffc247', '#fff0b4'] },
    ];

    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const ang = (i / ring.count) * TAU + ring.phase;
        const c = Math.cos(ang);
        const sn = Math.sin(ang);
        const tiltOut = 0.1 + ri * 0.06;

        s.sheet({
          size: 0.028,
          u: [0, 1],
          v: [0, 1],
          surface: (u, v) => {
            const r = ring.inner + v * (ring.outer - ring.inner);
            const wid = ring.width * (0.35 + 0.65 * Math.sin(Math.PI * Math.pow(v, 0.5))) * (1 - 0.45 * Math.pow(v, 3)) + 0.01;
            const across = (u * 2 - 1) * wid;
            const lift = -0.05 * v * v * (1 + tiltOut) + 0.02 * Math.sin(Math.PI * v);
            return { p: add(HEAD, head([across * c - r * sn, across * sn + r * c, lift])) };
          },
          color: (u, v) => ramp(ring.colors, 0.15 + v * 0.7 + u * 0.1),
          start: ring.from + (i / ring.count) * 0.16,
          span: 0.24,
        });
      }
    });

    return b.pack();
  },
};
