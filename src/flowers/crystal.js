import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Glass flower.
 *
 * Shards instead of petals: flat plates standing at angles, each one catching
 * a different part of the spectrum, with the edges picked out bright. It is the
 * one flower here that is not soft, and the palette is the reason it works.
 */

const PH = sample(20);
const AT = 0.86;

export default {
  id: 'crystal',
  name: 'Glass Flower',
  subtitle: 'shards catching light',
  quote: 'Break the same thing into forty pieces and it starts to shine.',
  duration: 21,
  seed: 0x9c4e1,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#03070c', bloomStrength: 0.86, bloomRadius: 0.7, bloomThreshold: 0.4 },
  field: { light: [0.5, 0.55, 0.7], rim: 0.55, keyLow: 0.42, wind: 0.004, sway: 0.002 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, AT, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* a thin dark stem, almost a wire */
    s.rope({
      curve: (t) => ({ p: [Math.sin(t * 1.2) * 0.03, t * AT, Math.cos(t * 1.6) * 0.03], tangent: [0.03, 1, 0] }),
      steps: Math.round(40 * q),
      size: 0.022,
      sides: 2,
      color: (t) => mix('#1a2a3a', '#3f6a7a', t * 0.6),
      start: 0.18,
      span: 0.2,
      m: 1,
    });

    /* shards in three rings, each a flat plate at its own angle */
    const rings = [
      { count: 11, len: 0.62, wid: 0.16, tilt: 0.22 },
      { count: 9, len: 0.46, wid: 0.13, tilt: 0.55 },
      { count: 7, len: 0.3, wid: 0.1, tilt: 0.9 },
    ];

    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * TAU + ri * 0.3 + rand(rng, -0.05, 0.05);
        const spin = rand(rng, -0.35, 0.35);

        s.sheet({
          size: 0.014,
          u: [0, 1],
          v: [0, 1],
          surface: (u, v) => {
            // a plate: wide at the base, cut off square at the tip
            const halfW = ring.wid * (1 - 0.35 * v) * 0.5;
            const across = (u * 2 - 1) * halfW;
            const r = v * ring.len;
            const lift = Math.sin(ring.tilt) * v * ring.len;
            const flat = Math.cos(ring.tilt) * v * ring.len;
            const aa = a + spin * v;
            return {
              p: [
                Math.cos(aa) * flat - Math.sin(aa) * across,
                AT - 0.04 + lift + across * 0.4,
                Math.sin(aa) * flat + Math.cos(aa) * across,
              ],
            };
          },
          color: (u, v) => {
            const hue = (a / TAU + v * 0.18 + ri * 0.07) % 1;
            const base = ramp(['#7ef0ff', '#9f8bff', '#ff7ad4', '#7effd0'], hue);
            return mix(base, '#ffffff', 0.15 + 0.35 * v);
          },
          start: 0.4 + ri * 0.06 + (i / ring.count) * 0.06,
          span: 0.24,
          shade: (u, v) => 0.55 + 0.6 * v,
        });
      }
    });

    /* the core, where all the shards meet */
    s.dots({
      count: Math.round(50 * q),
      mark: 'glow',
      size: 0.09,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = 0.05 * Math.sqrt(t);
        return { p: [Math.cos(a) * r, AT, Math.sin(a) * r] };
      },
      color: () => mix('#dff6ff', '#ffffff', 0.5),
      start: 0.44,
      span: 0.2,
    });

    /* dust caught in the light */
    s.dots({
      count: Math.round(40 * q),
      mark: 'dot',
      size: 0.014,
      at: (t) => ({
        p: [Math.sin(t * 9) * 0.7, 0.2 + Math.cos(t * 6) * 0.5 + 0.5, Math.sin(t * 13) * 0.4],
      }),
      color: () => mix('#8ff0ff', '#ffffff', 0.4),
      start: (t) => 0.42 + t * 0.4,
      span: 0.3,
      shade: 0.6,
    });

    return b.pack();
  },
};
