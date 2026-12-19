import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Iris.
 *
 * The shape is a symmetry, not a rosette: three falls hang down and out, three
 * standards stand up and fold inward, and each fall carries a line of pale
 * beard down its middle. Two sword leaves behind it, and a stem that kinks once.
 */

const PH = sample(20);
const CENTRE = 0.72;

export default {
  id: 'iris',
  name: 'Iris',
  subtitle: 'three falls, three standards',
  quote: 'Three petals hold it up and three let it fall. The flower is the argument between them.',
  duration: 21,
  seed: 0x12501,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  subject: { halfHeight: 0.95, halfWidth: 0.78, centerY: 0.7 },
  mood: { background: '#06050c', bloomStrength: 0.68, bloomRadius: 0.6, bloomThreshold: 0.5 },
  field: { light: [0.35, 0.7, 0.62], rim: 0.28, keyLow: 0.38, wind: 0.009, sway: 0.005 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, CENTRE, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* stem with one kink */
    s.rope({
      curve: (t) => ({
        p: [Math.sin(t * 1.5) * 0.05, t * (CENTRE + 0.06), Math.cos(t * 2.2) * 0.04],
        tangent: [0.05, 1, 0.02],
      }),
      steps: Math.round(54 * q),
      size: 0.045,
      sides: 3,
      color: (t) => mix('#2d4a24', '#63893f', t * 0.7),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    /* sword leaves */
    [
      { dir: [0.32, 0.94, 0.1], len: 0.86, w: 0.075, bend: 0.3 },
      { dir: [-0.36, 0.93, -0.14], len: 0.74, w: 0.065, bend: 0.36 },
      { dir: [0.06, 0.99, -0.2], len: 0.6, w: 0.05, bend: 0.24 },
    ].forEach((leaf, i) => {
      s.blade({
        at: [0, 0.02, 0],
        dir: norm(leaf.dir),
        length: leaf.len,
        width: leaf.w,
        bend: leaf.bend,
        cup: 0.9,
        cols: Math.round(3 * q),
        rows: Math.round(18 * q),
        color: (u, v) => mix('#31562a', '#8aa85a', v * 0.55 + u * 0.1),
        start: 0.22 + i * 0.03,
        span: 0.2,
        m: 1,
      });
    });

    /* falls: down and out, wide, with a beard */
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * TAU + 0.4;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);

      s.sheet({
        size: 0.024,
        u: [0, 1],
        v: [0, 1],
        surface: (u, v) => {
          const r = 0.04 + v * 0.46;
          const drop = -0.62 * v * v;
          const wid = 0.24 * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.01;
          const across = (u * 2 - 1) * wid;
          const ripple = 0.03 * Math.sin(v * 7 + u * 4);
          return {
            p: [
              (across * c - r * sn) * (1 + 0.1 * v),
              CENTRE + drop + ripple,
              across * sn + r * c,
            ],
          };
        },
        color: (u, v) => ramp(['#3a2a86', '#6f5cff', '#b9a8ff', '#f0e6ff'], v * 0.9 + u * 0.1),
        start: 0.42 + i * 0.03,
        span: 0.24,
        shade: (u, v) => 0.62 + 0.38 * v,
      });

      /* the beard: a line of pale dots down the fall */
      s.dots({
        count: Math.round(18 * q),
        mark: 'grain',
        size: 0.018,
        at: (t) => {
          const v = 0.12 + t * 0.5;
          const r = 0.04 + v * 0.46;
          const drop = -0.62 * v * v;
          return {
            p: [(Math.sin(t * 9) * 0.02) * c - r * sn, CENTRE + drop + 0.02, (Math.sin(t * 9) * 0.02) * sn + r * c],
            n: [c, 0.4, sn],
          };
        },
        color: () => mix('#ffd479', '#fff3c4', 0.5),
        start: 0.56 + i * 0.03,
        span: 0.2,
      });
    }

    /* standards: up and folded in */
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * TAU + 0.4 + TAU / 6;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);

      s.sheet({
        size: 0.022,
        u: [0, 1],
        v: [0, 1],
        surface: (u, v) => {
          const r = 0.03 + v * 0.26;
          const rise = 0.52 * Math.pow(v, 0.85);
          const wid = 0.17 * Math.sin(Math.PI * Math.pow(v, 0.55)) + 0.008;
          const across = (u * 2 - 1) * wid;
          const fold = -0.1 * Math.pow((u * 2 - 1), 2) * v;
          return {
            p: [
              (across * c - r * sn) * 0.85,
              CENTRE + rise + fold,
              across * sn + r * c - 0.02 * v,
            ],
          };
        },
        color: (u, v) => ramp(['#4b39a8', '#8f7dff', '#e8e0ff'], v * 0.85 + 0.15 * u),
        start: 0.46 + i * 0.03,
        span: 0.22,
        shade: (u, v) => 0.75 + 0.25 * v,
      });
    }

    return b.pack();
  },
};
