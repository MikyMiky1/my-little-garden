/**
 * The garden. One line per flower.
 *
 * To plant a new one: copy `_template.js`, give it an id, a name and a colour,
 * then add one line below. Nothing in the renderer, the page or the shaders
 * needs to change.
 *
 * `load` is lazy: the module is only fetched when the flower is picked, so the
 * page opens on the first flower and the other twenty cost nothing until asked.
 */
export const FLOWERS = [
  { id: 'rose', name: 'Rose', note: 'one sentence, every language', accent: '#ff5f92', load: () => import('./rose.js') },
  { id: 'openrose', name: 'Open Rose', note: 'the same rose, wide open', accent: '#ff8fb0', load: () => import('./openrose.js') },
  { id: 'spiderlily', name: 'Spider Lily', note: 'higanbana, threads of red', accent: '#ff3b3b', load: () => import('./spiderlily.js') },
  { id: 'sunflower', name: 'Sunflower', note: 'a spiral of seeds, a ring of rays', accent: '#ffb347', load: () => import('./sunflower.js') },
  { id: 'sakura', name: 'Cherry Blossom', note: 'five notches, petals on the wind', accent: '#ffc3d6', load: () => import('./sakura.js') },
  { id: 'tulip', name: 'Tulip', note: 'a cup that opens at the top', accent: '#ff5a4e', load: () => import('./tulip.js') },
  { id: 'iris', name: 'Iris', note: 'three falls, three standards', accent: '#8b6cff', load: () => import('./iris.js') },
  { id: 'dandelion', name: 'Dandelion', note: 'a clock of seeds, waiting for wind', accent: '#f2f0e4', load: () => import('./dandelion.js') },
  { id: 'waterlily', name: 'Water Lily', note: 'opening on still water', accent: '#7fe7d4', load: () => import('./waterlily.js') },
  { id: 'orchid', name: 'Orchid', note: 'one lip, two wings', accent: '#ff5fc0', load: () => import('./orchid.js') },
  { id: 'lavender', name: 'Lavender', note: 'a spire of small bells', accent: '#b28bff', load: () => import('./lavender.js') },
  { id: 'poppy', name: 'Poppy', note: 'four petals and a dark heart', accent: '#ff3d2e', load: () => import('./poppy.js') },
  { id: 'birdofparadise', name: 'Bird of Paradise', note: 'a crane, mid-step', accent: '#ff8a1e', load: () => import('./birdofparadise.js') },
  { id: 'moonflower', name: 'Moonflower', note: 'it opens after dark', accent: '#dfe8ff', load: () => import('./moonflower.js') },
  { id: 'protea', name: 'Protea', note: 'a spiral of bracts', accent: '#ff7a6b', load: () => import('./protea.js') },
  { id: 'wisteria', name: 'Wisteria', note: 'hanging in racemes', accent: '#c3a6ff', load: () => import('./wisteria.js') },
  { id: 'hibiscus', name: 'Hibiscus', note: 'five wide petals, one long column', accent: '#ff2d55', load: () => import('./hibiscus.js') },
  { id: 'passionflower', name: 'Passionflower', note: 'a crown of filaments', accent: '#b06cff', load: () => import('./passionflower.js') },
  { id: 'anemone', name: 'Anemone', note: 'a hundred arms in the current', accent: '#4fe0b0', load: () => import('./anemone.js') },
  { id: 'bluebell', name: 'Bluebell', note: 'bells along an arching stem', accent: '#6f8cff', load: () => import('./bluebell.js') },
  { id: 'cactusflower', name: 'Cactus Flower', note: 'spines first, then a crown', accent: '#a8ff6a', load: () => import('./cactusflower.js') },
  { id: 'crystal', name: 'Glass Flower', note: 'shards catching light', accent: '#8ff0ff', load: () => import('./crystal.js') },
  { id: 'ember', name: 'Ember', note: 'a flower made of fire', accent: '#ff8a3d', load: () => import('./ember.js') },
];

export const ORDER = FLOWERS.map((f) => f.id);

export const REGISTRY = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));

/* ---------------------------------------------------------------------------
 * The catalog species.
 *
 * These are not hand-written modules: each one is a data entry in
 * src/species/catalog.js, built by one of the twenty archetypes. They load
 * through the same lazy `load` hook as a hand-built flower, so the garden, the
 * hud and the renderer treat them identically.
 */
import { SPECIES, ARCH_META } from '../species/catalog.js';
import { palette } from '../species/palettes.js';

const catalog = SPECIES.map((entry) => {
  const meta = ARCH_META[entry.arch];
  return {
    id: entry.id,
    name: entry.name,
    note: `${meta.label} · ${meta.note}`,
    accent: palette(entry.palette).stops[2],
    group: 'catalog',
    arch: entry.arch,
    ...(entry.view ? { view: entry.view } : {}),
    load: () => import('../species/species-flower.js').then((m) => ({ default: m.makeSpeciesFlower(entry) })),
  };
});

FLOWERS.push(...catalog);
ORDER.push(...catalog.map((f) => f.id));
for (const entry of catalog) REGISTRY[entry.id] = entry;

/* ---------------------------------------------------------------------------
 * 101. The credits: not a flower, not a species, and last in the deck so its
 * number is 101 and not the number of the slot it happens to sit in.
 */
const credits = {
  id: 'credits',
  name: 'MikyMikx',
  note: 'the credits',
  accent: '#ffd166',
  load: () => import('./credits.js'),
};
FLOWERS.push(credits);
ORDER.push(credits.id);
REGISTRY[credits.id] = credits;
