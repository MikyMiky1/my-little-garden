import { CardBuilder } from '../core/cards.js';
import { sculpt } from '../core/shapes.js';
import { mulberry32 } from '../core/rng.js';
import { sample } from '../core/phrases.js';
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
    phrases: sample(24),
    arch: sp.arch,
    archLabel: sp.archLabel,
    species: sp,

    mood: { ...mood, bloomRadius: 0.6 },
    field: {
      light: [0.35, 0.72, 0.6],
      rim: 0.24,
      keyLow: 0.42,
      wind: 0.008 + (seed % 5) * 0.002,
      sway: 0.004,
    },

    build({ atlas, rng, quality }) {
      // Heavy species are held to a card budget by coarsening the grid, not by
      // dropping parts: build once at full detail, and if that is over budget,
      // build again with the resolution scaled to fit. Same seed, same flower.
      const BUDGET = 9000;
      const attempt = (density) => {
        const builder = new CardBuilder();
        const s = sculpt(builder, {
          rnd: rng || mulberry32(seed),
          atlas,
          phraseCount: 24,
          origin: [0, 0.5, 0],
          cardScale: quality.cardScale,
          density,
        });
        buildSpecies(s, sp, { rng: s.rnd, quality, density });
        return builder.pack();
      };

      let data = attempt(1);
      for (let pass = 0; pass < 2 && data.count > BUDGET * 1.05; pass++) {
        data = attempt(Math.max(0.08, (BUDGET / data.count) * 0.92));
      }
      return data;
    },
  };
}
