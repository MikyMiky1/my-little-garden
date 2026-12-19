import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Passionflower.
 *
 * Ten petals in two rings, and then the corona: a hundred filaments standing
 * out of the middle in bands of colour. The corona is the flower. Without it
 * this would be a flat white daisy, so it gets the most cards.
 */

const PH = sample(16);
const AT = 0.9;

export default {
  id: 'passionflower',
  name: 'Passionflower',
  subtitle: 'a crown of filaments',
  quote: 'The middle of it is a clock with a hundred hands and no numbers.',
  duration: 22,
  seed: 0x8e21c,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#05050c', bloomStrength: 0.7, bloomRadius: 0.6, bloomThreshold: 0.48 },
  field: { light: [0.35, 0.65, 0.65], rim: 0.3, keyLow: 0.4, wind: 0.008, sway: 0.004 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the vine it climbs on */
    s.rope({
      curve: (t) => ({ p: [-0.5 + t * 0.5 + Math.sin(t * 3) * 0.06, t * AT, Math.cos(t * 2) * 0.05], tangent: [0.5, 1, 0] }),
      steps: Math.round(44 * q),
      size: 0.032,
      sides: 2,
      color: (t) => mix('#2f4a2c', '#68894c', t * 0.6),
      start: 0.18,
      span: 0.2,
      m: 1,
    });

    /* ten petals in two rings */
    [0, 1].forEach((ring) => {
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * TAU + ring * 0.63;

        s.sheet({
          size: 0.018,
          u: [0, 1],
          v: [0.02, 1],
          surface: (u, v) => {
            const a = ang + (u - 0.5) * 1.05;
            const r = 0.03 + v * (ring ? 0.34 : 0.42);
            const wid = 0.12 * Math.sin(Math.PI * Math.pow(v, 0.45)) + 0.008;
            const across = (u * 2 - 1) * wid;
            return {
              p: [
                Math.cos(a) * r - Math.sin(a) * across,
                AT - 0.02 + 0.06 * v * (ring ? 1.2 : 0.8),
                Math.sin(a) * r + Math.cos(a) * across,
              ],
            };
          },
          color: (u, v) => ramp(['#dfe4ff', '#ffffff', '#c9d2ff', '#eef1ff'], v * 0.8 + u * 0.1),
          start: 0.4 + ring * 0.05 + i * 0.02,
          span: 0.22,
          shade: (u, v) => 0.75 + 0.3 * v,
        });
      }
    });

    /* the corona: two bands of filaments standing up out of the middle */
    const filaments = Math.round(96 * q) + 40;
    for (let i = 0; i < filaments; i++) {
      const a = (i / filaments) * TAU;
      const band = i % 3 === 0 ? 1 : 0;
      const r0 = 0.1 + band * 0.03;
      const length = 0.22 + band * 0.05;

      s.rope({
        curve: (t) => ({
          p: [
            Math.cos(a) * (r0 + t * 0.04),
            AT + 0.01 + Math.sin(t * Math.PI * 0.5) * length,
            Math.sin(a) * (r0 + t * 0.04),
          ],
          tangent: [0, 1, 0],
        }),
        steps: 3,
        size: 0.014,
        sides: 1,
        color: (t) =>
          band
            ? mix('#5b2f9e', '#a97fff', t)
            : mix('#ffffff', '#c9b6ff', t),
        start: 0.46 + (i / filaments) * 0.14,
        span: 0.2,
      });
    }

    /* five anthers and three styles above the corona */
    s.dots({
      count: 5,
      mark: 'dot',
      size: 0.035,
      at: (t, i) => {
        const a = (i / 5) * TAU + 0.3;
        return { p: [Math.cos(a) * 0.06, AT + 0.34, Math.sin(a) * 0.06] };
      },
      color: () => mix('#ffd45e', '#fff2b8', 0.4),
      start: 0.58,
      span: 0.18,
    });

    s.rope({
      curve: (t) => ({ p: [0, AT + 0.02 + t * 0.4, 0], tangent: [0, 1, 0] }),
      steps: 16,
      size: 0.014,
      sides: 2,
      color: () => mix('#cfd2e0', '#ffffff', 0.4),
      start: 0.54,
      span: 0.2,
    });

    /* a leaf behind it */
    s.blade({
      at: [-0.1, 0.12, -0.1],
      dir: norm([-0.5, 0.8, -0.2]),
      length: 0.36,
      width: 0.12,
      bend: 0.4,
      cup: 0.3,
      size: 0.026,
      color: (u, v) => mix('#2f4a2c', '#6f8f4c', v * 0.6),
      start: 0.22,
      span: 0.2,
      m: 1,
    });

    return b.pack();
  },
};
