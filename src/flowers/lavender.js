import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Lavender.
 *
 * A spire, not a bloom: the flower is a stack of small whorls up a long stem,
 * each whorl a ring of tiny florets, getting smaller as they climb. The grass
 * at the base is half of the picture, so it gets as many cards as the flowers.
 */

const PH = sample(14);
const TOP = 1.16;

export default {
  id: 'lavender',
  name: 'Lavender',
  subtitle: 'a spire of small bells',
  quote: 'Nothing about it is loud. It is a smell, and it carries.',
  duration: 21,
  seed: 0x1a7e2,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#06040c', bloomStrength: 0.66, bloomRadius: 0.6, bloomThreshold: 0.5 },
  field: { light: [0.35, 0.7, 0.6], rim: 0.26, keyLow: 0.4, wind: 0.011, sway: 0.006 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, TOP * 0.7, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* three stems, the tall one in the middle */
    const stems = [
      { lean: 0.02, height: TOP, phase: 0 },
      { lean: 0.16, height: TOP * 0.82, phase: 1.4 },
      { lean: -0.15, height: TOP * 0.74, phase: 2.6 },
    ];

    stems.forEach((stem, si) => {
      const curve = (t) => ({
        p: [stem.lean * t * t + Math.sin(t * 1.6 + stem.phase) * 0.03, t * stem.height, Math.cos(t * 1.2 + stem.phase) * 0.04],
        tangent: [stem.lean, 1, 0],
      });

      s.rope({
        curve,
        steps: Math.round(46 * q),
        size: 0.026,
        sides: 2,
        color: (t) => mix('#4d6b3a', '#8aa268', t * 0.7),
        start: 0.2 + si * 0.02,
        span: 0.2,
        m: 1,
      });

      /* the whorls */
      const whorls = Math.round(9 * q) + 3;
      for (let w = 0; w < whorls; w++) {
        const t = 0.62 + (w / whorls) * 0.36;
        const hit = curve(t);
        const shrink = 1 - (w / whorls) * 0.45;
        const radius = 0.06 * shrink;
        const spin = w * 0.9 + si;

        for (let f = 0; f < 6; f++) {
          const a = (f / 6) * TAU + spin;
          const at = [
            hit.p[0] + Math.cos(a) * radius,
            hit.p[1] + 0.012 * Math.sin(a * 2),
            hit.p[2] + Math.sin(a) * radius,
          ];

          s.sheet({
            size: 0.012,
            u: [0, 1],
            v: [0, 1],
            surface: (u, v) => {
              const wid = 0.016 * shrink * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.002;
              const across = (u * 2 - 1) * wid;
              const out = 0.014 * shrink * v;
              return {
                p: [
                  at[0] + across * Math.cos(a) + out * Math.cos(a),
                  at[1] + 0.018 * v * shrink,
                  at[2] + across * Math.sin(a) + out * Math.sin(a),
                ],
              };
            },
            color: (u, v) => ramp(['#6b4bb8', '#a884ff', '#e0d4ff'], 0.2 + v * 0.8),
            start: 0.42 + (w / whorls) * 0.26 + si * 0.02,
            span: 0.2,
            shade: (u, v) => 0.72 + 0.28 * v,
          });
        }

        /* the little dark eye at the centre of each whorl */
        s.dots({
          count: 2,
          mark: 'grain',
          size: 0.008,
          at: () => ({ p: hit.p }),
          color: () => mix('#3d2568', '#6b4bb8', 0.5),
          start: 0.44 + (w / whorls) * 0.26,
          span: 0.18,
        });
      }
    });

    /* grass at the base */
    for (let i = 0; i < 7; i++) {
      const a = rand(rng, -0.5, 0.5) + (i % 2 ? 0.4 : -0.4);
      s.blade({
        at: [rand(rng, -0.1, 0.1), 0, rand(rng, -0.08, 0.08)],
        dir: norm([Math.sin(a) * 0.8, 1, Math.cos(a) * 0.25]),
        length: rand(rng, 0.4, 0.72),
        width: rand(rng, 0.018, 0.03),
        bend: rand(rng, 0.4, 0.8),
        cup: 0.2,
        size: 0.022,
        color: (u, v) => mix('#3f5c30', '#8ba86a', v * 0.7),
        start: 0.22 + i * 0.015,
        span: 0.2,
        m: 1,
      });
    }

    return b.pack();
  },
};
