import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * King protea.
 *
 * A bowl of pointed bracts packed on a spiral, opening outward from a hairy
 * middle. The bracts get longer toward the outside, so the whole thing reads as
 * a dome of leaves around a fist of fur, which is what a protea is.
 */

const PH = sample(16);
const AT = 0.86;

export default {
  id: 'protea',
  name: 'Protea',
  subtitle: 'a spiral of bracts',
  quote: 'The oldest flower on the hill, and still the one that looks most like a hand.',
  duration: 22,
  seed: 0x4d81a,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#0a0507', bloomStrength: 0.56, bloomRadius: 0.55, bloomThreshold: 0.54 },
  field: { light: [0.4, 0.7, 0.55], rim: 0.24, keyLow: 0.4, wind: 0.006, sway: 0.003 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* a thick woody stem */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.1) * 0.04, t * AT, Math.cos(t * 1.4) * 0.03], tangent: [0.04, 1, 0] }),
      steps: Math.round(48 * q),
      size: 0.055,
      sides: 3,
      taper: (t) => 1 - t * 0.25,
      color: (t) => mix('#4a3222', '#8a6242', t * 0.5),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    /* two leathery leaves */
    [1, -1].forEach((side, i) => {
      s.blade({
        at: [0, 0.3 + i * 0.1, 0],
        dir: norm([side * 0.6, 0.75, 0.15]),
        length: 0.42,
        width: 0.13,
        bend: 0.35,
        cup: 0.25,
        size: 0.03,
        color: (u, v) => mix('#33452c', '#6d8452', v * 0.6),
        start: 0.24 + i * 0.03,
        span: 0.2,
        m: 1,
      });
    });

    /* the bracts: a Fibonacci spiral over a bowl, longest at the rim */
    const bracts = Math.round(46 * q) + 20;
    for (let i = 0; i < bracts; i++) {
      const t = (i + 0.5) / bracts;
      const a = i * 2.399963229728653;
      const ring = Math.sqrt(t); // 0 at the middle, 1 at the rim
      const radius = 0.06 + ring * 0.3;
      const rise = 0.34 * (1 - Math.pow(ring, 1.7));
      const base = [Math.cos(a) * radius, AT - 0.12 + rise, Math.sin(a) * radius];
      const length = 0.1 + ring * 0.24;
      const width = 0.035 + ring * 0.045;
      const lean = 0.55 + ring * 0.5;

      s.sheet({
        size: 0.014,
        u: [0, 1],
        v: [0.04, 1],
        surface: (u, v) => {
          const wid = width * Math.sin(Math.PI * Math.pow(v, 0.45)) + 0.004;
          const across = (u * 2 - 1) * wid;
          const out = Math.cos(a) * v * length * lean;
          const up = Math.sin(lean * 0.9) * v * length;
          return {
            p: [
              base[0] + out - Math.sin(a) * across * 0.4,
              base[1] + up - 0.06 * v * v,
              base[2] + Math.sin(a) * v * length * lean + Math.cos(a) * across * 0.4,
            ],
          };
        },
        color: (u, v) =>
          ramp(['#5e1420', '#c2374a', '#ff8f7a', '#ffe3c9'], 0.15 + ring * 0.5 + v * 0.5),
        start: 0.38 + ring * 0.2,
        span: 0.22,
        shade: (u, v) => 0.6 + 0.4 * v,
      });
    }

    /* the fur in the middle */
    s.dots({
      count: Math.round(220 * q),
      mark: 'grain',
      size: 0.014,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.1 * Math.sqrt(t);
        return {
          p: [Math.cos(a) * r, AT + 0.06 + 0.06 * (1 - t) + Math.sin(a) * r * 0.35, Math.sin(a) * r],
          n: [Math.cos(a), 0.5, Math.sin(a)],
        };
      },
      color: (t) => ramp(['#ffd9c2', '#ffb08f', '#a83a44'], t),
      start: 0.46,
      span: 0.22,
    });

    return b.pack();
  },
};
