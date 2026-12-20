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
 * One face per letter. The eight letters of the name are set in eight
 * different faces, picked so the word reads as a hand-set sign rather than a
 * word processor: a bouncy script, a swash, a fat rounded one, a techno one.
 * Each is a latin subset of a face the garden already ships (see the @font-face
 * block in index.html).
 */
const FACES = [
  'Credits1', // M - Grandstander
  'Credits2', // i - Gluten
  'Credits3', // k - Sansita Swashed
  'Credits4', // y - Baloo Da 2
  'Credits5', // M - Tektur
  'Credits6', // i - Anybody
  'Credits7', // k - Phudu
  'Credits8', // x - Comfortaa
];

const AT = 0.62; // the block sits a little above the middle of the frame
const WORLD = 2.3; // the block spans this across
const CAP = 150; // the cap height every letter is normalised to, in mask pixels
const TRACKING = 0.03; // between letters, as a fraction of a cap height

export default {
  id: 'credits',
  name: 'MikyMikx',
  subtitle: 'the credits',
  quote: '',
  duration: 9,
  seed: 0x6d696b79,
  own: true,
  bare: true, // no stage words: this is not a flower
  typeface: 'Credits1',
  typefaces: ['Credits2', 'Credits3', 'Credits4', 'Credits5', 'Credits6', 'Credits7', 'Credits8'],

  stages: [
    { id: 'write', label: 'write', from: 0, to: 0.62 },
    { id: 'hold', label: 'hold', from: 0.62, to: 0.86 },
    { id: 'settle', label: 'settle', from: 0.86, to: 0.95 },
    { id: 'name', label: 'name', from: 0.95, to: 1 },
  ],

  // one dot per card: the name is the arrangement, so the card has nothing to say
  phrases: [{ lang: 'name', text: '\u2022' }],

  mood: { background: '#0a0509', bloomStrength: 0.78, bloomRadius: 0.7, bloomThreshold: 0.42 },
  field: { light: [0.45, 0.68, 0.6], rim: 0.34, keyLow: 0.52, wind: 0.004, sway: 0.002 },

  build({ quality }) {
    const rng = mulberry32(0x6d696b79);
    const builder = new CardBuilder();

    /* -------------------------------------------------------------- the lines */

    // Each line is composed letter by letter, each letter in its own face at a
    // size normalised to the same cap height, so eight faces with eight sets of
    // metrics still sit on one baseline. The line is then read back as a mask
    // and a card is put at every point of ink.
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    function composeLine(text, first) {
      // measure first: every letter at CAP, plus tracking
      let total = 0;
      const widths = [];
      for (let i = 0; i < text.length; i++) {
        const face = FACES[(first + i) % FACES.length];
        ctx.font = `600 100px "${face}", sans-serif`;
        const cap = ctx.measureText('H').actualBoundingBoxAscent || 70;
        const size = (CAP / cap) * 100;
        ctx.font = `600 ${size}px "${face}", sans-serif`;
        const w = ctx.measureText(text[i]).width;
        widths.push({ face, size, w });
        total += w + CAP * TRACKING;
      }
      const pad = CAP * 0.5;
      const w = Math.ceil(total + pad * 2);
      const h = Math.ceil(CAP * 2.4);
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      const baseline = h * 0.5 + CAP * 0.5;
      let pen = pad;
      const spans = [];
      for (let i = 0; i < text.length; i++) {
        const { face, size, w: lw } = widths[i];
        ctx.font = `600 ${size}px "${face}", sans-serif`;
        ctx.fillText(text[i], pen, baseline);
        spans.push([pen, pen + lw]);
        pen += lw + CAP * TRACKING;
      }
      const data = ctx.getImageData(0, 0, w, h).data;
      const alpha = (x, y) => data[((y * w + x) * 4) + 3] || 0;
      // the ink's own top and bottom: the canvases are padded, and stacking
      // them by their height would leave a gap that is not in the type
      let y0 = h;
      let y1 = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (alpha(x, y) <= 120) continue;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
      return { alpha, w, h, spans, y0, y1 };
    }

    // both lines composed first, so the pair can be centred as one block
    const composed = LINES.map((text, line) => ({ text, line, ...composeLine(text, line * 4) }));
    const scale = WORLD / Math.max(...composed.map((c) => c.w));
    const heights = composed.map((c) => (c.y1 - c.y0) * scale);
    const lineGap = CAP * 0.1 * scale;   // one wordmark, not two objects
    const blockH = heights[0] + lineGap + heights[1];

    const rows = quality.small ? 26 : 32;
    const letters = LINES.join('').length;

    composed.forEach((c, line) => {
      const midLineY = line === 0
        ? AT + (blockH / 2 - heights[0] / 2)
        : AT - (blockH / 2 - heights[1] / 2);
      const inkMid = (c.y0 + c.y1) / 2;
      const rowWorld = heights[line] / rows;
      const cardW = rowWorld * 4 * 1.35;
      const colStep = Math.max(1, Math.round((cardW * 0.032) / scale));
      const rowStep = Math.max(1, Math.round((c.y1 - c.y0) / rows));

      // where each letter starts and ends, as a fraction of the line: the
      // write-on runs through the letters in reading order
      const letterAt = (x) => {
        for (let i = 0; i < c.spans.length; i++) {
          if (x >= c.spans[i][0] && x <= c.spans[i][1]) return i;
        }
        return x < c.spans[0][0] ? 0 : c.spans.length - 1;
      };

      for (let y = c.y0; y <= c.y1; y += rowStep) {
        for (let x = 0; x < c.w; x += colStep) {
          const sx = Math.min(c.w - 1, x + Math.round(rand(rng, -0.25, 0.25) * colStep));
          const sy = Math.min(c.h - 1, y + Math.round(rand(rng, -0.25, 0.25) * rowStep));
          if (c.alpha(sx, sy) <= 120) continue;

          const px = (sx - c.w / 2) * scale;
          const py = midLineY + (inkMid - sy) * scale;
          const across = (px / (WORLD / 2) + 1) / 2;

          // the pen runs left to right across both lines, letter by letter
          const letter = letterAt(sx);
          const withinLetter = (sx - c.spans[letter][0]) / Math.max(1, c.spans[letter][1] - c.spans[letter][0]);
          const order = (line * c.spans.length + letter) / letters;
          const start = 0.03 + order * 0.52 + withinLetter * 0.05 + rand(rng, 0, 0.02);

          // it arrives from just behind the pen, so the stroke reads as written
          const from = [px - 0.16 * rand(rng, 0.6, 1.2), py + 0.05 * rand(rng, -1, 1), rand(rng, -0.12, 0.12)];

          builder.add({
            p: [px, py, rand(rng, -0.02, 0.02)],
            q: [0, 0, 0, 1],
            sp: from,
            sq: [0, 0, 0, 1],
            s: cardW,
            c: ramp(['#ff5f92', '#ffb36b', '#ffe9a8'], across),
            start,
            span: 0.16,
            seed: rng(),
            arc: rand(rng, 0.005, 0.03),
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
