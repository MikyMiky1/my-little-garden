import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { TAU, add, mul, norm, rand, clamp } from '../core/math.js';
import { mix, ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Tulip.
 *
 * Six petals wrapped into a cup: three inside, three outside, each a strip that
 * curves around the stem's axis and flares at the top. It is the closed shape
 * that makes a tulip, so the petals stay overlapped until the very end.
 */

const PH = sample(16);
const CUP_Y = 0.62;

export default {
  id: 'tulip',
  name: 'Tulip',
  subtitle: 'a cup that opens at the top',
  quote: 'Six petals, and the whole flower is the way they hold each other.',
  duration: 20,
  seed: 0x7a1e33,

  stages: [
    { id: 'bud', label: 'bud', from: 0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1 },
  ],

  phrases: PH,
  subject: { halfHeight: 0.92, halfWidth: 0.7, centerY: 0.7 },
  mood: { background: '#0a0408', bloomStrength: 0.62, bloomRadius: 0.58, bloomThreshold: 0.52 },
  field: { light: [0.4, 0.65, 0.6], rim: 0.26, keyLow: 0.36, wind: 0.008, sway: 0.005 },

  build({ atlas, rng, quality }) {
    const b = new CardBuilder();
    const s = sculpt(b, { rnd: rng, atlas, phraseCount: PH.length, origin: [0, CUP_Y, 0], cardScale: quality.cardScale });
    const q = quality.ratio;

    /* stem */
    s.rope({
      curve: (t) => ({
        p: [Math.sin(t * 1.1) * 0.045, t * (CUP_Y - 0.02), Math.cos(t * 1.6) * 0.03],
        tangent: [0.04, 1, 0],
      }),
      steps: Math.round(50 * q),
      size: 0.05,
      sides: 3,
      color: (t) => mix('#2f5322', '#6d9440', t * 0.7),
      start: 0.2,
      span: 0.2,
      m: 1,
    });

    /* two long leaves, folded up the stem */
    [
      { dir: [0.5, 0.84, 0.1], len: 0.78, w: 0.11, bend: 0.42, tint: '#3f6b2a' },
      { dir: [-0.44, 0.86, -0.2], len: 0.66, w: 0.1, bend: 0.5, tint: '#355c24' },
    ].forEach((leaf, i) => {
      s.blade({
        at: [0, 0.06 + i * 0.04, 0],
        dir: norm(leaf.dir),
        length: leaf.len,
        width: leaf.w,
        bend: leaf.bend,
        cup: 0.6,
        cols: Math.round(4 * q),
        rows: Math.round(16 * q),
        color: (u, v) => mix(leaf.tint, '#8fb455', v * 0.6),
        start: 0.24 + i * 0.04,
        span: 0.22,
        m: 1,
      });
    });

    /* the cup: two rings of three petals */
    const rings = [
      { count: 3, phase: 0, spread: 1.15, height: 0.44, bulge: 0.15, tint: ['#c8203f', '#ff5a5f', '#ffb3a0'] },
      { count: 3, phase: TAU / 6, spread: 1.0, height: 0.5, bulge: 0.13, tint: ['#e0334f', '#ff7d70', '#ffd6bd'] },
    ];

    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const base = (i / ring.count) * TAU + ring.phase;

        s.sheet({
          size: 0.018,
          u: [0, 1],
          v: [0, 1],
          surface: (u, v) => {
            const a = base + (u - 0.5) * ring.spread;
            // narrow at the base, fat in the middle, flared at the lip
            const radius =
              0.055 +
              ring.bulge * Math.sin(Math.PI * Math.pow(v, 0.85)) +
              0.07 * Math.pow(clamp((v - 0.7) / 0.3), 2) -
              0.02 * v;
            const y = CUP_Y - 0.16 + v * ring.height * (1 + ri * 0.08);
            const lift = 0.012 * Math.cos((u - 0.5) * Math.PI);
            return { p: [Math.cos(a) * (radius + lift), y, Math.sin(a) * (radius + lift)] };
          },
          color: (u, v) =>
            ramp(ring.tint, v * 0.8 + 0.2 * Math.sin(u * Math.PI)),
          start: 0.4 + ri * 0.08 + (i / ring.count) * 0.05,
          span: 0.24,
          shade: (u, v) => 0.7 + 0.3 * v,
        });
      }
    });

    /* the dark inside, so the cup has depth rather than a hole */
    s.sheet({
      size: 0.03,
      surface: (u, v) => {
        const a = u * TAU;
        const r = 0.05 * v;
        return { p: [Math.cos(a) * r, CUP_Y + 0.06 + v * 0.16, Math.sin(a) * r], n: [0, 1, 0] };
      },
      color: () => mix('#2a0710', '#5c1220', 0.5),
      start: 0.38,
      span: 0.2,
      shade: 0.7,
    });

    return b.pack();
  },
};
