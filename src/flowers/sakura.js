import { defineFlower } from '../core/flower.js';
import { TAU, add, norm, basisFor, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Cherry blossom.
 *
 * Four blossoms on a dark limb, all of them lying close to the same plane and
 * facing the viewer, because a cherry blossom only reads as itself when you can
 * see five separate petals with air between them. The petals are narrow and
 * round-tipped with a notch cut into the end, the stamens are a small brush in
 * the middle, and a few petals have already come off.
 */

const PH = sample(18);

/* x, y, how far the blossom leans out of the picture plane, its size */
const BLOSSOMS = [
  { at: [-0.46, 0.54, 0.14], lean: [-0.3, 0.18, 1], size: 1.5, spin: 0.35 },
  { at: [0.02, 1.14, -0.06], lean: [0.05, -0.12, 1], size: 1.7, spin: 1.5 },
  { at: [0.48, 0.5, 0.1], lean: [0.3, 0.1, 1], size: 1.42, spin: 2.6 },
];

export default defineFlower({
  id: 'sakura',
  name: 'Cherry Blossom',
  subtitle: 'five notches, petals on the wind',
  quote: 'The tree does not hold on to any of it.',
  duration: 21,
  seed: 0x5a4c17,

  phrases: PH,
  origin: [0, 0.85, 0],

  mood: { background: '#0b0509', bloomStrength: 0.7, bloomRadius: 0.6, bloomThreshold: 0.5 },
  field: { light: [0.35, 0.7, 0.62], rim: 0.28, keyLow: 0.55, wind: 0.012, sway: 0.006 },

  sculpt(s, { quality, rng }) {
    const q = quality.ratio;

    /* the limb, and the twigs the blossoms hang off */
    s.rope({
      curve: (t) => ({
        p: [-0.52 + t * 1.04, 0.1 + Math.sin(t * 2.6) * 0.16 + t * 0.4, Math.sin(t * 3.2) * 0.06],
        tangent: [1, 0.6, 0.1],
      }),
      steps: Math.round(64 * q),
      size: 0.05,
      sides: 3,
      taper: (t) => 1 - t * 0.5,
      color: (t) => mix('#5c3a24', '#8a5a38', 0.4 + t * 0.4),
      start: 0.16,
      span: 0.22,
      m: 1,
    });

    [
      [-0.46, 0.48, 0.14],
      [0.02, 1.1, -0.06],
      [0.48, 0.44, 0.1],
    ].forEach(([x, y, z], k) => {
      s.rope({
        curve: (t) => ({ p: [x + t * 0.05, y + t * 0.1, z + t * 0.02], tangent: [0.4, 1, 0] }),
        steps: Math.round(8 * q) + 2,
        size: 0.018,
        sides: 2,
        color: () => mix('#6b452c', '#9a6a44', 0.5),
        start: 0.2 + k * 0.02,
        span: 0.14,
        m: 1,
      });
    });

    /* the blossoms */
    BLOSSOMS.forEach((blossom, bi) => {
      const face = basisFor(blossom.lean, [0, 1, 0]);
      const at = blossom.at;
      const scale = blossom.size;
      const start = 0.4 + bi * 0.055;

      for (let p = 0; p < 5; p++) {
        const ang = (p / 5) * TAU + blossom.spin;
        const c = Math.cos(ang);
        const sn = Math.sin(ang);

        s.sheet({
          size: 0.03,
          cols: 11,
          rows: 30,
          u: [0, 1],
          v: [0.04, 1],
          surface: (u, v) => {
            // five separate petals: each one is a narrow leaf with a notch at
            // the end, and the fan leaves a wedge of air between neighbours
            const notch = 1 - 0.36 * Math.exp(-Math.pow((u - 0.5) / 0.2, 2)) * Math.pow(v, 2.5);
            const r = (0.03 + v * 0.3 * notch) * scale;
            const wid = 0.1 * scale * Math.sin(Math.PI * Math.pow(v, 0.34));
            const across = (u * 2 - 1) * wid;
            const lift = 0.012 * v * v * scale;
            return { p: add(at, face([across * c - r * sn, across * sn + r * c, lift])) };
          },
          color: (u, v) => mix(ramp(['#ff6fa4', '#ff9cc0', '#ffe4ef'], v * 0.9 + u * 0.1), '#fff7fa', 0.04),
          start: start + p * 0.014,
          span: 0.2,
          shade: (u, v) => 1.0 + 0.15 * v,
        });
      }

      /* the brush of stamens in the middle */
      s.dots({
        count: Math.round(16 * q),
        mark: 'grain',
        size: 0.014 * scale,
        at: (t) => {
          const a = t * TAU * 2.4;
          const r = 0.05 * Math.sqrt(t) * scale;
          return { p: add(at, face([Math.cos(a) * r, Math.sin(a) * r, 0.016])), n: face([0, 0, 1]) };
        },
        color: () => mix('#ff9ec2', '#fff0d8', 0.55),
        start: start + 0.09,
        span: 0.16,
      });
    });

    /* petals that have already let go */
    s.dots({
      count: Math.round(34 * q),
      mark: 'dot',
      size: 0.034,
      at: (t) => {
        const a = t * 11.7;
        return {
          p: [
            Math.sin(a) * 0.95 - 0.05,
            0.9 - t * 1.7 + Math.sin(a * 2.3) * 0.07,
            Math.cos(a * 0.7) * 0.4 + 0.12,
          ],
        };
      },
      color: () => mix('#ffc2d8', '#fff0f6', 0.35),
      start: (t) => 0.45 + t * 0.45,
      span: 0.3,
      shade: 0.8,
    });
  },
});
