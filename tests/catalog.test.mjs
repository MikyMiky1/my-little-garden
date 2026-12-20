import test from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES, ARCH, normalizeSpecies, structuralSignature, structuralVector, structuralDiffs } from '../src/species/catalog.js';
import { PALETTES, palette } from '../src/species/palettes.js';
import { mulberry32 } from '../src/core/rng.js';
import { seedOf } from '../src/species/seed.js';

/* ------------------------------------------------------------------ catalog */

test('the catalog holds 77 species', () => {
  assert.equal(SPECIES.length, 77);
});

test('every id is unique and url-safe', () => {
  const ids = SPECIES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
});

test('every species names a known archetype', () => {
  for (const s of SPECIES) assert.ok(ARCH[s.arch], `${s.id}: unknown archetype ${s.arch}`);
  // that a builder exists for each one is asserted in tests/smoke.html, where
  // three.js can load; node cannot import the renderer modules
});

test('every archetype is used, and none is overloaded', () => {
  const used = new Map();
  for (const s of SPECIES) used.set(s.arch, (used.get(s.arch) || 0) + 1);
  for (const name of Object.keys(ARCH)) assert.ok(used.has(name), `archetype ${name} has no species`);
  assert.ok(used.size >= 18, `only ${used.size} archetypes`);
  for (const [name, count] of used) assert.ok(count <= 6, `${name} has ${count} species, over the cap of 6`);
});

test('every entry carries a complete, in-range description', () => {
  for (const raw of SPECIES) {
    const s = normalizeSpecies(raw);
    assert.ok(s.petal.count[0] >= 0 && s.petal.count[1] <= 30, `${s.id}: petal count out of range`);
    assert.ok(s.petal.count[0] <= s.petal.count[1], `${s.id}: inverted petal range`);
    assert.ok(s.petal.layers >= 0 && s.petal.layers <= 7, `${s.id}: layers out of range`);
    assert.ok(s.petal.curl >= 0 && s.petal.curl <= 1, `${s.id}: curl out of range`);
    assert.ok(s.petal.twist >= 0 && s.petal.twist <= 1, `${s.id}: twist out of range`);
    assert.ok(s.stem.leaves >= 0 && s.stem.leaves <= 4, `${s.id}: leaf count out of range`);
    assert.ok(s.height > 0 && s.height <= 1.4, `${s.id}: height out of range`);
    assert.ok(s.scale[0] > 0 && s.scale[0] <= s.scale[1], `${s.id}: bad scale range`);
    assert.ok(PALETTES[s.palette], `${s.id}: unknown palette ${s.palette}`);
    assert.ok(['single', 'spray', 'spike', 'hanging', 'mat', 'clock'].includes(s.bloom), `${s.id}: bad bloom habit`);
    assert.ok(['bud', 'open', 'spent'].includes(s.stage), `${s.id}: bad bloom stage`);
    assert.ok(['disc', 'dome', 'cluster', 'stamens', 'seedhead', 'none'].includes(s.centre.type), `${s.id}: bad centre`);
    assert.ok(['erect', 'arching', 'zigzag', 'trailing', 'none'].includes(s.stem.form), `${s.id}: bad stem form`);
    assert.ok(['blade', 'round', 'needle', 'strap'].includes(s.stem.leaf), `${s.id}: bad leaf shape`);
    assert.ok(Object.keys(s.s).length >= 2, `${s.id}: archetype block needs at least two structural fields`);
  }
});

/* --------------------------------------------------------------- uniqueness */

test('all 77 structural signatures are unique (silhouette proxy)', () => {
  const seen = new Map();
  for (const s of SPECIES) {
    const sig = structuralSignature(s);
    assert.equal(seen.get(sig), undefined, `${s.id} collides with ${seen.get(sig)}: ${sig}`);
    seen.set(sig, s.id);
  }
  assert.equal(seen.size, 77);
});

