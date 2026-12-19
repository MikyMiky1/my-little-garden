import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Cactus flower.
 *
 * The plant is half of it: a ribbed barrel of green spines, and then the flower
 * sitting on top of that, a crown of narrow petals opening straight upward. A
 * flower on its own would be a daisy, so the body stays.
 */

const PH = sample(12);
const BODY = 0.44;

export default {
  id: 'cactusflower',
  name: 'Cactus Flower',
  subtitle: 'spines first, then a crown',
  quote: 'It spent all year being a cactus, and then it did this.',
  duration: 22,
  seed: 0x6d0af,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#060806', bloomStrength: 0.62, bloomRadius: 0.58, bloomThreshold: 0.5 },
  field: { light: [0.45, 0.8, 0.45], rim: 0.24, keyLow: 0.4, wind: 0.005, sway: 0.003 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, BODY, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the barrel: ribs running up a fat body */
    const ribs = 9;
    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * TAU;

      s.sheet({
        size: 0.024,
        u: [0, 1],
        v: [0, 1],
        surface: (u, v) => {
          const aa = a + (u - 0.5) * 0.42;
          const radius = 0.3 * Math.sin(Math.PI * (0.16 + v * 0.68)) + 0.02;
          return {
            p: [Math.cos(aa) * radius, 0.02 + v * BODY * 1.05, Math.sin(aa) * radius],
          };
        },
        color: (u, v) => ramp(['#1f3d24', '#4f7a3a', '#8fb35c'], v * 0.9),
        start: 0.2,
        span: 0.24,
        m: 1,
        shade: (u, v) => 0.55 + 0.45 * v,
      });

      /* spines along the ridge */
      for (let k = 0; k < 14; k++) {
        const v = (k + 0.5) / 14;
        const radius = 0.3 * Math.sin(Math.PI * (0.16 + v * 0.68)) + 0.03;
        s.dots({
          count: 1,
          mark: 'streak',
          size: 0.028,
          at: () => ({
            p: [Math.cos(a) * radius, 0.02 + v * BODY * 1.05, Math.sin(a) * radius],
            n: [Math.cos(a), 0.2, Math.sin(a)],
            roll: 1.57,
          }),
          color: () => mix('#9fb47a', '#d8e6b0', 0.5),
          start: 0.26 + v * 0.1,
          span: 0.18,
          shade: 0.45,
        });
      }
    }

    /* the flower on top */
    const crown = BODY * 1.08;

    for (let ring = 0; ring < 3; ring++) {
      const count = 13 - ring * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + ring * 0.4;

        s.sheet({
          size: 0.016,
          u: [0, 1],
          v: [0.03, 1],
          surface: (u, v) => {
            const wid = 0.055 * Math.sin(Math.PI * Math.pow(v, 0.5)) + 0.004;
            const across = (u * 2 - 1) * wid;
            const spread = 0.5 + ring * 0.25;
            const r = v * (0.16 + ring * 0.04) * spread;
            const up = v * (0.3 - ring * 0.06);
            return {
              p: [
                Math.cos(a) * r - Math.sin(a) * across,
                crown + up - 0.06 * v * v,
                Math.sin(a) * r + Math.cos(a) * across,
              ],
            };
          },
          color: (u, v) => ramp(['#b02a5e', '#ff5f8f', '#ffc0d4', '#fff2f6'], 0.15 + v * 0.8),
          start: 0.4 + ring * 0.05 + (i / count) * 0.05,
          span: 0.22,
          shade: (u, v) => 0.68 + 0.32 * v,
        });
      }
    }

    /* the yellow eye */
    s.dots({
      count: Math.round(90 * q),
      mark: 'grain',
      size: 0.016,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.075 * Math.sqrt(t);
        return { p: [Math.cos(a) * r, crown + 0.05, Math.sin(a) * r], n: [0, 1, 0] };
      },
      color: (t) => ramp(['#ffd45e', '#fff0a8'], t),
      start: 0.5,
      span: 0.2,
    });

    return b.pack();
  },
};
