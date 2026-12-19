import { CardBuilder } from './cards.js';
import { sculpt } from './shapes.js';

/**
 * A flower, with the boring parts filled in.
 *
 * Every flower in the garden ends up as the same object: an id, a name, a line
 * under the name, the line it closes on, a length, four stages, the phrases it
 * is made of, and a build step that returns packed cards.
 *
 * Writing that object by hand twenty times meant twenty chances to forget a
 * field or to pass the wrong phrase count to the cards. A flower now declares
 * only what makes it that flower: `sculpt(s, { quality })` receives a builder
 * already wired to its own phrases, its own random seed and the device's card
 * budget, and everything else comes from here.
 */

export const STAGES = [
  { id: 'bud', label: 'bud', from: 0, to: 0.18 },
  { id: 'stem', label: 'stem', from: 0.18, to: 0.36 },
  { id: 'bloom', label: 'bloom', from: 0.36, to: 0.8 },
  { id: 'quote', label: 'quote', from: 0.8, to: 1 },
];

export function defineFlower(spec) {
  if (!spec.id) throw new Error('a flower needs an id');
  if (!spec.sculpt && !spec.build) throw new Error(`${spec.id} has no sculpt step`);

  const phrases = spec.phrases || [];
  const stages = spec.stages || STAGES;

  return {
    ...spec,
    phrases,
    stages,
    duration: spec.duration || 21,

    build({ atlas, rng, quality, phrases: given }) {
      // a flower written against the kit gets a builder and a sculpt for free
      if (spec.sculpt) {
        const builder = new CardBuilder();
        const s = sculpt(builder, {
          rnd: rng,
          atlas,
          phraseCount: phrases.length,
          origin: spec.origin || [0, 0, 0],
          cardScale: quality.cardScale,
        });
        spec.sculpt(s, { quality, atlas, rng });
        return builder.pack();
      }
      // a flower that builds its own cards keeps its own way of doing it
      return spec.build({ atlas, rng, quality, phrases: given || phrases });
    },
  };
}
