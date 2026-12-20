import { CardBuilder } from '../core/cards.js';
import { mulberry32, rand } from '../core/rng.js';
import { ramp } from '../core/color.js';

/**
 * The credits.
 *
 * Not a plant: the name, written in the same cards as everything else and
 * nothing underneath it. It is the last entry in the garden, number 101, so it
 * can be walked to and it is counted, but it is not a species and it does not
 * pretend to be one.
 *
 * It is also the one entry with a performance of its own rather than one dealt
 * from the pool: the cards arrive from a ring around the word, turning, and
 * land left to right with the overshoot the renderer gives every card; then the
 * word holds and breathes. `own` tells the garden to leave its timing alone.
 */

const LINES = ['Miky', 'Mikx'];

/**
 * The two lines do not queue, they collide. Mikx comes up from underneath the
 * frame and hits; Miky is knocked upward by it and settles a beat later. Both
 * are still by the end, because a credit has to be read.
 */
const ARRIVAL = [
  { start: 0.32, spread: 0.2, lift: 0.26, sway: 0.1, span: 0.42 },  // Miky, knocked
  { start: 0.03, spread: 0.24, lift: 1.15, sway: 0.3, span: 0.3 },  // Mikx, the hit
];
const AT = 0.62; // the word sits a little above the middle of the frame

export default {
  id: 'credits',
  name: 'MikyMikx',
  subtitle: 'the credits',
  quote: '',
  duration: 8.5,
  seed: 0x6d696b79,
  own: true,
  typeface: 'Credits',

  stages: [
    { id: 'arrive', label: 'arrive', from: 0, to: 0.5 },
    { id: 'turn', label: 'turn', from: 0.5, to: 0.72 },
    { id: 'hold', label: 'hold', from: 0.72, to: 0.86 },
    { id: 'name', label: 'name', from: 0.86, to: 1 },
  ],

  // one phrase: the name itself, so every card in the word is the word
  // one dot per card: the name is the arrangement, so the card has nothing to say
  phrases: [{ lang: 'name', text: '\u2022' }],

  mood: { background: '#0a0509', bloomStrength: 0.78, bloomRadius: 0.7, bloomThreshold: 0.42 },
  field: { light: [0.45, 0.68, 0.6], rim: 0.34, keyLow: 0.52, wind: 0.004, sway: 0.002 },

  build({ quality }) {
    const rng = mulberry32(0x6d696b79);
    const builder = new CardBuilder();

    /* ------------------------------------------------------------ the letters */

    // Each line of the name is drawn once into a canvas and read back as a mask.
    // A card sits at every point of ink, so the name is the cards, not a picture
    // of one, and the two lines arrive one after the other.
    const FONT_PX = 240;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const face = '600 ' + FONT_PX + 'px "Credits", "Trebuchet MS", sans-serif';

    function maskOf(text) {
      ctx.font = face;
      const w = Math.ceil(ctx.measureText(text).width) + 40;
      const h = Math.round(FONT_PX * 1.4);
      canvas.width = w;
      canvas.height = h;
      ctx.font = face;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.clearRect(0, 0, w, h);
      ctx.fillText(text, w / 2, h / 2);
      const data = ctx.getImageData(0, 0, w, h).data;
      const alpha = (x, y) => data[((y * w + x) * 4) + 3] || 0;
      let x0 = w, x1 = 0, y0 = h, y1 = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (alpha(x, y) <= 120) continue;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
      return { alpha, w, h, x0, x1, y0, y1 };
    }

    const rows = quality.small ? 26 : 32;
    const world = 2.0;   // each line spans this across
    const gap = 0.34;     // between the two lines

    LINES.forEach((text, line) => {
      const m = maskOf(text);
      const boxW = Math.max(1, m.x1 - m.x0);
      const boxH = Math.max(1, m.y1 - m.y0);
      const scale = world / boxW;
      const rowWorld = (boxH * scale) / rows;
      const cardW = rowWorld * 4 * 1.35;
      const colStep = Math.max(1, Math.round((cardW * 0.055) / scale));
      const rowStep = Math.max(1, Math.round(boxH / rows));
      const midY = AT + (line === 0 ? gap : -gap);
      const move = ARRIVAL[line];

      for (let y = m.y0; y <= m.y1; y += rowStep) {
        for (let x = m.x0; x <= m.x1; x += colStep) {
          const sx = Math.min(m.x1, x + Math.round(rand(rng, -0.25, 0.25) * colStep));
          const sy = Math.min(m.y1, y + Math.round(rand(rng, -0.25, 0.25) * rowStep));
          if (m.alpha(sx, sy) <= 120) continue;

          const px = (sx - (m.x0 + boxW / 2)) * scale;
          const py = midY + ((m.y0 + boxH / 2) - sy) * scale;
          const across = (px / (world / 2) + 1) / 2;
          const start = move.start + across * move.spread + rand(rng, 0, 0.06);

          // the hit comes up through the frame; the knocked line only lifts a
          // little, so the eye reads one thing pushing the other
          const from = [
            px + rand(rng, -move.sway, move.sway),
            py - move.lift * rand(rng, 0.7, 1.15),
            rand(rng, -0.35, 0.35),
          ];

          builder.add({
            p: [px, py, rand(rng, -0.02, 0.02)],
            q: [0, 0, 0, 1],
            sp: from,
            sq: [rand(rng, -1, 1), rand(rng, -1, 1), rand(rng, -1, 1), rand(rng, 0.2, 1)],
            s: cardW,
            c: ramp(['#ff5f92', '#ffb36b', '#ffe9a8'], across),
            start,
            span: move.span * rand(rng, 0.85, 1.1),
            seed: rng(),
            arc: rand(rng, 0.02, 0.08),
            m: 1,
            phrase: 0,
            shade: 0.8 + 0.25 * Math.sin(across * 6.2),
          });
        }
      }
    });

    return builder.pack();
  },
};
