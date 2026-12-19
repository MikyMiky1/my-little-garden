import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, mul, norm, rand, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Water lily.
 *
 * It lies on the water instead of standing in the air: four rings of petals
 * opening from almost flat to nearly upright, a gold middle, and the water
 * itself as a dark disc with two slow rings on it.
 */

const PH = sample(20);
const WATER = 0;

export default {
  id: 'waterlily',
  name: 'Water Lily',
  subtitle: 'opening on still water',
  quote: 'It opens on the surface and never once asks what is underneath.',
  duration: 22,
  seed: 0x3fa77,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#03080a', bloomStrength: 0.66, bloomRadius: 0.62, bloomThreshold: 0.5 },
  field: { light: [0.25, 0.9, 0.35], rim: 0.24, keyLow: 0.46, wind: 0.005, sway: 0.003 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, 0.2, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the water */
    s.sheet({
      size: 0.06,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const a = u * TAU;
        const r = 0.3 + v * 1.15;
        return { p: [Math.cos(a) * r, WATER - 0.01 - v * 0.02, Math.sin(a) * r], n: [0, 1, 0] };
      },
      color: (u, v) => mix('#06232a', '#12565a', 0.3 + 0.4 * (1 - v)),
      start: 0.2,
      span: 0.22,
      shade: 0.8,
    });

    /* two rings on the water */
    [0.62, 0.92].forEach((radius, k) => {
      s.dots({
        count: Math.round(120 * q),
        mark: 'streak',
        size: 0.05,
        at: (t) => {
          const a = t * TAU;
          return {
            p: [Math.cos(a) * radius, WATER + 0.002, Math.sin(a) * radius],
            n: [0, 1, 0],
            roll: -a,
          };
        },
        color: () => mix('#2f7f7a', '#7fe7d4', k === 0 ? 0.35 : 0.55),
        start: 0.28 + k * 0.04,
        span: 0.2,
        shade: 0.55,
      });
    });

    /* petals: four rings, from flat on the water to nearly upright */
    const rings = [
      { count: 9, tilt: 0.16, len: 0.72, wid: 0.15, tint: ['#8fd8c8', '#ffffff', '#ffd9ea'] },
      { count: 8, tilt: 0.42, len: 0.6, wid: 0.13, tint: ['#a8e4d6', '#fff6fb', '#ffc4dc'] },
      { count: 7, tilt: 0.72, len: 0.44, wid: 0.1, tint: ['#ffe1ee', '#fff8fc', '#ff9fc4'] },
      { count: 5, tilt: 1.0, len: 0.3, wid: 0.08, tint: ['#ffc9dd', '#fffdfd', '#ff7fae'] },
    ];

    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const ang = (i / ring.count) * TAU + ri * 0.35;

        s.sheet({
          size: 0.016,
          u: [0, 1],
          v: [0.04, 1],
          surface: (u, v) => {
            const a = ang + (u - 0.5) * 0.62;
            const r = 0.03 + v * ring.len;
            const y = 0.05 + Math.sin(ring.tilt) * v * ring.len * 0.9;
            const wid = ring.wid * Math.sin(Math.PI * Math.pow(v, 0.55)) + 0.006;
            const across = (u * 2 - 1) * wid;
            const cup = 0.05 * (1 - Math.pow(u * 2 - 1, 2)) * v;
            return {
              p: [(across * Math.cos(a) - r * Math.sin(a)), y + cup * Math.cos(ring.tilt), across * Math.sin(a) + r * Math.cos(a)],
            };
          },
          color: (u, v) => ramp(ring.tint, 0.15 + v * 0.8 + u * 0.05),
          start: 0.4 + ri * 0.06 + (i / ring.count) * 0.04,
          span: 0.22,
          shade: (u, v) => 0.68 + 0.32 * v,
        });
      }
    });

    /* the gold middle */
    s.dots({
      count: Math.round(110 * q),
      mark: 'grain',
      size: 0.02,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.085 * Math.sqrt(t + 0.02);
        return { p: [Math.cos(a) * r, 0.08 + 0.02 * (1 - t), Math.sin(a) * r], n: [0, 1, 0] };
      },
      color: (t) => ramp(['#ffcf5c', '#ffe9a8', '#fff6d8'], t),
      start: 0.52,
      span: 0.2,
    });

    return b.pack();
  },
};
