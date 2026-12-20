import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { mulberry32 } from '../core/rng.js';
import { voices, VOICES } from '../core/phrases.js';
import { STAGES } from '../core/flower.js';
import { palette } from './palettes.js';
import { buildSpecies } from './build.js';
import { normalizeSpecies } from './catalog.js';
import { seedOf } from './seed.js';

export { seedOf };

/**
 * A catalog entry, wearing the same shape as a hand-built flower so the garden,
 * the hud and the renderer do not need to know the difference.
 *
 * Everything that varies between species comes from the catalog; the per
 * instance variation (size, petal jitter, angles) is drawn from a seed derived
 * from the id, so a species grows the same way on every load and two species
 * never share a random walk.
 */

const QUOTES = [
  'Nothing here was drawn. It was all decided by numbers and then grown.',
  'The same sentence, arranged differently, is a different flower.',
  'Every one of these is a way of holding the same three words.',
  'Shape first. The colour is only what it settled on.',
  'A garden is a set of decisions about where things stop.',
  'It is the arrangement that makes it a flower, not the petal.',
];

const MOODS = {
  red: { background: '#0a0407', bloomStrength: 0.62, bloomThreshold: 0.5 },
  pink: { background: '#0b0509', bloomStrength: 0.68, bloomThreshold: 0.5 },
  orange: { background: '#0a0604', bloomStrength: 0.58, bloomThreshold: 0.52 },
  gold: { background: '#0a0703', bloomStrength: 0.55, bloomThreshold: 0.55 },
  yellow: { background: '#090803', bloomStrength: 0.6, bloomThreshold: 0.52 },
  green: { background: '#040804', bloomStrength: 0.56, bloomThreshold: 0.54 },
  teal: { background: '#03080a', bloomStrength: 0.66, bloomThreshold: 0.5 },
  blue: { background: '#04060c', bloomStrength: 0.7, bloomThreshold: 0.48 },
  violet: { background: '#06050c', bloomStrength: 0.7, bloomThreshold: 0.48 },
  neutral: { background: '#07070a', bloomStrength: 0.5, bloomThreshold: 0.56 },
};

export function makeSpeciesFlower(entry) {
  const sp = normalizeSpecies(entry);
  const pal = palette(sp.palette);
  const seed = seedOf(sp.id);
  const mood = MOODS[pal.family] || MOODS.pink;

  return {
    id: sp.id,
    name: sp.name,
    subtitle: `${sp.archLabel.toLowerCase()} · ${sp.note}`,
    quote: QUOTES[seed % QUOTES.length],
    duration: 20 + (seed % 4),
    stages: STAGES,
    seed,
    accent: pal.stops[2],
    phrases: voices(),
    arch: sp.arch,
    archLabel: sp.archLabel,
    species: sp,

    mood: { ...mood, bloomRadius: 0.6 },
    field: {
      light: [0.35, 0.72, 0.6],
      rim: 0.24,
      keyLow: 0.56,
      wind: 0.008 + (seed % 5) * 0.002,
      sway: 0.004,
    },

    build({ atlas, rng, quality }) {
      // Every flower carries at least twenty thousand sentences. The count is
      // set by the grid's resolution, not by adding parts: build once, then
      // rebuild at the resolution that lands on the floor. Same seed, same
      // flower, only finer. A species that comes out far over is coarsened back
      // down, so nothing runs away with the frame budget.
      const FLOOR = 20000;
      const CEILING = 30000;
      const attempt = (density) => {
        const builder = new CardBuilder();
        const s = sculpt(builder, {
          rnd: rng || mulberry32(seed),
          atlas,
          phraseCount: VOICES.length,
          origin: [0, 0.5, 0],
          cardScale: quality.cardScale,
          density,
        });
        buildSpecies(s, sp, { rng: s.rnd, quality, density });
        return builder.pack();
      };

      let density = 1;
      let data = attempt(density);
      // the card count runs with the density but not quite in step with it, so
      // a correction from one build lands close and the next lands closer. A
      // species whose parts are mostly fixed (a clock of seeds, a drumstick)
      // moves less per pass than the correction expects, so it is given room to
      // converge rather than being left a few hundred cards short of the floor.
      for (let pass = 0; pass < 9; pass++) {
        const aim = data.count < FLOOR ? FLOOR * 1.03 : data.count > CEILING ? CEILING : null;
        if (aim === null) break;
        density = Math.min(400, Math.max(0.06, density * (aim / data.count)));
        data = attempt(density);
      }
      return data;
    },
  };
}