test('inside an archetype, every pair differs in at least two structural fields', () => {
  const byArch = new Map();
  for (const s of SPECIES) {
    if (!byArch.has(s.arch)) byArch.set(s.arch, []);
    byArch.get(s.arch).push(s);
  }
  for (const [arch, list] of byArch) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const diffs = structuralDiffs(list[i], list[j]);
        assert.ok(diffs >= 2, `${list[i].id} and ${list[j].id} differ in only ${diffs} structural field(s) inside ${arch}`);
      }
    }
  }
});

test('no two species are near-duplicates on structural numbers alone', () => {
  const vecs = SPECIES.map((s) => ({ id: s.id, v: structuralVector(s) }));
  let closest = { d: Infinity, a: '', b: '' };
  for (let i = 0; i < vecs.length; i++) {
    for (let j = i + 1; j < vecs.length; j++) {
      let sum = 0;
      for (let k = 0; k < vecs[i].v.length; k++) sum += Math.pow(vecs[i].v[k] - vecs[j].v[k], 2);
      const d = Math.sqrt(sum / vecs[i].v.length);
      if (d < closest.d) closest = { d, a: vecs[i].id, b: vecs[j].id };
    }
  }
  assert.ok(closest.d > 0.015, `${closest.a} and ${closest.b} are ${closest.d.toFixed(3)} apart on structure`);
});

test('no archetype is a recolour of another: signatures differ by more than palette', () => {
  // two species that share an archetype must not share their whole structural block
  const byArch = new Map();
  for (const s of SPECIES) {
    if (!byArch.has(s.arch)) byArch.set(s.arch, new Set());
    const own = Object.keys(s.s).sort().map((k) => `${k}=${s.s[k]}`).join(',');
    const set = byArch.get(s.arch);
    assert.equal(set.has(own), false, `${s.id} repeats another species' whole archetype block`);
    set.add(own);
  }
});

/* ---------------------------------------------------------------- palettes */

test('every palette has at least two stops and a family', () => {
  for (const [name, pal] of Object.entries(PALETTES)) {
    assert.ok(pal.stops.length >= 2, `${name} has ${pal.stops.length} stops`);
    assert.ok(pal.family, `${name} has no family`);
    for (const stop of pal.stops) assert.match(stop, /^#[0-9a-f]{6}$/);
  }
});

test('a species never gets its accent from a missing palette', () => {
  for (const s of SPECIES) assert.ok(palette(s.palette).stops[2]);
});

/* ------------------------------------------------------------- determinism */

test('the seeded rng gives the same flower twice', () => {
  const draw = () => {
    const rnd = mulberry32(0x1234);
    return Array.from({ length: 32 }, () => rnd());
  };
  assert.deepEqual(draw(), draw());
});

test('different seeds give different numbers', () => {
  const a = Array.from({ length: 8 }, mulberry32(1));
  const b = Array.from({ length: 8 }, mulberry32(2));
  assert.notDeepEqual(a, b);
});

test('species seeds are stable and distinct', () => {
  const seeds = SPECIES.map((s) => seedOf(s.id));
  for (const s of SPECIES) assert.equal(seedOf(s.id), seedOf(s.id));
  assert.equal(new Set(seeds).size, seeds.length);
});

/* -------------------------------------------------------------- performances */

const { BLOOM_VARIANTS, timingFor, dealPerformances } = await import('../src/core/bloom.js');
const { ORDER } = await import('../src/flowers/index.js');

/** A stand-in flower for the performance checks: a disc on a stem, with leaves. */
function standIn(count = 1600) {
  const pos = new Float32Array(count * 3);
  const start = new Float32Array(count);
  const span = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const u = i / count;
    if (u < 0.7) {
      const angle = i * 2.399963229728653;
      const r = Math.sqrt(((i * 53) % 97) / 97) * 0.9;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = 0.07 * r * r;
      pos[i * 3 + 2] = Math.sin(angle) * r;
    } else if (u < 0.9) {
      const t = (u - 0.7) / 0.2;
      pos[i * 3] = Math.sin(t * 2.1) * 0.05;
      pos[i * 3 + 1] = -1 + t * 1.05;
      pos[i * 3 + 2] = Math.cos(t * 1.7) * 0.05;
    } else {
      const t = (u - 0.9) / 0.1;
      const side = t < 0.5 ? -1 : 1;
      const k = (t % 0.5) * 2;
      pos[i * 3] = side * (0.14 + k * 0.5);
      pos[i * 3 + 1] = -0.45 + Math.sin(k * Math.PI) * 0.17;
      pos[i * 3 + 2] = k * 0.11 - 0.05;
    }
    start[i] = 0.05 + 0.6 * u;
    span[i] = 0.24;
  }
  return { count, pos, start, span };
}

