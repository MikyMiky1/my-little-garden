import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand, fibonacciSphere } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Moonflower.
 *
 * It opens at night, so it is built out of light rather than colour: five long
 * pale petals with a wave in them, a bright throat, and a few shafts of light
 * laid across the dark behind it. The petals are longer than they are wide by
 * a lot, which is what makes it read as a moonflower and not a daisy.
 */

const PH = sample(18);
const AT = 0.9;

export default {
  id: 'moonflower',
  name: 'Moonflower',
  subtitle: 'it opens after dark',
  quote: 'It waits all day for the one hour when nobody is looking.',
  duration: 22,
  seed: 0x9a1f5,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#04060c', bloomStrength: 0.9, bloomRadius: 0.75, bloomThreshold: 0.38, exposure: 1.1 },
  field: { light: [0.3, 0.6, 0.75], rim: 0.4, keyLow: 0.5, wind: 0.008, sway: 0.004 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the vine */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 2.2) * 0.09, t * AT, Math.cos(t * 1.4) * 0.05], tangent: [0.09, 1, 0] }),
      steps: Math.round(52 * q),
      size: 0.032,
      sides: 3,
      color: (t) => mix('#2a3a30', '#5f7a63', t * 0.6),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    /* two leaves */
    [1, -1].forEach((side, i) => {
      s.blade({
        at: [0, 0.28 + i * 0.1, 0],
        dir: norm([side * 0.7, 0.6, 0.2]),
        length: 0.34,
        width: 0.11,
        bend: 0.45,
        cup: 0.3,
        size: 0.026,
        color: (u, v) => mix('#26382c', '#6d8a6a', v * 0.6),
        start: 0.24 + i * 0.03,
        span: 0.2,
        m: 1,
      });
    });

    /* shafts of light behind the flower */
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3;
      s.sheet({
        size: 0.05,
        u: [0, 1],
        v: [0, 1],
        surface: (u, v) => {
          const r = 0.25 + v * 0.85;
          const wid = 0.05 + v * 0.16;
          const across = (u * 2 - 1) * wid;
          return {
            p: [Math.cos(a) * r - Math.sin(a) * across, AT + 0.1 + Math.sin(a) * r + Math.cos(a) * across, -0.5 - v * 0.2],
            n: [0, 0, 1],
          };
        },
        color: () => mix('#1d3f6b', '#4f7fbd', 0.4),
        start: 0.3 + i * 0.01,
        span: 0.2,
        shade: 0.4,
      });
    }

    /* five long petals */
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * TAU - Math.PI / 2 + 0.2;

      s.sheet({
        size: 0.018,
        u: [0, 1],
        v: [0.03, 1],
        surface: (u, v) => {
          const a = ang + (u - 0.5) * 0.34;
          const r = 0.03 + v * 0.62;
          const wid = 0.075 * Math.sin(Math.PI * Math.pow(v, 0.4)) * (1 - 0.25 * v) + 0.008;
          const across = (u * 2 - 1) * wid;
          const wave = 0.035 * Math.sin(v * 6 + i) * v;
          return {
            p: [
              AT * 0 + Math.cos(a) * r - Math.sin(a) * across,
              AT + 0.04 + Math.sin(a) * r + Math.cos(a) * across + wave,
              0.06 + 0.1 * v * v,
            ],
          };
        },
        color: (u, v) => ramp(['#cfd8ff', '#ffffff', '#f6f9ff', '#dfe8ff'], v * 0.9 + 0.05 * u),
        start: 0.4 + i * 0.035,
        span: 0.24,
        shade: (u, v) => 0.85 + 0.25 * v,
      });
    }

    /* the throat: bright, and the thing that actually glows */
    s.dots({
      count: Math.round(70 * q),
      mark: 'glow',
      size: 0.1,
      at: (t, i) => {
        const d = fibonacciSphere(30, 1)[Math.floor(t * 29)];
        return { p: [d[0] * 0.06, AT + 0.05 + d[1] * 0.06, 0.08 + d[2] * 0.05] };
      },
      color: () => mix('#ffffff', '#bcd2ff', 0.35),
      start: 0.44,
      span: 0.2,
    });

    /* a few moths of light drifting past */
    s.dots({
      count: Math.round(18 * q),
      mark: 'dot',
      size: 0.022,
      at: (t) => ({
        p: [Math.sin(t * 7) * 0.75, 0.5 + Math.cos(t * 5) * 0.45, 0.3 + Math.sin(t * 11) * 0.25],
      }),
      color: () => mix('#ffffff', '#9fc0ff', 0.5),
      start: (t) => 0.5 + t * 0.4,
      span: 0.3,
      shade: 0.7,
    });

    return b.pack();
  },
};
