import * as THREE from 'three';
import { CardBuilder, quatFromBasis, randomQuat, mulberry32 } from '../cards.js';

/**
 * Copy this file to `dahlia.js` (or whatever you are planting), change the
 * fields below, and add one line to `src/flowers/index.js`. That is the whole
 * procedure: nothing in the renderer, the shader or the page needs to change.
 *
 * What a flower has to provide:
 *
 *   id        unique, matches the file name and the URL hash
 *   name      what the switcher shows
 *   subtitle  one line under the name
 *   quote     the line that fades in at the end
 *   duration  seconds for the whole performance
 *   stages    four windows between 0 and 1: bud, stem, bloom, quote
 *   phrases   [{ lang, text }] - the words every card is a copy of
 *   build()   returns b.pack() from a CardBuilder
 *
 * build() is where the shape lives. A card needs:
 *
 *   p, q      where it ends up and how it is turned
 *   sp, sq    where it comes from (the bud) and how it was turned there
 *   s         card width in world units
 *   c         colour (THREE.Color)
 *   start     the 0..1 progress point where this card begins its move
 *   span      how much progress the move takes
 *   seed      0..1 random, used for shimmer and stagger
 *   arc       how much it rises on the way
 *   mode      0 = arrives with the bud, 1 = grows on its own (stem, leaves)
 *   phrase    index into phrases
 */

const PHRASES = [
  ['English', 'I love you'],
  ['Arabic', 'أحبك'],
  ['Spanish', 'Te quiero'],
  ['French', "Je t'aime"],
  ['German', 'Ich liebe dich'],
  ['Italian', 'Ti amo'],
  ['Japanese', '愛してる'],
  ['Korean', '사랑해'],
];

const PETALS = 9;
const ROWS = 18;
const COLS = 7;

export default {
  id: 'template',
  name: 'Template',
  subtitle: 'copy this file to plant a new flower',
  quote: 'Replace this line with the one your flower ends on.',
  duration: 20,

  stages: [
    { id: 'bud', label: 'bud', from: 0.0, to: 0.18 },
    { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
    { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
    { id: 'quote', label: 'quote', from: 0.8, to: 1.0 },
  ],

  phrases: PHRASES.map(([lang, text]) => ({ lang, text })),

  build() {
    const rnd = mulberry32(7);
    const b = new CardBuilder();
    const petalColor = new THREE.Color('#7fb6ff');
    const petalTip = new THREE.Color('#d9e9ff');
    const center = new THREE.Vector3(0, 0, 0);

    for (let p = 0; p < PETALS; p++) {
      const azimuth = (p / PETALS) * Math.PI * 2;
      const tilt = 0.9;

      for (let iy = 0; iy < ROWS; iy++) {
        for (let ix = 0; ix < COLS; ix++) {
          const s = Math.min(1, 0.15 + ((iy + 0.5 + (rnd() - 0.5) * 0.8) / ROWS) * 0.85);
          const t = ((ix + 0.5 + (rnd() - 0.5) * 0.8) / COLS) * 2 - 1;

          // a flat, slightly cupped blade
          const w = 0.26 * Math.pow(Math.sin(Math.PI * s), 0.4);
          const local = [t * w, s * 0.7, -0.08 * t * t];

          const ct = Math.cos(tilt);
          const st = Math.sin(tilt);
          const y = local[1] * ct - local[2] * st;
          const z = local[1] * st + local[2] * ct;

          const point = [
            local[0] * Math.cos(azimuth) + z * Math.sin(azimuth),
            y,
            -local[0] * Math.sin(azimuth) + z * Math.cos(azimuth),
          ];

          const q = quatFromBasis(
            new THREE.Vector3(-Math.sin(azimuth), 0, Math.cos(azimuth)),
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(Math.cos(azimuth), 0, Math.sin(azimuth)),
          );

          b.add({
            p: point,
            q,
            sp: [center.x + (rnd() - 0.5) * 0.2, center.y + (rnd() - 0.5) * 0.2, center.z + (rnd() - 0.5) * 0.2],
            sq: randomQuat(rnd),
            s: 0.055,
            c: petalColor.clone().lerp(petalTip, s * 0.8 + rnd() * 0.2),
            start: 0.36 + rnd() * 0.2,
            span: 0.22,
            seed: rnd(),
            arc: 0.04,
            phrase: Math.floor(rnd() * PHRASES.length),
          });
        }
      }
    }

    return b.pack();
  },
};
