import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Poppy.
 *
 * Four petals, and they are not flat: each one is crumpled, so the surface is
 * pushed in and out as it goes and the light breaks up across it. The middle is
 * a black disc with a ring of stamens standing up out of it.
 */

const PH = sample(16);
const AT = 0.92;

export default {
  id: 'poppy',
  name: 'Poppy',
  subtitle: 'four petals and a dark heart',
  quote: 'Four petals, and every one of them is creased.',
  duration: 20,
  seed: 0x2f0c4,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#0a0405', bloomStrength: 0.6, bloomRadius: 0.58, bloomThreshold: 0.52 },
  field: { light: [0.45, 0.62, 0.6], rim: 0.3, keyLow: 0.34, wind: 0.014, sway: 0.007 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* hairy stem */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.7) * 0.06, t * AT, Math.cos(t * 1.3) * 0.04], tangent: [0.06, 1, 0] }),
      steps: Math.round(58 * q),
      size: 0.03,
      sides: 3,
      color: (t) => mix('#3f5a2c', '#7f9a58', t * 0.6),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    /* a leaf and a bud on the same stem */
    s.blade({
      at: [0.02, 0.22, 0],
      dir: norm([0.6, 0.7, 0.15]),
      length: 0.44,
      width: 0.1,
      bend: 0.5,
      cup: 0.3,
      size: 0.024,
      color: (u, v) => mix('#3d5a2c', '#8aa45c', v * 0.6),
      start: 0.24,
      span: 0.2,
      m: 1,
    });

    /* the bud: a small green pod with red showing at the seam */
    s.dots({
      count: Math.round(70 * q),
      mark: 'dot',
      size: 0.04,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.07 * Math.sqrt(t);
        return { p: [0.16 + Math.cos(a) * r, 0.52 + Math.sin(a) * r * 1.6, Math.cos(a * 3) * r] };
      },
      color: (t) => mix('#4d6b36', '#c9352b', Math.pow(t, 2)),
      start: 0.3,
      span: 0.18,
      shade: 0.85,
    });

    /* four crumpled petals */
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * TAU + 0.35;

      s.sheet({
        size: 0.02,
        u: [0, 1],
        v: [0.03, 1],
        surface: (u, v) => {
          const a = ang + (u - 0.5) * 1.15;
          const r = 0.02 + v * 0.42;
          const wid = 0.24 * Math.sin(Math.PI * Math.pow(v, 0.45)) + 0.02;
          const across = (u * 2 - 1) * wid;
          // the creases: a slow wave across the petal and a faster one along it
          const crumple =
            0.025 * Math.sin(u * Math.PI * 2.1 + i) * v +
            0.012 * Math.sin(v * 6 + u * 4 + i * 2);
          return {
            p: [
              (across * Math.cos(a) - r * Math.sin(a)) * (1 + 0.05 * v),
              AT - 0.06 + 0.16 * v + crumple - 0.2 * v * v,
              across * Math.sin(a) + r * Math.cos(a),
            ],
          };
        },
        color: (u, v) =>
          ramp(['#4d0407', '#c1121f', '#ff4d3d', '#ffb199'], Math.pow(v, 0.7) * 0.85 + 0.1 * u),
        start: 0.4 + i * 0.03,
        span: 0.24,
        shade: (u, v) => 0.5 + 0.5 * v,
      });
    }

    /* the dark heart */
    s.sheet({
      size: 0.016,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const a = u * TAU;
        const r = 0.1 * Math.sqrt(v);
        return { p: [Math.cos(a) * r, AT - 0.02 + 0.03 * (1 - v), Math.sin(a) * r], n: [0, 1, 0] };
      },
      color: () => mix('#0b0507', '#2a1013', 0.4),
      start: 0.44,
      span: 0.2,
      shade: 0.9,
    });

    /* stamens standing round the heart */
    s.dots({
      count: Math.round(90 * q),
      mark: 'grain',
      size: 0.014,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.075 + rand(rng, 0, 0.03);
        return {
          p: [Math.cos(a) * r, AT + 0.02 + 0.05 * t, Math.sin(a) * r],
          n: [0, 1, 0],
        };
      },
      color: () => mix('#2b1a12', '#6b4a2a', 0.6),
      start: 0.5,
      span: 0.18,
    });

    return b.pack();
  },
};
