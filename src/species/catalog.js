/**
 * The species catalog: 77 species across 20 structural archetypes.
 *
 * An archetype is a structural system, not a parameter preset. It owns its petal
 * or bract anatomy, its centre or inflorescence construction, its stem and leaf
 * habit, and its bloom habit. Within an archetype every pair of species differs
 * in at least two structural fields (see `s`, the archetype's own block);
 * palette, scale and rotation are variation axes and are never counted.
 *
 * Every field here is read by `src/species/archetypes.js`. Nothing is decorative.
 *
 * Columns per entry:
 *   id, name, arch, palette
 *   bloom   single | spray | spike | hanging | mat | clock
 *   stage   bud | open | spent      (which stage the performance grows to)
 *   petal   { shape, count:[min,max], layers, curl, twist }
 *   centre  { type, size }          type: disc | dome | cluster | stamens | seedhead | none
 *   stem    { form, leaves, leaf }  form: erect | arching | zigzag | trailing | none
 *   s       the archetype's own structural block (documented per archetype)
 */

export const ARCH = {
  A1: 'Composite disc + ray florets',
  A2: 'Spherical filament puff',
  A3: 'Pendant fused trumpet',
  A4: 'Orchid: lip + column',
  A5: 'Iris: three falls + three standards',
  A6: 'Papery crinkled cup',
  A7: 'Vertical spike of small blooms',
  A8: 'Pendant bells',
  A9: 'Umbel of tiny florets',
  A10: 'Stamen boss, no petals',
  A11: 'Globe of overlapping bracts',
  A12: 'Spadix + spathe',
  A13: 'Capitulum of tubular florets only',
  A14: 'Vertical column of bracts with florets',
  A15: 'Succulent rosette + scape',
  A16: 'Leafless scape of tepals in two whorls',
  A17: 'Pompom of imbricate petals',
  A18: 'Star of wide tepals',
  A19: 'Verticillaster tiers',
  A20: 'Pappus seed clock',
};

