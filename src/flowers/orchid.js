import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Orchid.
 *
 * The only flower here that is not round: it has a left and a right. Two wide
 * wings out to the sides, one sepal up like a hood, two down, and the lip
 * hanging under them with the speckles on it. That asymmetry is the whole
 * silhouette, so everything is placed by hand instead of in a whorl.
 */

const PH = sample(16);
const AT = [0, 0.88, 0.02];

export default {
  id: 'orchid',
  name: 'Orchid',
  subtitle: 'one lip, two wings',
  quote: 'Half of it is a mirror. The other half is the part that says come in.',
  duration: 21,
  seed: 0x0c41d,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#0a040b', bloomStrength: 0.72, bloomRadius: 0.62, bloomThreshold: 0.48 },
  field: { light: [0.35, 0.6, 0.7], rim: 0.3, keyLow: 0.4, wind: 0.008, sway: 0.004 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: AT, cardScale: quality.cardScale });
    const q = quality.ratio;

    /* stem, with one bud still closed on it */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.4) * 0.05, t * (AT[1] - 0.02), Math.cos(t * 1.1) * 0.03], tangent: [0.05, 1, 0] }),
      steps: Math.round(46 * q),
      size: 0.038,
      sides: 3,
      color: (t) => mix('#3d5a2c', '#7c9a4c', t * 0.6),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    s.dots({
      count: Math.round(60 * q),
      mark: 'dot',
      size: 0.045,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.045 * Math.sqrt(t);
        return { p: [0.02 + Math.cos(a) * r, 0.62 + Math.sin(a) * r * 1.4, Math.cos(a * 2) * r] };
      },
      color: () => mix('#c8477f', '#8a2b57', 0.5),
      start: 0.34,
      span: 0.18,
      shade: 0.8,
    });

    /* two leaves, flat and wide at the base */
    [
      { dir: [0.8, 0.5, 0.15], len: 0.42, w: 0.14, tint: '#4a6b33' },
      { dir: [-0.75, 0.55, -0.2], len: 0.36, w: 0.12, tint: '#3d5a2a' },
    ].forEach((leaf, i) => {
      s.blade({
        at: [0, 0.08, 0],
        dir: norm(leaf.dir),
        length: leaf.len,
        width: leaf.w,
        bend: 0.42,
        cup: 0.2,
        size: 0.026,
        color: (u, v) => mix(leaf.tint, '#93b463', v * 0.6),
        start: 0.24 + i * 0.03,
        span: 0.2,
        m: 1,
      });
    });

    /* the wings: two wide petals, out to the sides and slightly forward */
    [-1, 1].forEach((side, k) => {
      s.sheet({
        size: 0.016,
        u: [0, 1],
        v: [0.02, 1],
        surface: (u, v) => {
          const a = side > 0 ? 0 : Math.PI;
          const spread = 0.42;
          const ang = a + (u - 0.5) * spread * side;
          const r = 0.02 + v * 0.34;
          const wid = 0.13 * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.008;
          const across = (u * 2 - 1) * wid;
          return {
            p: [
              AT[0] + (across * Math.cos(ang) - r * Math.sin(ang)),
              AT[1] + 0.06 * v + 0.02 * Math.sin(u * Math.PI),
              AT[2] + (across * Math.sin(ang) + r * Math.cos(ang)) * 0.6 + 0.05 * v,
            ],
          };
        },
        color: (u, v) => ramp(['#ff8fd0', '#ff4fae', '#ffe6f4'], 0.2 + v * 0.75),
        start: 0.42 + k * 0.03,
        span: 0.22,
        shade: (u, v) => 0.7 + 0.3 * v,
      });
    });

    /* the hood: one sepal standing up */
    s.sheet({
      size: 0.016,
      u: [0, 1],
      v: [0.02, 1],
      surface: (u, v) => {
        const ang = Math.PI / 2 + (u - 0.5) * 0.5;
        const r = 0.02 + v * 0.26;
        const wid = 0.085 * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.006;
        const across = (u * 2 - 1) * wid;
        return {
          p: [
            AT[0] + (across * Math.cos(ang) - r * Math.sin(ang)) * 0.85,
            AT[1] + 0.05 + (across * Math.sin(ang) + r * Math.cos(ang)),
            AT[2] + 0.03 + 0.12 * v * v,
          ],
        };
      },
      color: (u, v) => ramp(['#ff9ad4', '#ff5bb4', '#fff2fa'], v * 0.9),
      start: 0.44,
      span: 0.22,
    });

    /* two sepals hanging down and out */
    [-1, 1].forEach((side, k) => {
      s.sheet({
        size: 0.016,
        u: [0, 1],
        v: [0.02, 1],
        surface: (u, v) => {
          const ang = -Math.PI / 2 + side * 0.62 + (u - 0.5) * 0.3;
          const r = 0.02 + v * 0.24;
          const wid = 0.06 * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.005;
          const across = (u * 2 - 1) * wid;
          return {
            p: [
              AT[0] + (across * Math.cos(ang) - r * Math.sin(ang)) * 0.9,
              AT[1] + 0.02 + (across * Math.sin(ang) + r * Math.cos(ang)),
              AT[2] + 0.02 + 0.06 * v,
            ],
          };
        },
        color: (u, v) => ramp(['#ff7cc4', '#ffa8db', '#fff4fb'], v * 0.85),
        start: 0.46 + k * 0.02,
        span: 0.2,
      });
    });

    /* the lip: wide, ruffled, and the only part that is cream */
    s.sheet({
      size: 0.015,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const wid = 0.15 * Math.sin(Math.PI * Math.pow(v, 0.7)) + 0.01;
        const across = (u * 2 - 1) * wid;
        const ruffle = 0.018 * Math.sin(u * 18) * v;
        return {
          p: [
            AT[0] + across,
            AT[1] - 0.06 - v * 0.2 + ruffle,
            AT[2] + 0.08 + 0.09 * v - 0.05 * Math.pow(u * 2 - 1, 2),
          ],
        };
      },
      color: (u, v) => ramp(['#fff2df', '#ffd9a8', '#ff9ecb'], v * 0.8 + u * 0.1),
      start: 0.48,
      span: 0.22,
    });

    /* speckles on the lip */
    s.dots({
      count: Math.round(60 * q),
      mark: 'grain',
      size: 0.011,
      at: (t, i) => {
        const v = 0.15 + rand(rng, 0, 0.75);
        const wid = 0.13 * Math.sin(Math.PI * Math.pow(v, 0.7));
        const u = rand(rng, -1, 1);
        return {
          p: [AT[0] + u * wid, AT[1] - 0.06 - v * 0.2, AT[2] + 0.09 + 0.09 * v],
          n: [0, 0, 1],
        };
      },
      color: () => mix('#a3246c', '#d1408f', 0.5),
      start: 0.56,
      span: 0.18,
    });

    return b.pack();
  },
};