const GEOMETRY = standIn();

/** What a performance looks like over time, on a geometry the pool was not tuned on. */
function shapeOf(performance, bins = 20) {
  const timing = timingFor(performance, GEOMETRY);
  const cells = Array.from({ length: bins }, () => ({ n: 0, r: 0, y: 0, c: 0, s: 0 }));
  for (let i = 0; i < GEOMETRY.count; i++) {
    const b = Math.min(bins - 1, Math.max(0, Math.floor(timing.start[i] * bins)));
    const x = GEOMETRY.pos[i * 3];
    const y = GEOMETRY.pos[i * 3 + 1];
    const z = GEOMETRY.pos[i * 3 + 2];
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    cells[b].n += 1;
    cells[b].r += r;
    cells[b].y += y;
    cells[b].c += Math.cos(a);
    cells[b].s += Math.sin(a);
  }
  const out = [];
  for (const cell of cells) {
    const k = cell.n || 1;
    out.push(cell.n / GEOMETRY.count, cell.r / k, cell.y / k, cell.c / k, cell.s / k);
  }
  return out;
}

test('the pool is larger than the garden, so a visit can give every flower its own', () => {
  assert.ok(BLOOM_VARIANTS.length >= ORDER.length, `pool of ${BLOOM_VARIANTS.length} for ${ORDER.length} flowers`);
  assert.ok(BLOOM_VARIANTS.length >= 100, `pool of ${BLOOM_VARIANTS.length}`);
});

test('every performance in the pool is a named, complete one', () => {
  for (const p of BLOOM_VARIANTS) {
    assert.equal(typeof p.name, 'string');
    assert.ok(p.name.length > 0);
    assert.equal(typeof p.label, 'string');
    assert.ok(p.tempo > 0 && p.spread > 0 && p.spread <= 1);
  }
});

test('no two performances open a flower the same way', () => {
  const shapes = BLOOM_VARIANTS.map((p) => shapeOf(p));
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      let d = 0;
      for (let k = 0; k < shapes[i].length; k++) d = Math.max(d, Math.abs(shapes[i][k] - shapes[j][k]));
      assert.ok(d >= 0.05, `${BLOOM_VARIANTS[i].label} and ${BLOOM_VARIANTS[j].label} open alike (${d.toFixed(3)})`);
    }
  }
});

test('a performance finishes every card inside the run', () => {
  for (const p of BLOOM_VARIANTS) {
    const timing = timingFor(p, GEOMETRY);
    for (let i = 0; i < GEOMETRY.count; i++) {
      const end = timing.start[i] + timing.span[i];
      assert.ok(end <= 1.0001, `${p.label} leaves card ${i} unfinished at ${end.toFixed(3)}`);
    }
  }
});

test('a visit deals every flower its own performance, and the next visit deals another', () => {
  const visits = [0, 1, 7, 424242];
  const sets = [];
  for (const nonce of visits) {
    const deal = dealPerformances(ORDER, nonce);
    assert.equal(deal.size, ORDER.length);
    const handed = new Set();
    for (const id of ORDER) {
      const index = deal.get(id);
      assert.ok(Number.isInteger(index) && index >= 0 && index < BLOOM_VARIANTS.length, `${id}: ${index}`);
      assert.ok(!handed.has(index), `${id} repeats a performance already dealt this visit`);
      handed.add(index);
    }
    sets.push([...deal.values()].join(','));
  }
  assert.equal(new Set(sets).size, sets.length, 'two visits dealt the same performances');
});