export const SPECIES = [
  /* ------------------------------------------- A1 composite disc + rays (5) */
  {
    id: 'sunflower-disc', name: 'Sunflower', arch: 'A1', palette: 'amber',
    bloom: 'single', stage: 'open', scale: [1.15, 1.4], height: 1.0,
    petal: { shape: 'lance', count: [20, 24], layers: 2, curl: 0.2, twist: 0.03 },
    centre: { type: 'disc', size: 0.24 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { rayRings: 2, discForm: 'flat', rayLen: 1.0, nod: 0.16 },
  },
  {
    id: 'oxeye', name: 'Oxeye Daisy', arch: 'A1', palette: 'ash',
    bloom: 'single', stage: 'open', scale: [0.6, 0.8], height: 0.58,
    petal: { shape: 'lance', count: [12, 15], layers: 1, curl: 0.22, twist: 0.04 },
    centre: { type: 'disc', size: 0.1 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { rayRings: 1, discForm: 'flat', rayLen: 0.8, nod: 0.04 },
  },
  {
    id: 'gerbera', name: 'Gerbera', arch: 'A1', palette: 'coral',
    bloom: 'single', stage: 'open', scale: [0.7, 0.9], height: 0.72,
    petal: { shape: 'linear', count: [26, 30], layers: 2, curl: 0.2, twist: 0.16 },
    centre: { type: 'disc', size: 0.1 },
    stem: { form: 'erect', leaves: 0, leaf: 'blade' },
    s: { rayRings: 2, discForm: 'flat', rayLen: 1.45, nod: 0.08, rayWidth: 0.6 },
  },
  {
    id: 'echinacea', name: 'Purple Coneflower', arch: 'A1', palette: 'blush',
    bloom: 'single', stage: 'open', scale: [0.8, 1.0], height: 0.85,
    petal: { shape: 'spatulate', count: [11, 13], layers: 1, curl: 0.36, twist: 0.1 },
    centre: { type: 'dome', size: 0.13 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { rayRings: 1, discForm: 'cone', rayLen: 0.9, nod: 0.1, reflex: 0.55 },
  },
  {
    id: 'rudbeckia', name: 'Black-eyed Susan', arch: 'A1', palette: 'amber',
    bloom: 'single', stage: 'open', scale: [0.75, 0.95], height: 0.9,
    petal: { shape: 'lance', count: [12, 14], layers: 1, curl: 0.24, twist: 0.06 },
    centre: { type: 'disc', size: 0.2 },
    stem: { form: 'erect', leaves: 3, leaf: 'blade' },
    s: { rayRings: 1, discForm: 'cone', rayLen: 1.15, nod: 0.2, reflex: 0.62, rayWidth: 1.15 },
  },

  /* ------------------------------------------- A2 spherical filament puff (4) */
  {
    id: 'allium-globe', name: 'Allium', arch: 'A2', palette: 'violet',
    bloom: 'single', stage: 'open', scale: [0.8, 1.0], height: 1.1,
    petal: { shape: 'lance', count: [9, 11], layers: 2, curl: 0.25, twist: 0.04 },
    centre: { type: 'cluster', size: 0.08 },
    stem: { form: 'erect', leaves: 1, leaf: 'strap' },
    s: { puffForm: 'sphere', pedicel: 0.8, floretDrop: 0, tip: 'star' },
  },
  {
    id: 'garlic-chives', name: 'Garlic Chives', arch: 'A2', palette: 'ice',
    bloom: 'single', stage: 'open', scale: [0.55, 0.7], height: 0.6,
    petal: { shape: 'lance', count: [8, 9], layers: 1, curl: 0.3, twist: 0.06 },
    centre: { type: 'cluster', size: 0.05 },
    stem: { form: 'erect', leaves: 1, leaf: 'strap' },
    s: { puffForm: 'sphere', pedicel: 0.45, floretDrop: 0.35, tip: 'star' },
  },
  {
    id: 'nodding-onion', name: 'Nodding Onion', arch: 'A2', palette: 'blush',
    bloom: 'single', stage: 'open', scale: [0.6, 0.8], height: 0.7,
    petal: { shape: 'lance', count: [7, 8], layers: 1, curl: 0.2, twist: 0.1 },
    centre: { type: 'cluster', size: 0.05 },
    stem: { form: 'arching', leaves: 1, leaf: 'strap' },
    s: { puffForm: 'nodding-airy', pedicel: 1.1, floretDrop: 1.0, tip: 'dangling' },
  },
  {
    id: 'sea-onion', name: 'Sea Onion', arch: 'A2', palette: 'ash',
    bloom: 'single', stage: 'open', scale: [0.9, 1.15], height: 1.25,
    petal: { shape: 'linear', count: [6, 7], layers: 1, curl: 0.18, twist: 0.08 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 0, leaf: 'strap' },
    s: { puffForm: 'hemisphere', pedicel: 0.6, floretDrop: 0.2, tip: 'tubular' },
  },

  /* ------------------------------------------- A3 pendant fused trumpet (4) */
  {
    id: 'morning-glory', name: 'Morning Glory', arch: 'A3', palette: 'sky',
    bloom: 'single', stage: 'open', scale: [1.05, 1.25], height: 0.55,
    petal: { shape: 'orbicular', count: [5, 6], layers: 1, curl: 0.5, twist: 0.06 },
    centre: { type: 'stamens', size: 0.06 },
    stem: { form: 'trailing', leaves: 2, leaf: 'round' },
    s: { tube: 1.4, faceAngle: 'out', lobes: 5, twine: true },
  },
  {
    id: 'datura', name: 'Datura', arch: 'A3', palette: 'ice',
    bloom: 'single', stage: 'open', scale: [0.85, 1.1], height: 0.9,
    petal: { shape: 'lance', count: [6, 7], layers: 2, curl: 0.4, twist: 0.1 },
    centre: { type: 'stamens', size: 0.05 },
    stem: { form: 'zigzag', leaves: 3, leaf: 'round' },
    s: { tube: 3.0, faceAngle: 'down', lobes: 5, twine: false },
  },
  {
    id: 'petunia', name: 'Petunia', arch: 'A3', palette: 'plum',
    bloom: 'spray', stage: 'open', scale: [1.0, 1.2], height: 0.5,
    petal: { shape: 'spatulate', count: [5, 6], layers: 1, curl: 0.46, twist: 0.08 },
    centre: { type: 'stamens', size: 0.04 },
    stem: { form: 'trailing', leaves: 2, leaf: 'round' },
    s: { tube: 0.7, faceAngle: 'out', lobes: 5, twine: false, heads: 2 },
  },
  {
    id: 'angel-trumpet', name: 'Angel Trumpet', arch: 'A3', palette: 'butter',
    bloom: 'hanging', stage: 'open', scale: [1.0, 1.3], height: 0.95,
    petal: { shape: 'obovate', count: [6, 7], layers: 2, curl: 0.3, twist: 0.04 },
    centre: { type: 'stamens', size: 0.05 },
    stem: { form: 'arching', leaves: 2, leaf: 'round' },
    s: { tube: 3.6, faceAngle: 'down', lobes: 5, twine: false, heads: 3 },
  },

  /* --------------------------------------------- A4 orchid lip + column (4) */
  {
    id: 'moth-orchid', name: 'Moth Orchid', arch: 'A4', palette: 'ice',
    bloom: 'spray', stage: 'open', scale: [0.8, 1.05], height: 0.85,
    petal: { shape: 'obovate', count: [5, 6], layers: 1, curl: 0.4, twist: 0.06 },
    centre: { type: 'cluster', size: 0.05 },
    stem: { form: 'erect', leaves: 2, leaf: 'round' },
    s: { lip: 'flat', spur: 0, petals: 'wide', heads: 4 },
  },
  {
    id: 'lady-slipper', name: 'Lady Slipper', arch: 'A4', palette: 'plum',
    bloom: 'single', stage: 'open', scale: [0.7, 0.9], height: 0.6,
    petal: { shape: 'orbicular', count: [4, 5], layers: 1, curl: 0.6, twist: 0.14 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 2, leaf: 'round' },
    s: { lip: 'pouch', spur: 0, petals: 'twisted', heads: 2 },
  },
  {
    id: 'dendrobium', name: 'Dendrobium', arch: 'A4', palette: 'blush',
    bloom: 'spray', stage: 'open', scale: [0.65, 0.9], height: 0.9,
    petal: { shape: 'lance', count: [5, 6], layers: 2, curl: 0.35, twist: 0.1 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'arching', leaves: 2, leaf: 'strap' },
    s: { lip: 'clasping', spur: 0.3, petals: 'narrow', heads: 5, cane: true },
  },
  {
    id: 'vanilla-orchid', name: 'Vanilla Orchid', arch: 'A4', palette: 'acid',
    bloom: 'hanging', stage: 'open', scale: [0.9, 1.15], height: 0.55,
    petal: { shape: 'linear', count: [5, 6], layers: 1, curl: 0.3, twist: 0.18 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'trailing', leaves: 3, leaf: 'round' },
    s: { lip: 'broad', spur: 0, petals: 'narrow', heads: 6 },
  },

  /* ---------------------------------------- A5 iris falls + standards (3) */
  {
    id: 'bearded-iris', name: 'Bearded Iris', arch: 'A5', palette: 'violet',
    bloom: 'single', stage: 'open', scale: [0.9, 1.1], height: 0.8,
    petal: { shape: 'spatulate', count: [3, 3], layers: 2, curl: 0.5, twist: 0.1 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 2, leaf: 'strap' },
    s: { fallAngle: 1.9, fallWidth: 1.0, standards: 'upright', beard: true },
  },
  {
    id: 'siberian-iris', name: 'Siberian Iris', arch: 'A5', palette: 'sky',
    bloom: 'spray', stage: 'open', scale: [0.8, 1.0], height: 0.9,
    petal: { shape: 'lance', count: [3, 3], layers: 2, curl: 0.35, twist: 0.06 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 2, leaf: 'strap' },
    s: { fallAngle: 1.5, fallWidth: 0.7, standards: 'narrow', beard: false, heads: 3 },
  },
  {
    id: 'dutch-iris', name: 'Dutch Iris', arch: 'A5', palette: 'butter',
    bloom: 'single', stage: 'open', scale: [0.7, 0.85], height: 0.6,
    petal: { shape: 'spatulate', count: [3, 3], layers: 2, curl: 0.45, twist: 0.14 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 1, leaf: 'strap' },
    s: { fallAngle: 1.25, fallWidth: 0.55, standards: 'tall', beard: false },
  },

  /* ------------------------------------------ A6 papery crinkled cup (4) */
  {
    id: 'field-poppy', name: 'Field Poppy', arch: 'A6', palette: 'rose',
    bloom: 'single', stage: 'open', scale: [0.85, 1.15], height: 0.7,
    petal: { shape: 'orbicular', count: [4, 4], layers: 1, curl: 0.25, twist: 0.2 },
    centre: { type: 'disc', size: 0.09 },
    stem: { form: 'erect', leaves: 1, leaf: 'blade' },
    s: { cup: 0.15, crumple: 0.5, dropEarly: true },
  },
  {
    id: 'california-poppy', name: 'California Poppy', arch: 'A6', palette: 'amber',
    bloom: 'single', stage: 'open', scale: [0.6, 0.8], height: 0.45,
    petal: { shape: 'orbicular', count: [4, 4], layers: 1, curl: 0.6, twist: 0.1 },
    centre: { type: 'disc', size: 0.06 },
    stem: { form: 'arching', leaves: 2, leaf: 'blade' },
    s: { cup: 0.75, crumple: 0.25, dropEarly: false },
  },
  {
    id: 'iceland-poppy', name: 'Iceland Poppy', arch: 'A6', palette: 'butter',
    bloom: 'single', stage: 'open', scale: [0.65, 0.85], height: 0.6,
    petal: { shape: 'spatulate', count: [5, 5], layers: 1, curl: 0.45, twist: 0.16 },
    centre: { type: 'disc', size: 0.07 },
    stem: { form: 'erect', leaves: 1, leaf: 'blade' },
    s: { cup: 0.45, crumple: 0.65, dropEarly: true },
  },
  {
    id: 'himalayan-poppy', name: 'Himalayan Poppy', arch: 'A6', palette: 'ice',
    bloom: 'single', stage: 'open', scale: [0.9, 1.15], height: 0.5,
    petal: { shape: 'obovate', count: [4, 5], layers: 1, curl: 0.3, twist: 0.24 },
    centre: { type: 'disc', size: 0.08 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { cup: 0.2, crumple: 0.8, dropEarly: false },
  },

  /* ---------------------------------------- A7 vertical spike of blooms (5) */
  {
    id: 'lavender-spire', name: 'Lavender', arch: 'A7', palette: 'violet',
    bloom: 'spike', stage: 'open', scale: [0.8, 1.1], height: 1.05,
    petal: { shape: 'linear', count: [6, 7], layers: 2, curl: 0.3, twist: 0.2 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'erect', leaves: 3, leaf: 'needle' },
    s: { floretForm: 'bilabiate', openOrder: 'bottom-up', tiers: 11, profile: 'club' },
  },
  {
    id: 'foxglove-spire', name: 'Foxglove', arch: 'A7', palette: 'blush',
    bloom: 'spike', stage: 'open', scale: [0.95, 1.2], height: 1.2,
    petal: { shape: 'lance', count: [5, 6], layers: 1, curl: 0.62, twist: 0.1 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 4, leaf: 'blade' },
    s: { floretForm: 'tubular', openOrder: 'bottom-up', tiers: 12, oneSided: true, profile: 'droop' },
  },
  {
    id: 'blazing-star', name: 'Blazing Star', arch: 'A7', palette: 'coral',
    bloom: 'spike', stage: 'open', scale: [0.7, 0.95], height: 1.0,
    petal: { shape: 'linear', count: [5, 6], layers: 3, curl: 0.22, twist: 0.08 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { floretForm: 'fluffy', openOrder: 'bottom-up', tiers: 13 },
  },
  {
    id: 'mullein-spike', name: 'Mullein', arch: 'A7', palette: 'butter',
    bloom: 'spike', stage: 'open', scale: [0.95, 1.2], height: 1.25,
    petal: { shape: 'orbicular', count: [5, 6], layers: 1, curl: 0.4, twist: 0.04 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'erect', leaves: 3, leaf: 'round' },
    s: { floretForm: 'flat', openOrder: 'even', tiers: 16, woolly: true, profile: 'column' },
  },
  {
    id: 'delphinium-spike', name: 'Delphinium', arch: 'A7', palette: 'sky',
    bloom: 'spike', stage: 'open', scale: [0.9, 1.15], height: 1.15,
    petal: { shape: 'spatulate', count: [5, 6], layers: 2, curl: 0.5, twist: 0.12 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'erect', leaves: 3, leaf: 'blade' },
    s: { floretForm: 'spurred', openOrder: 'bottom-up', tiers: 7, hooded: true, profile: 'candelabra' },
  },

  /* ------------------------------------------------ A8 pendant bells (4) */
  {
    id: 'bluebell-bells', name: 'Bluebell', arch: 'A8', palette: 'sky',
    bloom: 'hanging', stage: 'open', scale: [0.85, 1.05], height: 1.25,
    petal: { shape: 'lance', count: [6, 7], layers: 2, curl: 0.7, twist: 0.1 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'arching', leaves: 2, leaf: 'strap' },
    s: { bellForm: 'curl', hangAngle: 1.9, bells: 4, raceme: 'one-sided', bellSize: 0.78, bellDrop: 0.1, bellDropRise: 0.24 },
  },
  {
    id: 'campanula', name: 'Campanula', arch: 'A8', palette: 'violet',
    bloom: 'hanging', stage: 'open', scale: [0.6, 0.8], height: 0.95,
    petal: { shape: 'lance', count: [5, 6], layers: 1, curl: 0.65, twist: 0.08 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 2, leaf: 'round' },
    s: { bellForm: 'star-mouth', hangAngle: 1.4, bells: 1, raceme: 'alternate', bellSize: 2.4, bellDrop: 0.22, nod: [0.88, -0.4, 0.26] },
  },
  {
    id: 'fritillary', name: 'Fritillary', arch: 'A8', palette: 'amber',
    bloom: 'hanging', stage: 'open', scale: [0.95, 1.2], height: 0.66,
    petal: { shape: 'orbicular', count: [6, 7], layers: 2, curl: 0.6, twist: 0.14 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'erect', leaves: 3, leaf: 'needle' },
    s: { bellForm: 'checkered', hangAngle: 2.3, bells: 3, nectary: true },
  },
  {
    id: 'lily-of-the-valley', name: 'Lily of the Valley', arch: 'A8', palette: 'ice',
    bloom: 'hanging', stage: 'open', scale: [0.4, 0.55], height: 0.42,
    petal: { shape: 'orbicular', count: [6, 7], layers: 1, curl: 0.4, twist: 0.04 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'arching', leaves: 2, leaf: 'round' },
    s: { bellForm: 'tiny', hangAngle: 2.5, bells: 8 },
  },

  /* ------------------------------------------------ A9 umbel of florets (5) */
  {
    id: 'cow-parsley', name: 'Cow Parsley', arch: 'A9', palette: 'ash',
    bloom: 'spray', stage: 'open', scale: [0.6, 0.85], height: 0.9,
    petal: { shape: 'obovate', count: [5, 6], layers: 1, curl: 0.22, twist: 0.04 },
    centre: { type: 'cluster', size: 0.02 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { umbelForm: 'compound-flat', bracts: 0, spokes: 9 },
  },
  {
    id: 'hanging-umbel', name: 'Hanging Umbellifer', arch: 'A9', palette: 'butter',
    bloom: 'spray', stage: 'open', scale: [0.55, 0.75], height: 0.8,
    petal: { shape: 'linear', count: [5, 6], layers: 1, curl: 0.2, twist: 0.1 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'arching', leaves: 2, leaf: 'needle' },
    s: { umbelForm: 'hanging-sphere', bracts: 0, spokes: 7 },
  },
  {
    id: 'peltate-umbel', name: 'Peltate Umbel', arch: 'A9', palette: 'acid',
    bloom: 'spray', stage: 'open', scale: [0.6, 0.8], height: 0.85,
    petal: { shape: 'lance', count: [4, 5], layers: 1, curl: 0.18, twist: 0.06 },
    centre: { type: 'disc', size: 0.05 },
    stem: { form: 'erect', leaves: 1, leaf: 'round' },
    s: { umbelForm: 'peltate', bracts: 0, spokes: 6 },
  },
  {
    id: 'astrantia', name: 'Astrantia', arch: 'A9', palette: 'blush',
    bloom: 'spray', stage: 'open', scale: [0.45, 0.62], height: 0.5,
    petal: { shape: 'lance', count: [6, 7], layers: 2, curl: 0.4, twist: 0.08 },
    centre: { type: 'dome', size: 0.03 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { umbelForm: 'bract-star', bracts: 9, spokes: 5 },
  },
  {
    id: 'hogweed', name: 'Hogweed', arch: 'A9', palette: 'ice',
    bloom: 'spray', stage: 'open', scale: [0.85, 1.1], height: 1.15,
    petal: { shape: 'obovate', count: [5, 6], layers: 1, curl: 0.2, twist: 0.06 },
    centre: { type: 'cluster', size: 0.02 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { umbelForm: 'compound-flat', bracts: 4, spokes: 13, radiate: true },
  },

  /* --------------------------------------------- A10 stamen boss, no petals (3) */
  {
    id: 'wood-anemone', name: 'Wood Anemone', arch: 'A10', palette: 'blush',
    bloom: 'single', stage: 'open', scale: [0.55, 0.75], height: 0.38,
    petal: { shape: 'none', count: [0, 0], layers: 0, curl: 0, twist: 0 },
    centre: { type: 'stamens', size: 0.14 },
    stem: { form: 'arching', leaves: 3, leaf: 'blade' },
    s: { bossForm: 'stamens', collar: 3, bossHeight: 0.12, bossScale: 1.7 },
  },
  {
    id: 'pasque-flower', name: 'Pasque Flower', arch: 'A10', palette: 'violet',
    bloom: 'single', stage: 'open', scale: [0.5, 0.7], height: 0.4,
    petal: { shape: 'none', count: [0, 0], layers: 0, curl: 0, twist: 0 },
    centre: { type: 'stamens', size: 0.16 },
    stem: { form: 'erect', leaves: 3, leaf: 'needle' },
    s: { bossForm: 'feathery', collar: 5, bossHeight: 0.2, bossScale: 1.6 },
  },
  {
    id: 'meadow-rue', name: 'Meadow Rue', arch: 'A10', palette: 'acid',
    bloom: 'spray', stage: 'open', scale: [0.9, 1.15], height: 0.75,
    petal: { shape: 'none', count: [0, 0], layers: 0, curl: 0, twist: 0 },
    centre: { type: 'stamens', size: 0.1 },
    stem: { form: 'erect', leaves: 2, leaf: 'round' },
    s: { bossForm: 'cloud', collar: 0, bossHeight: 0.08, heads: 5 },
  },

  /* ---------------------------------------- A11 globe of bracts (4) */
  {
    id: 'globe-thistle', name: 'Globe Thistle', arch: 'A11', palette: 'ice',
    bloom: 'single', stage: 'open', scale: [0.7, 0.95], height: 0.95,
    petal: { shape: 'lance', count: [6, 7], layers: 2, curl: 0.3, twist: 0.06 },
    centre: { type: 'cluster', size: 0.06 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { bractForm: 'spiny', bractLayers: 5, tuft: true },
  },
  {
    id: 'protea-bract', name: 'Protea', arch: 'A11', palette: 'blush',
    bloom: 'single', stage: 'open', scale: [1.0, 1.25], height: 0.9,
    petal: { shape: 'lance', count: [8, 9], layers: 3, curl: 0.5, twist: 0.06 },
    centre: { type: 'dome', size: 0.1 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { bractForm: 'large-bowl', bractLayers: 4, tuft: true },
  },
  {
    id: 'artichoke-flower', name: 'Artichoke Flower', arch: 'A11', palette: 'violet',
    bloom: 'single', stage: 'open', scale: [0.9, 1.15], height: 1.0,
    petal: { shape: 'linear', count: [7, 8], layers: 2, curl: 0.25, twist: 0.1 },
    centre: { type: 'cluster', size: 0.09 },
    stem: { form: 'erect', leaves: 3, leaf: 'blade' },
    s: { bractForm: 'imbricate-open', bractLayers: 6, tuft: true },
  },
  {
    id: 'safflower', name: 'Safflower', arch: 'A11', palette: 'amber',
    bloom: 'single', stage: 'open', scale: [0.6, 0.8], height: 0.8,
    petal: { shape: 'linear', count: [5, 6], layers: 1, curl: 0.2, twist: 0.12 },
    centre: { type: 'cluster', size: 0.05 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { bractForm: 'tuft', bractLayers: 3, tuft: true },
  },

  /* ----------------------------------------------- A12 spadix + spathe (3) */
  {
    id: 'calla', name: 'Calla Lily', arch: 'A12', palette: 'ice',
    bloom: 'single', stage: 'open', scale: [1.15, 1.35], height: 0.8,
    petal: { shape: 'obovate', count: [1, 1], layers: 1, curl: 0.8, twist: 0.3 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { spatheForm: 'funnel', spadix: 'club', spadixLen: 0.5 },
  },
  {
    id: 'arum', name: 'Arum Lily', arch: 'A12', palette: 'ash',
    bloom: 'single', stage: 'open', scale: [0.8, 1.0], height: 0.7,
    petal: { shape: 'lance', count: [1, 1], layers: 1, curl: 0.7, twist: 0.24 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { spatheForm: 'hooded', spadix: 'club', spadixLen: 0.45, spotted: true },
  },
  {
    id: 'peace-lily', name: 'Peace Lily', arch: 'A12', palette: 'ice',
    bloom: 'single', stage: 'open', scale: [0.75, 0.95], height: 0.6,
    petal: { shape: 'obovate', count: [1, 1], layers: 1, curl: 0.75, twist: 0.18 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'erect', leaves: 3, leaf: 'round' },
    s: { spatheForm: 'white-flat', spadix: 'bumpy', spadixLen: 0.35 },
  },

  /* -------------------------------- A13 capitulum of tubular florets (3) */
  {
    id: 'drumstick', name: 'Drumstick', arch: 'A13', palette: 'butter',
    bloom: 'single', stage: 'open', scale: [0.5, 0.7], height: 1.0,
    petal: { shape: 'linear', count: [4, 5], layers: 1, curl: 0.2, twist: 0.1 },
    centre: { type: 'cluster', size: 0.08 },
    stem: { form: 'erect', leaves: 0, leaf: 'strap' },
    s: { headForm: 'ball', tubeTip: 'sharp', tubeLen: 0.06 },
  },
  {
    id: 'santolina-button', name: 'Santolina Button', arch: 'A13', palette: 'ash',
    bloom: 'single', stage: 'open', scale: [0.85, 1.05], height: 0.55,
    petal: { shape: 'linear', count: [3, 4], layers: 1, curl: 0.15, twist: 0.06 },
    // a button of tubes has to be a head wide enough to be a head; chunky
    // beats botanically exact at 390
    centre: { type: 'cluster', size: 0.13 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { headForm: 'button', tubeTip: 'round', tubeLen: 0.06 },
  },
  {
    id: 'tansy-button', name: 'Tansy', arch: 'A13', palette: 'butter',
    bloom: 'spray', stage: 'open', scale: [0.55, 0.75], height: 0.85,
    petal: { shape: 'linear', count: [3, 4], layers: 1, curl: 0.15, twist: 0.08 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { headForm: 'cluster', tubeTip: 'round', tubeLen: 0.025, heads: 7 },
  },

  /* -------------------------------- A14 vertical column of bracts (4) */
  {
    id: 'red-hot-poker', name: 'Red Hot Poker', arch: 'A14', palette: 'coral',
    bloom: 'spike', stage: 'open', scale: [0.9, 1.15], height: 1.15,
    petal: { shape: 'linear', count: [6, 7], layers: 2, curl: 0.3, twist: 0.08 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'erect', leaves: 2, leaf: 'strap' },
    s: { columnForm: 'poker', bracts: 9, openOrder: 'bottom-up' },
  },
  {
    id: 'banksia', name: 'Banksia', arch: 'A14', palette: 'amber',
    bloom: 'spike', stage: 'open', scale: [0.85, 1.1], height: 1.0,
    petal: { shape: 'lance', count: [7, 8], layers: 2, curl: 0.4, twist: 0.1 },
    centre: { type: 'dome', size: 0.05 },
    stem: { form: 'erect', leaves: 3, leaf: 'needle' },
    s: { columnForm: 'woody-hooked', bracts: 7, openOrder: 'even', hooked: true },
  },
  {
    id: 'aloe-column', name: 'Aloe Column', arch: 'A14', palette: 'acid',
    bloom: 'spike', stage: 'open', scale: [0.7, 0.95], height: 0.9,
    petal: { shape: 'lance', count: [6, 7], layers: 1, curl: 0.55, twist: 0.08 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'erect', leaves: 0, leaf: 'strap' },
    s: { columnForm: 'tiered-tubes', bracts: 0, openOrder: 'bottom-up' },
  },
  {
    id: 'kniphofia', name: 'Kniphofia', arch: 'A14', palette: 'coral',
    bloom: 'spike', stage: 'open', scale: [0.8, 1.0], height: 1.05,
    petal: { shape: 'linear', count: [5, 6], layers: 2, curl: 0.25, twist: 0.12 },
    centre: { type: 'cluster', size: 0.03 },
    stem: { form: 'erect', leaves: 2, leaf: 'strap' },
    s: { columnForm: 'narrow', bracts: 6, openOrder: 'bottom-up' },
  },

  /* -------------------------------- A15 succulent rosette + scape (4) */
  {
    id: 'echeveria', name: 'Echeveria', arch: 'A15', palette: 'ice',
    bloom: 'mat', stage: 'open', scale: [0.6, 0.9], height: 0.1,
    petal: { shape: 'obovate', count: [14, 17], layers: 6, curl: 0.7, twist: 0.02 },
    centre: { type: 'cluster', size: 0.05 },
    stem: { form: 'none', leaves: 0, leaf: 'round' },
    s: { leafForm: 'spoon', scape: 'side', scapeBloom: true },
  },
  {
    id: 'sempervivum', name: 'Houseleek', arch: 'A15', palette: 'moss',
    bloom: 'mat', stage: 'open', scale: [0.5, 0.75], height: 0.08,
    petal: { shape: 'lance', count: [12, 15], layers: 5, curl: 0.65, twist: 0.04 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'none', leaves: 0, leaf: 'round' },
    s: { leafForm: 'tight', scape: 'tall', scapeBloom: true },
  },
  {
    id: 'aeonium', name: 'Aeonium', arch: 'A15', palette: 'acid',
    bloom: 'mat', stage: 'open', scale: [1.0, 1.3], height: 0.12,
    // a rosette is a rosette from above; from the side it is a smear
    view: { pitch: 58 },
    petal: { shape: 'spatulate', count: [10, 13], layers: 4, curl: 0.6, twist: 0.06 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'none', leaves: 0, leaf: 'round' },
    // the rosette is the bloom: no scape, so the frame holds the spiral
    s: { leafForm: 'tight', scape: 'terminal', scapeBloom: false },
  },
  {
    id: 'aloe-rosette', name: 'Aloe Rosette', arch: 'A15', palette: 'acid',
    bloom: 'mat', stage: 'open', scale: [0.7, 0.95], height: 0.14,
    petal: { shape: 'lance', count: [12, 14], layers: 4, curl: 0.5, twist: 0.08 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'none', leaves: 0, leaf: 'needle' },
    s: { leafForm: 'spiny', scape: 'branched', scapeBloom: true },
  },

  /* -------------------------------- A16 leafless scape of tepals (4) */
  {
    id: 'fire-tulip', name: 'Fire Tulip', arch: 'A16', palette: 'coral',
    bloom: 'single', stage: 'open', scale: [0.9, 1.1], height: 0.62,
    petal: { shape: 'obovate', count: [6, 7], layers: 2, curl: 0.55, twist: 0.1 },
    centre: { type: 'stamens', size: 0.05 },
    stem: { form: 'erect', leaves: 0, leaf: 'strap' },
    s: { whorls: 2, outerRatio: 0.9, scape: 0.62, cup: 0.8 },
  },
  {
    id: 'crocus', name: 'Crocus', arch: 'A16', palette: 'violet',
    bloom: 'single', stage: 'open', scale: [0.45, 0.6], height: 0.12,
    petal: { shape: 'lance', count: [6, 7], layers: 2, curl: 0.62, twist: 0.15 },
    centre: { type: 'stamens', size: 0.04 },
    stem: { form: 'none', leaves: 2, leaf: 'needle' },
    s: { whorls: 2, outerRatio: 1.1, scape: 0.08, cup: 0.9 },
  },
  {
    id: 'snowdrop', name: 'Snowdrop', arch: 'A16', palette: 'ice',
    bloom: 'hanging', stage: 'open', scale: [0.4, 0.55], height: 0.2,
    petal: { shape: 'lance', count: [6, 6], layers: 2, curl: 0.45, twist: 0.06 },
    centre: { type: 'stamens', size: 0.03 },
    stem: { form: 'arching', leaves: 2, leaf: 'strap' },
    s: { whorls: 2, outerRatio: 1.35, scape: 0.18, cup: 0.4, nod: 1.4 },
  },
  {
    id: 'hyacinth-scape', name: 'Hyacinth', arch: 'A16', palette: 'sky',
    bloom: 'spike', stage: 'open', scale: [0.5, 0.7], height: 0.55,
    petal: { shape: 'orbicular', count: [6, 7], layers: 1, curl: 0.3, twist: 0.04 },
    centre: { type: 'cluster', size: 0.02 },
    stem: { form: 'erect', leaves: 2, leaf: 'strap' },
    s: { whorls: 1, outerRatio: 1.0, scape: 0.5, cup: 0.3, raceme: 7 },
  },

  /* -------------------------------- A17 pompom of imbricate petals (4) */
  {
    id: 'chrysanthemum', name: 'Chrysanthemum', arch: 'A17', palette: 'amber',
    bloom: 'single', stage: 'open', scale: [0.7, 0.9], height: 0.7,
    petal: { shape: 'spatulate', count: [28, 30], layers: 4, curl: 0.34, twist: 0.1 },
    centre: { type: 'cluster', size: 0.05 },
    stem: { form: 'erect', leaves: 3, leaf: 'blade' },
    s: { petalTip: 'spatulate', ball: 0.45, innerClose: false },
  },
  {
    id: 'dahlia', name: 'Dahlia', arch: 'A17', palette: 'coral',
    bloom: 'single', stage: 'open', scale: [0.85, 1.1], height: 0.85,
    petal: { shape: 'lance', count: [16, 19], layers: 4, curl: 0.55, twist: 0.1 },
    centre: { type: 'cluster', size: 0.04 },
    stem: { form: 'erect', leaves: 3, leaf: 'blade' },
    s: { petalTip: 'pointed', ball: 0.85, innerClose: false },
  },
  {
    id: 'ranunculus', name: 'Ranunculus', arch: 'A17', palette: 'butter',
    bloom: 'single', stage: 'open', scale: [0.55, 0.75], height: 0.55,
    petal: { shape: 'orbicular', count: [18, 22], layers: 2, curl: 0.62, twist: 0.04 },
    centre: { type: 'cluster', size: 0.12 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { petalTip: 'round', ball: 0.7, innerClose: false },
  },
  {
    id: 'carnation', name: 'Carnation', arch: 'A17', palette: 'blush',
    bloom: 'single', stage: 'open', scale: [0.6, 0.8], height: 0.68,
    petal: { shape: 'fringed', count: [12, 15], layers: 3, curl: 0.4, twist: 0.12 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 3, leaf: 'needle' },
    s: { petalTip: 'fringed', ball: 0.7, innerClose: false, calyx: true },
  },

  /* --------------------------------------------- A18 star of wide tepals (4) */
  {
    id: 'lily-star', name: 'Lily', arch: 'A18', palette: 'copper',
    bloom: 'single', stage: 'open', scale: [0.9, 1.15], height: 0.9,
    petal: { shape: 'lance', count: [6, 7], layers: 2, curl: 0.3, twist: 0.16 },
    centre: { type: 'stamens', size: 0.1 },
    stem: { form: 'erect', leaves: 3, leaf: 'needle' },
    s: { tepalWidth: 1.0, stamen: 'exserted', base: 'flat', spots: true },
  },
  {
    id: 'amaryllis', name: 'Amaryllis', arch: 'A18', palette: 'rose',
    bloom: 'single', stage: 'open', scale: [1.0, 1.25], height: 0.8,
    petal: { shape: 'spatulate', count: [6, 7], layers: 1, curl: 0.25, twist: 0.08 },
    centre: { type: 'stamens', size: 0.12 },
    stem: { form: 'erect', leaves: 2, leaf: 'strap' },
    s: { tepalWidth: 1.25, stamen: 'curved', base: 'trumpet', spots: false },
  },
  {
    id: 'agapanthus', name: 'Agapanthus', arch: 'A18', palette: 'sky',
    bloom: 'spray', stage: 'open', scale: [0.6, 0.8], height: 0.9,
    petal: { shape: 'linear', count: [7, 8], layers: 2, curl: 0.3, twist: 0.1 },
    centre: { type: 'stamens', size: 0.06 },
    stem: { form: 'arching', leaves: 2, leaf: 'strap' },
    s: { tepalWidth: 0.6, stamen: 'short', base: 'flat', heads: 8, umbel: true },
  },
  {
    id: 'rain-lily', name: 'Rain Lily', arch: 'A18', palette: 'blush',
    bloom: 'single', stage: 'open', scale: [0.5, 0.7], height: 0.45,
    petal: { shape: 'lance', count: [6, 7], layers: 1, curl: 0.35, twist: 0.06 },
    centre: { type: 'stamens', size: 0.05 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { tepalWidth: 0.7, stamen: 'short', base: 'flat', spots: false },
  },

  /* ----------------------------------------- A19 verticillaster tiers (3) */
  {
    id: 'salvia', name: 'Salvia', arch: 'A19', palette: 'violet',
    bloom: 'spike', stage: 'open', scale: [0.6, 0.8], height: 0.86,
    petal: { shape: 'lance', count: [3, 4], layers: 1, curl: 0.4, twist: 0.18 },
    centre: { type: 'stamens', size: 0.03 },
    stem: { form: 'erect', leaves: 2, leaf: 'blade' },
    s: { tierForm: 'tiered', tiers: 6, lip: 'hooded', square: true },
  },
  {
    id: 'deadnettle', name: 'Deadnettle', arch: 'A19', palette: 'plum',
    bloom: 'spike', stage: 'open', scale: [0.4, 0.55], height: 0.4,
    petal: { shape: 'lance', count: [3, 4], layers: 1, curl: 0.45, twist: 0.14 },
    centre: { type: 'none', size: 0 },
    stem: { form: 'erect', leaves: 4, leaf: 'round' },
    s: { tierForm: 'axillary', tiers: 4, lip: 'small', square: true },
  },
  {
    id: 'betony', name: 'Betony', arch: 'A19', palette: 'plum',
    bloom: 'spike', stage: 'open', scale: [0.5, 0.7], height: 0.55,
    petal: { shape: 'spatulate', count: [4, 5], layers: 1, curl: 0.4, twist: 0.1 },
    centre: { type: 'cluster', size: 0.02 },
    stem: { form: 'erect', leaves: 3, leaf: 'round' },
    s: { tierForm: 'dense', tiers: 8, lip: 'hooded', square: true },
  },

  /* --------------------------------------------- A20 pappus seed clock (3) */
  {
    id: 'dandelion-clock', name: 'Dandelion Clock', arch: 'A20', palette: 'butter',
    bloom: 'clock', stage: 'spent', scale: [0.75, 1.0], height: 0.9,
    petal: { shape: 'linear', count: [0, 0], layers: 0, curl: 0, twist: 0 },
    centre: { type: 'seedhead', size: 0.22 },
    stem: { form: 'erect', leaves: 3, leaf: 'blade' },
    s: { clockForm: 'sphere', pappus: 'parachute', seeds: 120 },
  },
  {
    id: 'salsify-clock', name: 'Salsify Clock', arch: 'A20', palette: 'ash',
    bloom: 'clock', stage: 'spent', scale: [0.8, 1.05], height: 1.0,
    petal: { shape: 'linear', count: [0, 0], layers: 0, curl: 0, twist: 0 },
    centre: { type: 'seedhead', size: 0.28 },
    stem: { form: 'erect', leaves: 2, leaf: 'needle' },
    s: { clockForm: 'large', pappus: 'coarse', seeds: 90 },
  },
  {
    id: 'clematis-seed', name: 'Clematis Seed', arch: 'A20', palette: 'ice',
    bloom: 'clock', stage: 'spent', scale: [0.7, 0.95], height: 0.6,
    petal: { shape: 'linear', count: [0, 0], layers: 0, curl: 0, twist: 0 },
    centre: { type: 'seedhead', size: 0.3 },
    stem: { form: 'trailing', leaves: 2, leaf: 'round' },
    s: { clockForm: 'feathery', pappus: 'feather', seeds: 60 },
  },
];

/** Family and note per archetype, for the garden panel. */
export const ARCH_META = {
  A1: { label: 'Composite', note: 'a ring of rays round a face of seeds' },
  A2: { label: 'Puff', note: 'a ball of florets on threads' },
  A3: { label: 'Trumpet', note: 'a fused tube that opens into a face' },
  A4: { label: 'Orchid', note: 'a lip, two wings and a column' },
  A5: { label: 'Iris', note: 'three falls and three standards' },
  A6: { label: 'Poppy', note: 'a papery cup that opens flat' },
  A7: { label: 'Spike', note: 'small blooms packed up a stem' },
  A8: { label: 'Bells', note: 'bells nodding off an arch' },
  A9: { label: 'Umbel', note: 'a roof of tiny florets' },
  A10: { label: 'Stamen boss', note: 'a boss of stamens, no petals' },
  A11: { label: 'Bract globe', note: 'a globe of overlapping bracts' },
  A12: { label: 'Spathe', note: 'one bract wrapped round a spike' },
  A13: { label: 'Tubular head', note: 'a head of tubes, no rays' },
  A14: { label: 'Bract column', note: 'bracts and florets stacked up' },
  A15: { label: 'Rosette', note: 'thick leaves in a tight spiral' },
  A16: { label: 'Tepal scape', note: 'two whorls of tepals on a bare scape' },
  A17: { label: 'Pompom', note: 'petals packed into a ball' },
  A18: { label: 'Star', note: 'wide tepals held open' },
  A19: { label: 'Verticillaster', note: 'tiers of two-lipped florets' },
  A20: { label: 'Seed clock', note: 'seeds on threads, waiting for wind' },
};

/** Every field the builder and the tests read, with family defaults filled in. */
export function normalizeSpecies(raw) {
  const meta = ARCH_META[raw.arch];
  if (!meta) throw new Error(`${raw.id}: unknown archetype ${raw.arch}`);
  return {
    ...raw,
    petal: { ...raw.petal },
    centre: { ...raw.centre },
    stem: { ...raw.stem },
    s: { ...raw.s },
    scale: raw.scale || [0.7, 1],
    height: raw.height ?? 0.8,
    archLabel: meta.label,
    note: meta.note,
  };
}

/**
 * The structural signature the uniqueness test hashes. Two species that share
 * this would look the same from across the room, whatever their palettes are.
 * Colour, scale and rotation are deliberately absent.
 */
export function structuralSignature(raw) {
  const s = normalizeSpecies(raw);
  const own = Object.keys(s.s).sort().map((k) => `${k}=${s.s[k]}`).join(',');
  return [
    s.arch,
    s.bloom,
    s.stage,
    s.petal.shape,
    `${s.petal.layers}x${s.petal.count[0]}-${s.petal.count[1]}`,
    s.centre.type,
    s.stem.form,
    s.stem.leaf,
    s.stem.leaves,
    own,
  ].join('|');
}

/**
 * The structural numbers the near-duplicate check measures: no colour, no
 * scale, no rotation. The archetype is one-hot encoded first, because two
 * species built by different construction systems are not near-duplicates even
 * when their petal counts line up, and because inside one archetype those
 * columns are all zero, so the numeric part does the comparing.
 */
const ARCH_ORDER = Object.keys(ARCH);

export function structuralVector(raw) {
  const s = normalizeSpecies(raw);
  const oneHot = ARCH_ORDER.map((a) => (a === s.arch ? 1 : 0));
  const own = Object.keys(s.s)
    .sort()
    .filter((k) => typeof s.s[k] === 'number')
    .map((k) => s.s[k] / 10);
  return [
    ...oneHot,
    s.petal.layers / 7,
    s.petal.count[0] / 30,
    s.petal.count[1] / 30,
    s.petal.curl,
    s.petal.twist,
    s.stem.leaves / 4,
    s.height / 1.3,
    s.centre.size,
    ...own,
  ];
}

/** How many structural fields two species differ in. */
export function structuralDiffs(a, b) {
  const A = normalizeSpecies(a);
  const B = normalizeSpecies(b);
  const fields = [
    ['bloom', A.bloom, B.bloom],
    ['stage', A.stage, B.stage],
    ['petalShape', A.petal.shape, B.petal.shape],
    ['petalCount', A.petal.count.join('-'), B.petal.count.join('-')],
    ['layers', A.petal.layers, B.petal.layers],
    ['centre', A.centre.type, B.centre.type],
    ['stemForm', A.stem.form, B.stem.form],
    ['leafShape', A.stem.leaf, B.stem.leaf],
    ['leaves', A.stem.leaves, B.stem.leaves],
  ];
  const ownKeys = new Set([...Object.keys(A.s), ...Object.keys(B.s)]);
  for (const k of ownKeys) fields.push([`s.${k}`, A.s[k], B.s[k]]);
  return fields.filter(([, x, y]) => String(x) !== String(y)).length;
}
