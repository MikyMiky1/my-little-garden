import * as A from './archetypes-a.js';
import * as B from './archetypes-b.js';
import { normalizeSpecies } from './catalog.js';
import { palette } from './palettes.js';
import { rand } from '../core/rng.js';

/**
 * The dispatcher.
 *
 * A species names an archetype; the archetype decides how its numbers become a
 * plant. Twenty structural systems, one entry each, no parameter fallbacks: an
 * unknown archetype is an error, not a default.
 */
const ARCHETYPES = {
  A1: A.A1,
  A2: A.A2,
  A3: A.A3,
  A4: A.A4,
  A5: A.A5,
  A6: A.A6,
  A7: A.A7,
  A8: A.A8,
  A9: A.A9,
  A10: A.A10,
  A11: B.A11,
  A12: B.A12,
  A13: B.A13,
  A14: B.A14,
  A15: B.A15,
  A16: B.A16,
  A17: B.A17,
  A18: B.A18,
  A19: B.A19,
  A20: B.A20,
};

export const ARCHETYPE_NAMES = Object.keys(ARCHETYPES);

export function buildSpecies(s, species, ctx = {}) {
  const sp = normalizeSpecies(species);
  const build = ARCHETYPES[sp.arch];
  if (!build) throw new Error(`no archetype for ${sp.arch}`);
  const rng = ctx.rng || s.rnd;
  // one seeded draw decides this instance's size, so it is the same on every
  // load and still not the midpoint of the range for every species
  const k = rand(rng, sp.scale[0], sp.scale[1]);
  build(s, sp, { ...ctx, rng, pal: palette(sp.palette), k });
  return sp;
}
