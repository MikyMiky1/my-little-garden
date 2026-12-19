import { defineFlower } from '../core/flower.js';
import { TAU } from '../core/math.js';
import { ramp } from '../core/color.js';
import { sample } from '../core/phrases.js';

/**
 * Copy this file to `dahlia.js`, change what is below, then add one line to
 * `src/flowers/index.js`. That is the whole procedure: nothing in the renderer,
 * the page or the shaders changes.
 *
 * A flower is a name, a line under the name, the line it closes on, and a
 * sculpt step. `defineFlower` fills in the rest: the four stages, the phrase
 * list, the card budget for the device, the seeded random number generator.
 *
 * The sculpt step is handed `s`, the shape vocabulary in src/core/shapes.js:
 *
 *   s.sheet({ surface, size, color, start, span })   fill a parametric surface
 *   s.rope({ curve, size, color })                  lay cards along a curve
 *   s.dots({ count, at, size, color, mark })        loose marks in space
 *   s.blade({ at, dir, length, width, color })      a leaf
 *
 * `size` is the width of one card in world units: 0.03 is a big, chunky card,
 * 0.012 is fine detail. The number of cards is worked out from the surface, so
 * a flower never counts them itself.
 *
 * Colours are THREE.Color. `ramp(['#ff0000', '#00ff00'], t)` returns one.
 */
export default defineFlower({
  id: 'template',
  name: 'Template',
  subtitle: 'copy this file to plant a new flower',
  quote: 'Replace this line with the one your flower ends on.',
  duration: 20,
  seed: 7,

  phrases: sample(12),
  origin: [0, 0.8, 0],

  mood: { background: '#06030c', bloomStrength: 0.6, bloomThreshold: 0.5 },
  field: { light: [0.35, 0.72, 0.6], rim: 0.22, wind: 0.006 },

  sculpt(s, { quality }) {
    const petals = 9;

    for (let p = 0; p < petals; p++) {
      const ang = (p / petals) * TAU;

      s.sheet({
        size: 0.024,
        u: [0, 1],
        v: [0.02, 1],
        surface: (u, v) => {
          const a = ang + (u - 0.5) * 1.1;
          const r = 0.03 + v * 0.4;
          const wid = 0.14 * Math.sin(Math.PI * Math.pow(v, 0.5)) + 0.008;
          const across = (u * 2 - 1) * wid;
          return {
            p: [
              Math.cos(a) * r - Math.sin(a) * across,
              0.8 + 0.22 * v - 0.16 * v * v,
              Math.sin(a) * r + Math.cos(a) * across,
            ],
          };
        },
        color: (u, v) => ramp(['#7fb6ff', '#d9e9ff', '#ffffff'], v * 0.9 + u * 0.1),
        start: 0.4 + (p / petals) * 0.1,
        span: 0.24,
      });
    }
  },
});
