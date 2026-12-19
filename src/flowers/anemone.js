import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Anemone.
 *
 * A hundred thin arms coming out of a low dome, each one bent the same way, all
 * of them moving. It is the only flower here that reads as alive in water, and
 * the movement is the point: the arms are threads so the wind in the shader has
 * something to bend.
 */

const PH = sample(14);
const AT = 0.44;

export default {
  id: 'anemone',
  name: 'Anemone',
  subtitle: 'a hundred arms in the current',
  quote: 'Every arm is doing the same thing at a slightly different time.',
  duration: 23,
  seed: 0x2a9f0,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#03080a', bloomStrength: 0.72, bloomRadius: 0.66, bloomThreshold: 0.46 },
  field: { light: [0.25, 0.75, 0.55], rim: 0.34, keyLow: 0.44, wind: 0.02, sway: 0.01 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the foot and the column it sits on */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.1) * 0.03, t * AT, Math.cos(t * 1.5) * 0.03], tangent: [0.03, 1, 0] }),
      steps: Math.round(36 * q),
      size: 0.05,
      sides: 3,
      taper: (t) => 1.2 - t * 0.5,
      color: (t) => mix('#2f4a3a', '#6b8f6f', t * 0.5),
      start: 0.18,
      span: 0.2,
      m: 1,
    });

    /* the disc the arms come out of */
    s.sheet({
      size: 0.026,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const a = u * TAU;
        const r = 0.16 * Math.sqrt(v);
        return {
          p: [Math.cos(a) * r, AT + 0.02 + 0.05 * (1 - v), Math.sin(a) * r],
          n: [0, 1, 0],
        };
      },
      color: (u, v) => mix('#4a3a52', '#8f5f7a', 0.4 + 0.3 * v),
      start: 0.36,
      span: 0.2,
      shade: 0.8,
    });

    /* the arms */
    const arms = Math.round(120 * q) + 60;
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * TAU + rand(rng, -0.02, 0.02);
      const ring = 0.35 + rand(rng, 0, 0.65);
      const r0 = 0.03 + ring * 0.13;
      const length = 0.5 + ring * 0.5;
      const curl = rand(rng, 0.2, 0.55);

      s.rope({
        curve: (t) => {
          const spread = Math.sin(t * Math.PI * 0.55) * 0.9;
          const r = r0 + t * length * spread;
          const lift = t * length * (0.9 - curl * t);
          return {
            p: [
              Math.cos(a) * r,
              AT + 0.04 + lift,
              Math.sin(a) * r,
            ],
            tangent: [Math.cos(a), 1, Math.sin(a)],
          };
        },
        steps: Math.round(9 * q) + 3,
        size: 0.014,
        sides: 1,
        color: (t) =>
          ramp(['#1f6b5c', '#3fbf9e', '#b8ffe8', '#fff6d8'], Math.pow(t, 0.8)),
        start: 0.4 + (i / arms) * 0.2,
        span: 0.22,
        shade: (t) => 0.7 + 0.4 * t,
      });
    }

    /* a few bubbles of light drifting up */
    s.dots({
      count: Math.round(26 * q),
      mark: 'glow',
      size: 0.03,
      at: (t) => ({
        p: [Math.sin(t * 13) * 0.6, 0.2 + t * 1.2, Math.cos(t * 9) * 0.3],
      }),
      color: () => mix('#7fe7d4', '#e8fffa', 0.5),
      start: (t) => 0.4 + t * 0.5,
      span: 0.3,
      shade: 0.6,
    });

    return b.pack();
  },
};
