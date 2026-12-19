import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, mul, norm, sub, basisFor, rand, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Cherry blossom.
 *
 * Not one flower but a branch of them: six small blossoms on a dark woody limb,
 * each five notched petals around a knot of stamens, and a few petals already
 * loose on the air. The petals are the point, so they are built thin and flat
 * with a real notch at the tip.
 */

const PH = sample(18);

const BLOSSOMS = [
  { at: [-0.42, 0.86, 0.06], n: [-0.35, 0.55, 0.75], size: 1.0, spin: 0.3 },
  { at: [-0.08, 1.12, -0.04], n: [0.1, 0.45, 0.88], size: 1.15, spin: 1.4 },
  { at: [0.3, 0.94, 0.1], n: [0.45, 0.5, 0.72], size: 0.92, spin: 2.2 },
  { at: [0.5, 1.2, -0.06], n: [0.55, 0.35, 0.75], size: 0.78, spin: 0.9 },
  { at: [-0.3, 0.62, 0.12], n: [-0.5, 0.2, 0.84], size: 0.72, spin: 2.9 },
  { at: [0.12, 1.34, 0.02], n: [0.05, 0.7, 0.7], size: 0.62, spin: 1.9 },
];

export default {
  id: 'sakura',
  name: 'Cherry Blossom',
  subtitle: 'five notches, petals on the wind',
  quote: 'The tree does not hold on to any of it.',
  duration: 21,
  seed: 0x5a4c17,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  subject: { halfHeight: 0.98, halfWidth: 0.86, centerY: 0.72 },
  mood: { background: '#0b0509', bloomStrength: 0.72, bloomRadius: 0.62, bloomThreshold: 0.5 },
  field: { light: [0.3, 0.7, 0.65], rim: 0.3, keyLow: 0.42, wind: 0.012, sway: 0.006 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, 0.9, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the limb: one curve, thick at the base and thinning out */
    s.rope({
      curve: (t) => ({
        p: [-0.62 + t * 1.24, 0.34 + Math.sin(t * 2.6) * 0.42 + t * 0.32, Math.sin(t * 3.4) * 0.06],
        tangent: [1, 0.7, 0.1],
      }),
      steps: Math.round(70 * q),
      size: 0.055,
      sides: 3,
      taper: (t) => 1 - t * 0.55,
      color: (t) => mix('#5c3a24', '#8a5a38', 0.4 + t * 0.4),
      start: 0.16,
      span: 0.22,
      m: 1,
    });

    /* twigs */
    [[-0.2, 0.72], [0.16, 1.06], [0.42, 1.02]].forEach(([x, y], k) => {
      s.rope({
        curve: (t) => ({ p: [x + t * 0.14 * (k - 1), y + t * 0.16, t * 0.05], tangent: [0.5, 1, 0] }),
        steps: Math.round(12 * q),
        size: 0.022,
        sides: 2,
        color: () => mix('#6b452c', '#9a6a44', 0.5),
        start: 0.2 + k * 0.02,
        span: 0.14,
        m: 1,
      });
    });

    /* blossoms */
    BLOSSOMS.forEach((blossom, bi) => {
      const face = basisFor(blossom.n, [0, 1, 0]);
      const at = blossom.at;
      const scale = blossom.size;
      const spin = blossom.spin;
      const start = 0.4 + bi * 0.05;

      for (let p = 0; p < 5; p++) {
        const ang = (p / 5) * TAU + spin;
        const c = Math.cos(ang);
        const sn = Math.sin(ang);

        s.sheet({
          size: 0.017,
          u: [0, 1],
          v: [0.06, 1],
          surface: (u, v) => {
            // a wide petal with a bite taken out of the tip
            const notch = 1 - 0.34 * Math.exp(-Math.pow((u - 0.5) / 0.16, 2)) * v * v;
            const r = (0.04 + v * 0.26 * notch) * scale;
            const wid = 0.13 * scale * Math.sin(Math.PI * Math.pow(v, 0.62));
            const across = (u * 2 - 1) * wid;
            const lift = 0.05 * v * v * scale;
            return { p: add(at, face([across * c - r * sn, across * sn + r * c, lift])) };
          },
          color: (u, v) => mix(ramp(['#ffd3e2', '#ff9ec2', '#ffe7f1'], v * 0.9 + u * 0.1), '#fff4f8', 0.12),
          start: start + p * 0.012,
          span: 0.2,
        });
      }

      /* the knot of stamens in the middle */
      s.dots({
        count: Math.round(26 * q),
        mark: 'grain',
        size: 0.016 * scale,
        at: (t) => {
          const a = t * TAU * 3.3;
          const r = 0.028 * Math.sqrt(t) * scale;
          return { p: add(at, face([Math.cos(a) * r, Math.sin(a) * r, 0.012])), n: face([0, 0, 1]) };
        },
        color: () => mix('#ff8fb8', '#fff0d8', 0.5),
        start: start + 0.08,
        span: 0.16,
      });
    });

    /* petals that have already let go, drifting down the frame */
    s.dots({
      count: Math.round(46 * q),
      mark: 'dot',
      size: 0.03,
      at: (t) => {
        const a = t * 11.7;
        return {
          p: [
            Math.sin(a) * 0.9 - 0.1,
            0.95 - t * 1.75 + Math.sin(a * 2.3) * 0.08,
            Math.cos(a * 0.7) * 0.42 + 0.1,
          ],
        };
      },
      color: () => mix('#ffc2d8', '#fff0f6', 0.35),
      start: (t) => 0.45 + t * 0.45,
      span: 0.3,
      shade: 0.8,
    });

    return b.pack();
  },
};
