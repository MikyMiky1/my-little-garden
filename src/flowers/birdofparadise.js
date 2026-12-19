import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Bird of paradise.
 *
 * Built from hard edges: a boat-shaped bract lying on its side, three orange
 * sepals standing up out of it like a fan, and one blue arrow lying along the
 * top of the boat. Nothing here is round, which is what makes it read as a
 * crane rather than a flower.
 */

const PH = sample(12);
const AT = [0, 0.86, 0];

export default {
  id: 'birdofparadise',
  name: 'Bird of Paradise',
  subtitle: 'a crane, mid-step',
  quote: 'It is not trying to look like a bird. It just does.',
  duration: 21,
  seed: 0x6b2f1,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#07070a', bloomStrength: 0.55, bloomRadius: 0.5, bloomThreshold: 0.56 },
  field: { light: [0.5, 0.7, 0.55], rim: 0.2, keyLow: 0.36, wind: 0.01, sway: 0.005 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: AT, cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the stalk */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.3) * 0.05, t * (AT[1] - 0.02), Math.cos(t * 1.1) * 0.04], tangent: [0.05, 1, 0] }),
      steps: Math.round(50 * q),
      size: 0.045,
      sides: 3,
      color: (t) => mix('#35502c', '#6f8f4c', t * 0.6),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    /* one big leaf */
    s.blade({
      at: [0, 0.16, 0],
      dir: norm([-0.55, 0.8, -0.1]),
      length: 0.6,
      width: 0.16,
      bend: 0.4,
      cup: 0.25,
      size: 0.028,
      color: (u, v) => mix('#2f4a28', '#7f9c58', v * 0.6),
      start: 0.24,
      span: 0.2,
      m: 1,
    });

    /* the boat: a horizontal bract, pointed at the far end */
    s.sheet({
      size: 0.018,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const len = 0.52;
        const halfW = 0.075 * Math.sin(Math.PI * Math.pow(v, 0.45)) + 0.006;
        const across = (u * 2 - 1) * halfW;
        return {
          p: [AT[0] + 0.06 + v * len, AT[1] - 0.02 + 0.02 * Math.cos(u * Math.PI) - 0.06 * v, AT[2] + across],
        };
      },
      color: (u, v) => ramp(['#3f5a34', '#6f8f52', '#9db87a'], v * 0.8),
      start: 0.38,
      span: 0.22,
    });

    /* three orange sepals fanning up out of the boat */
    [
      { ang: 1.25, len: 0.4, wid: 0.06, base: 0.14, hue: ['#c0391a', '#ff7a18', '#ffc46b'] },
      { ang: 1.65, len: 0.44, wid: 0.065, base: 0.1, hue: ['#a82f14', '#ff8a1e', '#ffd98a'] },
      { ang: 2.0, len: 0.34, wid: 0.05, base: 0.06, hue: ['#c0391a', '#ff6a12', '#ffb85c'] },
    ].forEach((sepal, k) => {
      s.sheet({
        size: 0.016,
        u: [0, 1],
        v: [0.02, 1],
        surface: (u, v) => {
          const wid = sepal.wid * Math.sin(Math.PI * Math.pow(v, 0.5)) + 0.004;
          const across = (u * 2 - 1) * wid;
          const dirX = Math.cos(sepal.ang);
          const dirY = Math.sin(sepal.ang);
          return {
            p: [
              AT[0] + sepal.base + v * sepal.len * dirX * 0.8,
              AT[1] + 0.02 + v * sepal.len * dirY,
              AT[2] + across + 0.03,
            ],
          };
        },
        color: (u, v) => ramp(sepal.hue, 0.15 + v * 0.8),
        start: 0.42 + k * 0.04,
        span: 0.22,
        shade: (u, v) => 0.72 + 0.28 * v,
      });
    });

    /* the blue arrow lying along the top */
    s.sheet({
      size: 0.014,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const wid = 0.035 * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.004;
        const across = (u * 2 - 1) * wid;
        return {
          p: [AT[0] + 0.2 + v * 0.34, AT[1] + 0.05 + 0.12 * v, AT[2] + across + 0.06],
        };
      },
      color: (u, v) => ramp(['#1c2f7a', '#3b6bff', '#a9c6ff'], v * 0.85),
      start: 0.5,
      span: 0.2,
    });

    /* a second, smaller flower behind */
    s.dots({
      count: Math.round(80 * q),
      mark: 'dot',
      size: 0.03,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.08 * Math.sqrt(t);
        return { p: [-0.34 + Math.cos(a) * r, AT[1] + 0.12 + Math.sin(a) * r * 1.5, -0.16 + Math.cos(a * 2) * r] };
      },
      color: (t) => ramp(['#c0391a', '#ff8a1e', '#ffd08a'], t),
      start: 0.46,
      span: 0.2,
      shade: 0.8,
    });

    return b.pack();
  },
};
