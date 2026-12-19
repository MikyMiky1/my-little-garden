import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, norm, rand } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Wisteria.
 *
 * Three racemes hanging off a woody vine, each one a chain of small florets
 * that gets smaller and paler as it falls. The hanging is the flower: nothing
 * about it stands up.
 */

const PH = sample(14);
const TOP = 1.16;

export default {
  id: 'wisteria',
  name: 'Wisteria',
  subtitle: 'hanging in racemes',
  quote: 'It grows downward on purpose, and lets the weight decide the shape.',
  duration: 22,
  seed: 0x71c3b,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  mood: { background: '#06050c', bloomStrength: 0.7, bloomRadius: 0.62, bloomThreshold: 0.48 },
  field: { light: [0.3, 0.72, 0.6], rim: 0.28, keyLow: 0.42, wind: 0.014, sway: 0.007 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, TOP * 0.8, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* the vine it hangs from */
    s.rope({
      curve: (t) => ({
        p: [-0.62 + t * 1.24, TOP - 0.1 + Math.sin(t * 2.2) * 0.12, Math.sin(t * 1.8) * 0.08],
        tangent: [1, 0.3, 0],
      }),
      steps: Math.round(60 * q),
      size: 0.042,
      sides: 3,
      taper: (t) => 1 - t * 0.3,
      color: (t) => mix('#3a2a20', '#6b4f3a', t * 0.5),
      start: 0.16,
      span: 0.2,
      m: 1,
    });

    /* three racemes, different lengths */
    const racemes = [
      { x: -0.34, len: 0.9, count: 26, spin: 0 },
      { x: 0.02, len: 1.1, count: 32, spin: 1.2 },
      { x: 0.36, len: 0.72, count: 22, spin: 2.4 },
    ];

    racemes.forEach((raceme, ri) => {
      const start = [raceme.x, TOP - 0.12, 0];
      const curve = (t) => ({
        p: [start[0] + Math.sin(t * 1.6 + raceme.spin) * 0.09, start[1] - t * raceme.len, Math.cos(t * 1.4 + raceme.spin) * 0.05],
        tangent: [0.1, -1, 0],
      });

      s.rope({
        curve,
        steps: Math.round(30 * q),
        size: 0.018,
        sides: 2,
        color: () => mix('#4a3a2c', '#7a6048', 0.4),
        start: 0.2 + ri * 0.02,
        span: 0.2,
        m: 1,
      });

      for (let i = 0; i < raceme.count; i++) {
        const t = (i + 0.5) / raceme.count;
        const hit = curve(t);
        const shrink = 1 - t * 0.55;
        const a = i * 2.39996 + raceme.spin;
        const radius = 0.05 * shrink;
        const at = [hit.p[0] + Math.cos(a) * radius, hit.p[1] - 0.02, hit.p[2] + Math.sin(a) * radius];

        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * TAU + a;
          s.sheet({
            size: 0.008,
            u: [0, 1],
            v: [0, 1],
            surface: (u, v) => {
              const wid = 0.014 * shrink * Math.sin(Math.PI * Math.pow(v, 0.6)) + 0.002;
              const across = (u * 2 - 1) * wid;
              const out = 0.02 * shrink * v;
              return {
                p: [
                  at[0] + across * Math.cos(pa) + out * Math.cos(pa),
                  at[1] - 0.016 * v * shrink,
                  at[2] + across * Math.sin(pa) + out * Math.sin(pa),
                ],
              };
            },
            color: (u, v) => ramp(['#4b2f9c', '#8f6cff', '#dccdff'], 0.15 + v * 0.8),
            start: 0.42 + t * 0.3,
            span: 0.18,
            shade: (u, v) => 0.7 + 0.3 * v,
          });
        }
      }
    });

    /* leaves on the vine */
    for (let i = 0; i < 4; i++) {
      const x = -0.5 + i * 0.3;
      s.blade({
        at: [x, TOP - 0.06, 0],
        dir: norm([rand(rng, -0.4, 0.4), 0.9, rand(rng, -0.3, 0.3)]),
        length: rand(rng, 0.18, 0.26),
        width: 0.07,
        bend: 0.4,
        cup: 0.3,
        size: 0.02,
        color: (u, v) => mix('#3b5a30', '#7f9c58', v * 0.6),
        start: 0.22 + i * 0.02,
        span: 0.18,
        m: 1,
      });
    }

    return b.pack();
  },
};
