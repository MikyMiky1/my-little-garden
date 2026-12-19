import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, mul, norm, rand, fibonacciSphere } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Dandelion.
 *
 * A clock of seeds: every seed a thread out from the middle with a small burst
 * of fluff on the end. The whole flower is the sphere those threads make, so it
 * is built from the centre outward rather than from petals.
 */

const PH = sample(14);
const HEAD = [0, 1.06, 0];
const R = 0.34;

export default {
  id: 'dandelion',
  name: 'Dandelion',
  subtitle: 'a clock of seeds, waiting for wind',
  quote: 'Everything it has is built to be carried away.',
  duration: 20,
  seed: 0x0d4e11,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#080a08', bloomStrength: 0.8, bloomRadius: 0.7, bloomThreshold: 0.42 },
  field: { light: [0.4, 0.7, 0.55], rim: 0.42, keyLow: 0.5, wind: 0.016, sway: 0.008 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: HEAD, cardScale: quality.cardScale });
    const q = quality.ratio;

    /* stem and a rosette of leaves */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.2) * 0.05, t * (HEAD[1] - 0.04), Math.cos(t * 1.7) * 0.035], tangent: [0.05, 1, 0] }),
      steps: Math.round(48 * q),
      size: 0.045,
      sides: 3,
      color: (t) => mix('#4a6b34', '#8fa860', t * 0.7),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6;
      s.blade({
        at: [0, 0.04, 0],
        dir: norm([Math.cos(a) * 0.85, 0.45, Math.sin(a) * 0.85]),
        length: 0.4,
        width: 0.075,
        bend: 0.5,
        cup: 0.4,
        size: 0.03,
        color: (u, v) => mix('#4d6f34', '#9dba63', v * 0.6),
        start: 0.22 + i * 0.02,
        span: 0.2,
        m: 1,
      });
    }

    /* the seed head */
    const seeds = Math.round(210 * q);
    const dirs = fibonacciSphere(seeds, 1);

    dirs.forEach((d, i) => {
      const tip = [HEAD[0] + d[0] * R, HEAD[1] + d[1] * R * 0.94, HEAD[2] + d[2] * R];
      const root = [HEAD[0] + d[0] * 0.045, HEAD[1] + d[1] * 0.045, HEAD[2] + d[2] * 0.045];
      const start = 0.4 + (i / seeds) * 0.18;

      /* the thread */
      s.rope({
        curve: (t) => ({ p: [root[0] + (tip[0] - root[0]) * t, root[1] + (tip[1] - root[1]) * t, root[2] + (tip[2] - root[2]) * t], tangent: d }),
        steps: 5,
        size: 0.011,
        sides: 1,
        color: () => mix('#b9b79a', '#e6e4cf', 0.4),
        start,
        span: 0.16,
      });

      /* the fluff */
      for (let k = 0; k < 3; k++) {
        const spread = [d[0] + rand(rng, -0.22, 0.22), d[1] + rand(rng, -0.22, 0.22), d[2] + rand(rng, -0.22, 0.22)];
        const n = norm(spread);
        s.dots({
          count: 1,
          mark: 'dot',
          size: 0.045,
          at: () => ({ p: [tip[0] + n[0] * 0.03, tip[1] + n[1] * 0.03, tip[2] + n[2] * 0.03], n: d }),
          color: () => mix('#f4f2e2', '#ffffff', 0.4),
          start: start + 0.08,
          span: 0.14,
        });
      }
    });

    /* the pale core the threads come out of */
    s.dots({
      count: Math.round(90 * q),
      mark: 'glow',
      size: 0.05,
      at: (t) => {
        const d = fibonacciSphere(24, 1)[Math.floor(t * 23)];
        return { p: [HEAD[0] + d[0] * 0.07, HEAD[1] + d[1] * 0.07, HEAD[2] + d[2] * 0.07] };
      },
      color: () => mix('#cfd0ae', '#8f9a6c', 0.5),
      start: 0.38,
      span: 0.16,
      shade: 0.7,
    });

    /* a few seeds already loose, drifting off to the right */
    s.dots({
      count: Math.round(26 * q),
      mark: 'dot',
      size: 0.032,
      at: (t) => ({
        p: [0.32 + t * 0.85, 1.05 + t * 0.55 + Math.sin(t * 9) * 0.06, -0.1 + t * 0.4],
      }),
      color: () => mix('#ffffff', '#e8e6cf', 0.4),
      start: (t) => 0.6 + t * 0.35,
      span: 0.24,
      shade: 0.85,
    });

    return b.pack();
  },
};
