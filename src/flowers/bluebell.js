import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Bluebell.
 *
 * An arching stem with the bells all hanging on one side of it, each one a
 * small flared cup with the tips curled back. The arch is what makes it a
 * bluebell; the bells alone would just be a row of dots.
 */

const PH = sample(12);

export default {
  id: 'bluebell',
  name: 'Bluebell',
  subtitle: 'bells along an arching stem',
  quote: 'It leans over so far that the flowers end up looking at the ground.',
  duration: 21,
  seed: 0x51b7a,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#04060c', bloomStrength: 0.74, bloomRadius: 0.64, bloomThreshold: 0.46 },
  field: { light: [0.35, 0.7, 0.65], rim: 0.3, keyLow: 0.44, wind: 0.013, sway: 0.007 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, 0.9, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the arch: up, then over */
    const arch = (t) => {
      const a = t * 1.35;
      return {
        p: [-0.42 + Math.sin(a) * 0.95, 0.06 + Math.cos(a) * 0.86 + t * 0.1, Math.sin(t * 2.4) * 0.08],
        tangent: [Math.cos(a), -Math.sin(a), 0],
      };
    };

    s.rope({
      curve: arch,
      steps: Math.round(60 * q),
      size: 0.028,
      sides: 3,
      color: (t) => mix('#3a5a30', '#7f9c5c', t * 0.6),
      start: 0.18,
      span: 0.22,
      m: 1,
    });

    /* long narrow leaves at the base */
    for (let i = 0; i < 5; i++) {
      const a = rand(rng, -0.9, 0.9);
      s.blade({
        at: [rand(rng, -0.1, 0.1), 0, rand(rng, -0.08, 0.08)],
        dir: norm([Math.sin(a) * 0.7, 1, Math.cos(a) * 0.3]),
        length: rand(rng, 0.44, 0.72),
        width: rand(rng, 0.022, 0.036),
        bend: rand(rng, 0.35, 0.7),
        cup: 0.2,
        size: 0.024,
        color: (u, v) => mix('#2f4a28', '#87a463', v * 0.7),
        start: 0.2 + i * 0.02,
        span: 0.2,
        m: 1,
      });
    }

    /* six bells, hanging off one side of the arch */
    for (let i = 0; i < 6; i++) {
      const t = 0.5 + i * 0.085;
      const hit = arch(t);
      const hang = norm([0.35 + i * 0.06, -1, 0.1]);
      const at = [hit.p[0] + hang[0] * 0.13, hit.p[1] + hang[1] * 0.13, hit.p[2] + hang[2] * 0.13];

      /* the thread it hangs by */
      s.rope({
        curve: (u) => ({ p: [hit.p[0] + hang[0] * 0.09 * u, hit.p[1] + hang[1] * 0.09 * u, hit.p[2] + hang[2] * 0.09 * u], tangent: hang }),
        steps: 3,
        size: 0.012,
        sides: 1,
        color: () => mix('#4a6b3c', '#7f9c5c', 0.4),
        start: 0.3 + i * 0.02,
        span: 0.16,
      });

      /* the bell: a cup that flares at the mouth and curls its tips back */
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * TAU;

        s.sheet({
          size: 0.018,
          u: [0, 1],
          v: [0, 1],
          surface: (u, v) => {
            const a = pa + (u - 0.5) * 0.9;
            const r = 0.022 + Math.pow(v, 2.1) * 0.14;
            const y = -v * 0.19 + Math.pow(v, 4) * 0.05;
            const across = 0;
            return {
              p: [
                at[0] + Math.cos(a) * r + across,
                at[1] + y,
                at[2] + Math.sin(a) * r,
              ],
            };
          },
          color: (u, v) => ramp(['#3b2f9e', '#6f5cff', '#a99cff', '#e2dcff'], 0.2 + v * 0.8),
          start: 0.42 + i * 0.04,
          span: 0.2,
          shade: (u, v) => 0.65 + 0.35 * v,
        });
      }

      /* the pale inside of the mouth */
      s.dots({
        count: 3,
        mark: 'glow',
        size: 0.075,
        at: () => ({ p: [at[0], at[1] - 0.075, at[2]] }),
        color: () => mix('#cfd0ff', '#ffffff', 0.5),
        start: 0.5 + i * 0.04,
        span: 0.18,
        shade: 0.8,
      });
    }

    return b.pack();
  },
};
