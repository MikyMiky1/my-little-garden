import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Hibiscus.
 *
 * Five wide petals that overlap into one funnel, and the long column standing
 * out of the middle with the anthers all the way up it. The column is the whole
 * signature: a hibiscus is the flower with a stick through it.
 */

const PH = sample(18);
const AT = 0.92;

export default {
  id: 'hibiscus',
  name: 'Hibiscus',
  subtitle: 'five wide petals, one long column',
  quote: 'Something in the middle of it keeps reaching out further than it needs to.',
  duration: 21,
  seed: 0x3c8f2,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#0a0407', bloomStrength: 0.62, bloomRadius: 0.6, bloomThreshold: 0.5 },
  field: { light: [0.4, 0.66, 0.6], rim: 0.26, keyLow: 0.38, wind: 0.01, sway: 0.005 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.4) * 0.05, t * AT, Math.cos(t * 1.2) * 0.04], tangent: [0.05, 1, 0] }),
      steps: Math.round(50 * q),
      size: 0.042,
      sides: 3,
      color: (t) => mix('#33502a', '#75945a', t * 0.6),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    [1, -1].forEach((side, i) => {
      s.blade({
        at: [0, 0.3 + i * 0.08, 0],
        dir: norm([side * 0.65, 0.72, 0.15]),
        length: 0.4,
        width: 0.12,
        bend: 0.42,
        cup: 0.3,
        size: 0.026,
        color: (u, v) => mix('#2f4a28', '#7a9a58', v * 0.6),
        start: 0.24 + i * 0.03,
        span: 0.2,
        m: 1,
      });
    });

    /* five petals, wide and overlapping, cupped into a funnel */
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * TAU + 0.25;

      s.sheet({
        size: 0.019,
        u: [0, 1],
        v: [0.02, 1],
        surface: (u, v) => {
          const a = ang + (u - 0.5) * 1.42;
          const r = 0.02 + v * 0.46;
          const wid = 0.26 * Math.sin(Math.PI * Math.pow(v, 0.42)) + 0.01;
          const across = (u * 2 - 1) * wid;
          const cup = 0.1 * v * v;
          return {
            p: [
              (across * Math.cos(a) - r * Math.sin(a)) * (1 - 0.12 * v),
              AT - 0.02 + 0.2 * v - 0.26 * v * v + cup * 0.4,
              across * Math.sin(a) + r * Math.cos(a),
            ],
          };
        },
        color: (u, v) => ramp(['#5c0512', '#c4122f', '#ff3d5a', '#ffb3a8'], Math.pow(v, 0.8) * 0.9 + 0.05 * u),
        start: 0.4 + i * 0.03,
        span: 0.24,
        shade: (u, v) => 0.52 + 0.48 * v,
      });
    }

    /* the column */
    const columnTop = AT + 0.52;
    s.rope({
      curve: (t) => ({
        p: [0.02 + Math.sin(t * 1.4) * 0.05, AT + 0.02 + t * 0.5, 0.04 + Math.cos(t * 1.1) * 0.04],
        tangent: [0.1, 1, 0],
      }),
      steps: Math.round(34 * q),
      size: 0.026,
      sides: 3,
      color: (t) => mix('#b0122c', '#ff6b6b', t * 0.6),
      start: 0.46,
      span: 0.22,
    });

    /* anthers up the column */
    s.dots({
      count: Math.round(70 * q),
      mark: 'grain',
      size: 0.016,
      at: (t, i) => {
        const a = i * 2.39996;
        const y = AT + 0.16 + t * 0.3;
        const r = 0.02 + 0.012 * Math.sin(i);
        return { p: [0.02 + Math.cos(a) * r, y, 0.04 + Math.sin(a) * r] };
      },
      color: () => mix('#ffd45e', '#fff0b8', 0.5),
      start: 0.54,
      span: 0.2,
    });

    /* five stigmas at the top */
    s.dots({
      count: 5,
      mark: 'dot',
      size: 0.045,
      at: (t, i) => {
        const a = (i / 5) * TAU;
        return { p: [0.02 + Math.cos(a) * 0.05, columnTop, 0.04 + Math.sin(a) * 0.05] };
      },
      color: () => mix('#ff8fa0', '#ffd0d8', 0.4),
      start: 0.6,
      span: 0.18,
    });

    return b.pack();
  },
};
