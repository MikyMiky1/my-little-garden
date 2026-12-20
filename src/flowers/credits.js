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
  // face, skew (synthetic italic), weight (synthetic bold), tracking
  { face: 'Credits1', skew: 0, bold: 0 },      // M - Big Shoulders, very condensed
  { face: 'Credits2', skew: -0.16, bold: 0 },  // i - Sansita Swashed, swash script
  { face: 'Credits3', skew: 0, bold: 0.03 },   // k - Tektur, square techno
  { face: 'Credits4', skew: 0, bold: 0 },      // y - Baloo Da 2, fat rounded
  { face: 'Credits5', skew: 0, bold: 0 },      // M - MuseoModerno, wide geometric
  { face: 'Credits6', skew: 0.18, bold: 0 },   // i - Anybody, expanded and leaning
  { face: 'Credits7', skew: -0.1, bold: 0.02 },// k - Grandstander, bouncy display
  { face: 'Credits8', skew: 0, bold: 0 },      // x - Comfortaa, rounded geometric
];

const AT = 0.62; // the block sits a little above the middle of the frame
const WORLD = 2.3; // the block spans this across
const CAP = 150; // the cap height every letter is normalised to, in mask pixels
const TRACKING = 0.06; // between letters, as a fraction of a cap height
const GAP = 0.42; // between the two lines: enough for the y to clear the M below
// Measured against the render at 390 px: the lower line is further from the
// camera, so it comes out smaller and nearer the middle of the frame. These
// put the two Ms in one column with the same height. LIFT sizes the line,
// LIFT_Y stretches it a touch more vertically, SHIFT slides it back out.
const LIFT = 1.084;
const LIFT_Y = 1.077;
const SHIFT = 0.022;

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

    /* ------------------------------------------------------------- the letters */

    // Both lines are composed into canvases of the same size, on the same
    // baseline, with the same left edge, and the leading M of each line is
    // scaled into the same box. That is what puts the two Ms in one column,
    // one above the other, whatever their faces do with their own metrics.
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const PAD = CAP * 0.5;
    const M_BOX = CAP * 1.02;

    const measure = (text, first) => {
      const glyphs = [];
      for (let i = 0; i < text.length; i++) {
        const style = FACES[(first + i) % FACES.length];
        ctx.font = `600 100px "${style.face}", sans-serif`;
        const cap = ctx.measureText('H').actualBoundingBoxAscent || 70;
        const size = (CAP / cap) * 100;
        ctx.font = `600 ${size}px "${style.face}", sans-serif`;
        const m = ctx.measureText(text[i]);
        glyphs.push({
          ch: text[i],
          style,
          size,
          w: m.width,
          left: m.actualBoundingBoxLeft,
          right: m.actualBoundingBoxRight,
          up: m.actualBoundingBoxAscent,
          down: m.actualBoundingBoxDescent,
        });
      }
      return glyphs;
    };

    const lines = LINES.map((text, line) => ({ text, line, glyphs: measure(text, line * 4) }));

    // one width for both canvases, so the two Ms share a left edge
    let widest = 0;
    for (const l of lines) {
      let w = M_BOX;
      for (let i = 1; i < l.glyphs.length; i++) w += l.glyphs[i].w + CAP * TRACKING;
      l.width = w;
      if (w > widest) widest = w;
    }
    const W = Math.ceil(widest + PAD * 2);
    const H = Math.ceil(CAP * 2.4);
    const baseline = H * 0.5 + CAP * 0.5;

    function compose(line) {
      canvas.width = W;
      canvas.height = H;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      let pen = PAD;
      const spans = [];
      line.glyphs.forEach((g, i) => {
        ctx.save();
        if (i === 0) {
          // The M of each line, scaled into the same box. The anchor is set so
          // the glyph's ink, not its advance, lands on [pen, pen + M_BOX] and
          // on [baseline - CAP, baseline]: every face carries its own side
          // bearing and descent, and anchoring on the pen alone leaves the two
          // Ms a few pixels apart even when the boxes match.
          // the ink is as wide as the two bearings put together, not as wide
          // as their difference: that is what makes the M fill the box
          const sx = M_BOX / Math.max(1, g.right + g.left);
          const sy = CAP / Math.max(1, g.up + g.down);
          ctx.translate(pen, baseline);
          ctx.scale(sx, sy);
          ctx.font = `600 ${g.size}px "${g.style.face}", sans-serif`;
          if (g.style.bold) {
            ctx.lineWidth = g.size * g.style.bold;
            ctx.strokeStyle = '#fff';
            ctx.strokeText(g.ch, g.left, -g.down);
          }
          ctx.fillText(g.ch, g.left, -g.down);
          ctx.restore();
          spans.push([pen, pen + M_BOX]);
          pen += M_BOX + CAP * TRACKING;
          return;
        }
        ctx.transform(1, 0, g.style.skew, 1, 0, 0);
        ctx.font = `600 ${g.size}px "${g.style.face}", sans-serif`;
        if (g.style.bold) {
          ctx.lineWidth = g.size * g.style.bold;
          ctx.strokeStyle = '#fff';
          ctx.strokeText(g.ch, pen, baseline);
        }
        ctx.fillText(g.ch, pen, baseline);
        ctx.restore();
        spans.push([pen, pen + g.w]);
        pen += g.w + CAP * TRACKING;
      });

      const data = ctx.getImageData(0, 0, W, H).data;
      return { alpha: (x, y) => data[((y * W + x) * 4) + 3] || 0, spans };
    }

    const composed = lines.map((l) => ({ ...l, ...compose(l) }));
    const scale = WORLD / W;
    const lineStep = (CAP + CAP * GAP) * scale;
    const rows = quality.small ? 26 : 32;
    const letters = LINES.join('').length;

    composed.forEach((c) => {
      const midLineY = AT + (c.line === 0 ? lineStep / 2 : -lineStep / 2);
      const rowWorld = (CAP * scale) / rows;
      const cardW = rowWorld * 4 * 1.35;
      const colStep = Math.max(1, Math.round((cardW * 0.032) / scale));
      const rowStep = Math.max(1, Math.round(CAP / rows));

      const letterAt = (x) => {
        for (let i = 0; i < c.spans.length; i++) if (x >= c.spans[i][0] && x <= c.spans[i][1]) return i;
        return x < c.spans[0][0] ? 0 : c.spans.length - 1;
      };

      for (let y = 0; y < H; y += rowStep) {
        for (let x = 0; x < W; x += colStep) {
          // The Ms keep the grid exactly: they are the two letters that have to
          // line up, and the scatter every other letter gets would move their
          // edges by a dot's width against each other.
          const onM = c.spans.length > 0 && x >= c.spans[0][0] && x <= c.spans[0][1];
          // the draw is taken either way, so the rest of the word keeps the
          // scatter it had before the Ms were pinned
          const jx = Math.round(rand(rng, -0.25, 0.25) * colStep);
          const jy = Math.round(rand(rng, -0.25, 0.25) * rowStep);
          const sx = Math.min(W - 1, x + (onM ? 0 : jx));
          const sy = Math.min(H - 1, y + (onM ? 0 : jy));
          if (c.alpha(sx, sy) <= (onM ? 40 : 120)) continue;

          // The block is looked at from above, so the lower line sits further
          // from the camera and comes out both smaller and nearer the middle of
          // the frame. The second line is drawn LIFT times bigger in the world
          // so that it lands the same size and in the same column on screen.
          // LIFT was measured at 390 px against the render: the lower M's left
          // edge sat 10 px inside the upper one before it.
          const lift = c.line === 0 ? 1 : LIFT;
          const liftY = c.line === 0 ? 1 : LIFT_Y;
          const nudge = c.line === 0 ? 0 : SHIFT;
          const px = (sx - W / 2) * scale * lift + nudge;
          const py = midLineY + (H / 2 - sy) * scale * liftY;
          const across = (px / (WORLD / 2) + 1) / 2;

          const letter = letterAt(sx);
          const withinLetter = (sx - c.spans[letter][0]) / Math.max(1, c.spans[letter][1] - c.spans[letter][0]);
          // the two Ms are the first letter of their line: they are written
          // together, and the rest follows in reading order
          const order = letter === 0 ? 0 : (c.line * c.spans.length + letter) / letters;
          const start = 0.03 + order * 0.52 + withinLetter * 0.05 + rand(rng, 0, 0.02);

          const from = [px - 0.16 * rand(rng, 0.6, 1.2), py + 0.05 * rand(rng, -1, 1), rand(rng, -0.12, 0.12)];

          builder.add({
            p: [px, py, rand(rng, -0.02, 0.02)],
            q: [0, 0, 0, 1],
            sp: from,
            sq: [0, 0, 0, 1],
            s: cardW * lift,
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
