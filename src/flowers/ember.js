import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Ember.
 *
 * A flower made of the wrong material: the petals are sheets of fire and the
 * middle is ash, with sparks coming off the whole thing all through the
 * performance instead of at the end. Everything rises.
 */

const PH = sample(14);
const AT = 0.8;

export default {
  id: 'ember',
  name: 'Ember',
  subtitle: 'a flower made of fire',
  quote: 'It only ever looks like this while it is going out.',
  duration: 22,
  seed: 0x3b71e,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#080302', bloomStrength: 0.95, bloomRadius: 0.72, bloomThreshold: 0.34 },
  field: { light: [0.5, 0.6, 0.4], rim: 0.45, keyLow: 0.5, wind: 0.02, sway: 0.012 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* a burnt stem */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.6) * 0.04, t * AT, Math.cos(t * 1.2) * 0.03], tangent: [0.04, 1, 0] }),
      steps: Math.round(46 * q),
      size: 0.036,
      sides: 3,
      color: (t) => mix('#2a1206', '#6b3410', t * 0.5),
      start: 0.18,
      span: 0.2,
      m: 1,
    });

    /* six petals of fire: dark at the root, white-hot at the tip */
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;

      s.sheet({
        size: 0.018,
        u: [0, 1],
        v: [0.03, 1],
        surface: (u, v) => {
          const wid = 0.13 * Math.sin(Math.PI * Math.pow(v, 0.5)) + 0.008;
          const across = (u * 2 - 1) * wid;
          const r = v * 0.42;
          const lick = 0.06 * Math.sin(v * 5 + i * 1.7) * v;
          return {
            p: [
              Math.cos(a) * r - Math.sin(a) * across,
              AT - 0.04 + v * 0.34 + lick,
              Math.sin(a) * r + Math.cos(a) * across,
            ],
          };
        },
        color: (u, v) => ramp(['#3a0b02', '#c22a06', '#ff8a1e', '#ffe9a8'], Math.pow(v, 0.85)),
        start: 0.4 + i * 0.03,
        span: 0.24,
        shade: (u, v) => 0.45 + 0.75 * v,
      });
    }

    /* the ash in the middle */
    s.dots({
      count: Math.round(80 * q),
      mark: 'grain',
      size: 0.02,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.08 * Math.sqrt(t);
        return { p: [Math.cos(a) * r, AT - 0.02 + Math.sin(a) * r * 0.4, Math.sin(a) * r] };
      },
      color: (t) => mix('#180a06', '#ff6a1e', Math.pow(1 - t, 2)),
      start: 0.44,
      span: 0.2,
    });

    /* embers coming off it for the whole performance */
    s.dots({
      count: Math.round(120 * q),
      mark: 'dot',
      size: 0.02,
      at: (t) => {
        const a = t * 23.7;
        const rise = Math.pow((t * 3) % 1, 1.4);
        return {
          p: [
            Math.cos(a) * (0.1 + rise * 0.7),
            AT - 0.1 + rise * 1.15,
            Math.sin(a) * (0.1 + rise * 0.5),
          ],
        };
      },
      color: (t) => ramp(['#ffe9a8', '#ff9a2e', '#c22a06'], t),
      start: (t) => 0.34 + t * 0.6,
      span: 0.2,
      shade: 0.9,
    });

    return b.pack();
  },
};
