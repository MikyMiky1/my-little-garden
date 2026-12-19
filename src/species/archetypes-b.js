import { TAU, rand, clamp, norm } from '../core/math.js';
import { ramp, mix } from '../core/color.js';
import { petal, stem, centre } from './parts.js';
import { ring } from './archetypes-a.js';

/**
 * Archetypes A11 to A20.
 *
 * The same contract as A1 to A10: a structural system, not a preset. Colour,
 * scale and rotation arrive from the species and are never what makes two of
 * these read as different plants.
 */

const jit = (rng, base, amount) => base * (1 + rand(rng, -amount, amount));
const countOf = (sp, rng) => Math.max(1, Math.round(rand(rng, sp.petal.count[0], sp.petal.count[1])));
const stemOf = (s, sp, ctx, over = {}) =>
  stem(s, {
    height: sp.height * ctx.k,
    bend: 0.1,
    form: sp.stem.form,
    color: ctx.pal.stem,
    thickness: 0.05,
    leaves: sp.stem.leaves,
    leafShape: sp.stem.leaf,
    leafColor: ctx.pal.leaf,
    ...over,
  });

/* A11: a globe of overlapping bracts, with the florets as a tuft on top */
export const A11 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const top = [info.top[0], info.top[1] + 0.1 * k, info.top[2]];
  const radius = 0.2 * k;
  const form = sp.s.bractForm;
  const layers = sp.s.bractLayers || 4;

  for (let L = 0; L < layers; L++) {
    const f = L / Math.max(1, layers - 1);
    const ringR = radius * (1 - f * 0.15);
    const count = Math.max(5, Math.round(6 + L * 1.4));

    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + L * 0.45;
      const at = [top[0] + Math.cos(a) * ringR * 0.35, top[1] - radius * 0.5 + f * radius * 1.2, top[2] + Math.sin(a) * ringR * 0.35];
      petal(s, {
        base: at,
        angle: a,
        tilt: form === 'spiny' ? 1.15 - f * 0.3 : form === 'large-bowl' ? 1.35 - f * 0.4 : 1.5 - f * 0.6,
        length: (form === 'large-bowl' ? 0.3 : form === 'imbricate-open' ? 0.2 : 0.17) * k * (1 - f * 0.25),
        width: (form === 'spiny' ? 0.05 : 0.11) * k,
        curl: sp.petal.curl * (form === 'spiny' ? 0.4 : 1),
        twist: sp.petal.twist,
        shape: form === 'spiny' ? 'lance' : 'obovate',
        size: 0.017,
        color: (u, v) => ramp(pal.stops, clamp(0.15 + f * 0.4 + v * 0.5)),
        start: 0.36 + f * 0.1,
        span: 0.2,
        shade: (u, v) => 0.6 + 0.4 * v,
      });
    }
  }

  if (sp.s.tuft) {
    const n = Math.round(16 + sp.petal.count[1] * 2);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996;
      const r = radius * 0.35 * Math.sqrt(i / n);
      petal(s, {
        base: [top[0] + Math.cos(a) * r, top[1] + radius * 0.75, top[2] + Math.sin(a) * r],
        angle: a,
        tilt: 0.5 + rand(rng, -0.2, 0.2),
        length: 0.1 * k,
        width: 0.02 * k,
        curl: 0.2,
        twist: 0.1,
        shape: 'linear',
        size: 0.012,
        color: (u, v) => ramp([pal.stops[2], pal.stops[3]], v),
        start: 0.5 + (i / n) * 0.16,
        span: 0.16,
      });
    }
  }

  if (sp.centre.type !== 'none') {
    centre(s, { type: sp.centre.type, at: [top[0], top[1] + radius * 0.5, top[2]], radius: (sp.centre.size || 0.05) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.46 });
  }
};

/* A12: one bract, wrapped, with a spadix inside it */
export const A12 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const top = sp.stem.form === 'none' ? [0, 0.3 * k, 0] : [info.top[0], info.top[1], info.top[2]];
  const form = sp.s.spatheForm;
  const lean = form === 'hooded' ? 0.15 : form === 'funnel' ? 0.35 : 0.5;

  petal(s, {
    base: [top[0], top[1] - 0.06 * k, top[2]],
    angle: rand(rng, 0, TAU),
    tilt: lean,
    length: (form === 'white-flat' ? 0.55 : 0.62) * k,
    width: (form === 'funnel' ? 0.3 : 0.26) * k,
    curl: clamp(sp.petal.curl + (form === 'funnel' ? 0.35 : 0.2)),
    twist: sp.petal.twist + (form === 'hooded' ? 0.35 : 0.2),
    shape: sp.petal.shape,
    size: 0.022,
    color: (u, v) => ramp(pal.stops, clamp(0.15 + v * 0.8 + u * 0.05)),
    start: 0.4,
    span: 0.26,
    shade: (u, v) => 0.6 + 0.45 * v,
  });

  // the spadix
  const spadixLen = sp.s.spadixLen * k;
  s.rope({
    curve: (t) => ({ p: [top[0] + 0.02 * k, top[1] + t * spadixLen, top[2]], tangent: [0, 1, 0] }),
    steps: 14,
    size: (sp.s.spadix === 'bumpy' ? 0.045 : 0.03) * k,
    sides: 3,
    taper: (t) => 1 - t * 0.4,
    color: (t) => ramp([pal.stops[1], pal.stops[3]], t),
    start: 0.42,
    span: 0.2,
  });

  if (sp.s.spotted) {
    s.dots({
      count: 22,
      mark: 'grain',
      size: 0.014,
      at: (t, i) => {
        const a = i * 2.39996;
        return { p: [top[0] + Math.cos(a) * 0.12 * k, top[1] + 0.1 * k + t * 0.3 * k, top[2] + Math.sin(a) * 0.1 * k] };
      },
      color: () => mix(pal.stops[0], pal.stops[2], 0.6),
      start: 0.5,
      span: 0.18,
    });
  }

  if (sp.centre.type !== 'none') {
    centre(s, { type: sp.centre.type, at: [top[0], top[1] + spadixLen, top[2]], radius: (sp.centre.size || 0.04) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.5 });
  }
};

/**
 * A13: a capitulum of tubes with no rays at all.
 *
 * This has to read as different from A2's filament puff at silhouette distance,
 * so the difference is built in rather than described: the head is a solid
 * cylinder or flat button, not a sphere of pedicels, and every tube ends in a
 * sharpened point that sticks out of the head, which a puff's round tuft never
 * does.
 */
export const A13 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const heads = sp.s.heads || 1;
  const headR = (sp.centre.size || 0.06) * k;
  const form = sp.s.headForm;

  for (let h = 0; h < heads; h++) {
    const at = [info.top[0] + (h - (heads - 1) / 2) * 0.2 * k, info.top[1] + (form === 'cluster' ? 0.06 : 0.1) * k, info.top[2]];

    // the solid head the tubes come out of
    s.sheet({
      size: 0.026,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const a = u * TAU;
        const r = headR * Math.sqrt(v);
        const y = form === 'ball' ? at[1] + Math.cos(Math.PI * (0.5 - v * 0.5)) * headR * 0.9 : at[1];
        return { p: [at[0] + Math.cos(a) * r, y, at[2] + Math.sin(a) * r] };
      },
      color: () => mix(pal.stops[0], pal.stops[1], 0.5),
      start: 0.34,
      span: 0.2,
    });

    // tubes over the surface, each with a sharpened tip
    const tubes = Math.round(30 + sp.petal.count[1] * 6);
    for (let i = 0; i < tubes; i++) {
      const t = (i + 0.5) / tubes;
      const a = i * 2.39996;
      const rr = headR * Math.sqrt(t);
      const y = form === 'ball' ? at[1] + Math.cos(Math.PI * (0.5 - t * 0.5)) * headR * 0.9 : at[1];
      const p0 = [at[0] + Math.cos(a) * rr, y, at[2] + Math.sin(a) * rr];
      const tipLen = sp.s.tubeLen * k * (1 + rand(rng, -0.2, 0.4));
      const dir = norm([Math.cos(a) * 0.5, form === 'ball' ? 0.9 : 1, Math.sin(a) * 0.5]);

      s.rope({
        curve: (u) => ({ p: [p0[0] + dir[0] * tipLen * u, p0[1] + dir[1] * tipLen * u, p0[2] + dir[2] * tipLen * u], tangent: dir }),
        steps: 2,
        size: 0.016 * k,
        sides: 1,
        color: (u) => ramp(pal.stops, 0.55 + u * 0.4),
        start: 0.44 + (i / tubes) * 0.16,
        span: 0.14,
      });

      // the sharpened tip: a streak card laid along the tube, which reads as a
      // point rather than the round tuft a filament puff ends in
      s.dots({
        count: 1,
        mark: sp.s.tubeTip === 'sharp' ? 'streak' : 'dot',
        size: sp.s.tubeTip === 'sharp' ? 0.05 * k : 0.03 * k,
        at: () => ({
          p: [p0[0] + dir[0] * tipLen * 1.15, p0[1] + dir[1] * tipLen * 1.15, p0[2] + dir[2] * tipLen * 1.15],
          n: dir,
          roll: Math.PI * 0.5,
        }),
        color: () => ramp(pal.stops, 0.95),
        start: 0.5 + (i / tubes) * 0.16,
        span: 0.14,
      });
    }
  }
};

/* A14: bracts and florets stacked up a vertical column */
export const A14 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const base = sp.stem.form === 'none' ? [0, 0.2 * k, 0] : info.top;
  const form = sp.s.columnForm;
  const stack = Math.max(4, sp.s.bracts || 6);
  const height = (form === 'poker' ? 0.42 : form === 'woody-hooked' ? 0.34 : form === 'tiered-tubes' ? 0.4 : 0.3) * k;

  for (let n = 0; n < stack; n++) {
    const f = n / Math.max(1, stack - 1);
    const y = base[1] + f * height;
    const shrink = 1 - f * 0.4;
    const count = Math.max(4, Math.round(countOf(sp, rng) * 0.8));

    // the bract of this tier, when the species has bracts
    if (sp.s.bracts) {
      for (let b = 0; b < 2; b++) {
        petal(s, {
          base: [base[0], y - 0.02 * k, base[2]],
          angle: (n / stack) * TAU + b * Math.PI,
          tilt: form === 'narrow' ? 1.3 : 1.0,
          length: 0.1 * k * shrink,
          width: 0.05 * k * shrink,
          curl: 0.3,
          twist: 0.1,
          shape: 'lance',
          size: 0.016,
          color: (u, v) => ramp(pal.stops, clamp(0.1 + f * 0.5 + v * 0.3)),
          start: 0.36 + f * 0.28,
          span: 0.16,
        });
      }
    }

    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + n * 0.7;
      petal(s, {
        base: [base[0], y, base[2]],
        angle: a,
        tilt: form === 'tiered-tubes' ? 1.7 : form === 'woody-hooked' ? 1.5 : 0.8 - f * 0.2,
        length: (form === 'tiered-tubes' ? 0.08 : 0.14) * k * shrink,
        width: (form === 'tiered-tubes' ? 0.05 : 0.08) * k * shrink,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.016,
        color: (u, v) => ramp(pal.stops, clamp(0.15 + f * 0.55 + v * 0.35)),
        start: sp.s.openOrder === 'bottom-up' ? 0.38 + f * 0.3 : 0.66 - f * 0.28,
        span: 0.18,
      });
    }
  }

  if (sp.centre.type !== 'none') {
    centre(s, { type: sp.centre.type, at: [base[0], base[1] + height + 0.02 * k, base[2]], radius: (sp.centre.size || 0.05) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.54 });
  }
};

/* A15: a succulent rosette, no stem, with a scape */
export const A15 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const layers = sp.petal.layers;
  let radius = 0.34 * k;
  const leafForm = sp.s.leafForm;

  for (let L = 0; L < layers; L++) {
    const f = L / Math.max(1, layers);
    const count = Math.round(countOf(sp, rng) * (1 - f * 0.25));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + L * 0.5 + rand(rng, -0.05, 0.05);
      petal(s, {
        base: [0, 0.02 + f * 0.06, 0],
        angle: a,
        tilt: leafForm === 'tight' ? 1.2 - f * 0.4 : leafForm === 'spiny' ? 0.9 - f * 0.3 : 1.45 - f * 0.35,
        length: radius * (1 - f * 0.1) * (leafForm === 'spiny' ? 1.3 : 1),
        width: radius * (leafForm === 'spoon' ? 0.7 : leafForm === 'spiny' ? 0.28 : 0.55),
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.022,
        color: (u, v) => ramp(pal.stops, clamp(0.25 + f * 0.35 + v * 0.4)),
        start: 0.36 + f * 0.12,
        span: 0.22,
        shade: (u, v) => 0.5 + 0.5 * v,
      });
    }
    radius *= 0.72;
  }

  if (sp.s.scapeBloom) {
    const scape = sp.s.scape;
    const dir = scape === 'side' ? [0.5, 1, 0.2] : scape === 'branched' ? [0.15, 1, 0] : [0, 1, 0];
    const len = (scape === 'tall' ? 0.7 : scape === 'terminal' ? 0.45 : 0.4) * k;
    s.rope({
      curve: (t) => ({ p: [dir[0] * t * len, 0.12 + t * len, dir[2] * t * len], tangent: norm(dir) }),
      steps: 14,
      size: 0.02 * k,
      sides: 2,
      color: () => pal.stem,
      start: 0.3,
      span: 0.18,
      m: 1,
    });

    const heads = scape === 'branched' ? 3 : 1;
    for (let h = 0; h < heads; h++) {
      const at = [dir[0] * len + (h - (heads - 1) / 2) * 0.12 * k, 0.12 + len, dir[2] * len];
      ring(s, sp, ctx, {
        count: Math.max(4, Math.round(countOf(sp, rng) * 0.5)),
        base: at,
        tilt: 0.9,
        length: 0.12 * k,
        width: 0.06 * k,
        start: 0.48,
        size: 0.014,
        colorAt: (u, v) => ramp(pal.stops, 0.4 + v * 0.5),
      });
    }
  }

  if (sp.centre.type !== 'none') {
    centre(s, { type: sp.centre.type, at: [0, 0.12 * k, 0], radius: (sp.centre.size || 0.05) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.56 });
  }
};

/* A16: tepals in two whorls on a bare scape */
export const A16 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.08 });
  const scapeH = sp.s.scape * k;
  const top = sp.stem.form === 'none' ? [0, scapeH, 0] : [info.top[0], info.top[1], info.top[2]];
  const at = sp.s.nod ? [top[0], top[1] - 0.02 * k, top[2]] : top;
  const whorls = sp.s.whorls || 2;
  const raceme = sp.s.raceme || 0;

  for (let w = 0; w < whorls; w++) {
    const n = Math.max(3, countOf(sp, rng));
    const outer = w === 0;
    ring(s, sp, ctx, {
      count: n,
      base: at,
      tilt: sp.s.nod ? 2.2 : outer ? 0.7 : 0.5,
      length: (outer ? 0.36 : 0.32) * k * (outer ? sp.s.outerRatio : 1),
      width: (outer ? 0.17 : 0.14) * k,
      start: 0.4 + w * 0.05,
      phase: w * (TAU / (2 * n)),
      size: 0.02,
      colorAt: (u, v) => ramp(pal.stops, clamp(0.2 + w * 0.12 + v * 0.7)),
    });
  }

  if (raceme) {
    for (let i = 0; i < raceme; i++) {
      const t = 0.35 + (i / raceme) * 0.6;
      const p = info.at(t);
      ring(s, sp, ctx, {
        count: Math.max(4, Math.round(countOf(sp, rng) * 0.5)),
        base: p,
        tilt: 1.4,
        length: 0.09 * k,
        width: 0.05 * k,
        start: 0.42 + (i / raceme) * 0.2,
        size: 0.012,
        colorAt: (u, v) => ramp(pal.stops, 0.3 + v * 0.6),
      });
    }
  }

  centre(s, { type: sp.centre.type === 'none' ? 'stamens' : sp.centre.type, at: [at[0], at[1] + 0.02 * k, at[2]], radius: (sp.centre.size || 0.04) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.5 });
};

/* A17: petals packed into a ball */
export const A17 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.06 });
  const top = sp.stem.form === 'none' ? [0, 0.4 * k, 0] : [info.top[0], info.top[1], info.top[2]];
  const layers = sp.petal.layers;
  const ball = sp.s.ball;

  if (sp.s.calyx) {
    for (let i = 0; i < 5; i++) {
      petal(s, {
        base: [top[0], top[1] - 0.02 * k, top[2]],
        angle: (i / 5) * TAU,
        tilt: 0.4,
        length: 0.14 * k,
        width: 0.06 * k,
        curl: 0.4,
        twist: 0,
        shape: 'lance',
        size: 0.018,
        color: (u, v) => ramp([pal.leaf, pal.stem], v),
        start: 0.34,
        span: 0.16,
      });
    }
  }

  for (let L = 0; L < layers; L++) {
    const f = L / Math.max(1, layers - 1 || 1);
    const count = Math.round(rand(rng, sp.petal.count[0], sp.petal.count[1]));
    ring(s, sp, ctx, {
      count,
      base: [top[0], top[1] + f * 0.14 * k * ball, top[2]],
      tilt: 1.35 - f * (sp.s.innerClose ? 1.2 : 0.9),
      length: (0.2 - f * 0.1) * k,
      width: (0.1 - f * 0.03) * k,
      start: 0.4 + f * 0.14,
      span: 0.2,
      phase: L * 0.7,
      size: 0.015,
      colorAt: (u, v) => ramp(pal.stops, clamp(0.25 + f * 0.3 + v * 0.45)),
    });
  }

  if (sp.centre.type !== 'none') {
    centre(s, { type: sp.centre.type, at: [top[0], top[1] + 0.16 * k * ball, top[2]], radius: (sp.centre.size || 0.05) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.56 });
  }
};

/* A18: wide tepals held open, stamens out in the middle */
export const A18 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.12 });
  const heads = sp.s.heads || 1;

  for (let h = 0; h < heads; h++) {
    const at = sp.s.umbel
      ? [info.top[0] + Math.cos((h / heads) * TAU) * 0.16 * k, info.top[1] + 0.04 * k, info.top[2] + Math.sin((h / heads) * TAU) * 0.16 * k]
      : [info.top[0] + (h - (heads - 1) / 2) * 0.2 * k, info.top[1] - h * 0.08 * k, info.top[2]];

    for (let L = 0; L < sp.petal.layers; L++) {
      ring(s, sp, ctx, {
        count: countOf(sp, rng),
        base: at,
        tilt: sp.s.base === 'trumpet' ? 0.6 + L * 0.2 : 0.9 + L * 0.2,
        length: 0.4 * k,
        width: 0.16 * k * sp.s.tepalWidth,
        start: 0.4 + L * 0.05,
        phase: L * 0.5,
        size: 0.02,
        colorAt: (u, v) => ramp(pal.stops, clamp(0.25 + v * 0.75)),
      });
    }

    if (sp.s.spots) {
      s.dots({
        count: 18,
        mark: 'grain',
        size: 0.012,
        at: (t, i) => {
          const a = i * 2.39996;
          const r = 0.1 * k * Math.sqrt(t);
          return { p: [at[0] + Math.cos(a) * r, at[1] + 0.02, at[2] + Math.sin(a) * r] };
        },
        color: () => mix(pal.stops[0], pal.stops[1], 0.5),
        start: 0.5,
        span: 0.18,
      });
    }

    centre(s, { type: sp.centre.type === 'none' ? 'stamens' : sp.centre.type, at: [at[0], at[1] + 0.02 * k, at[2]], radius: (sp.centre.size || 0.06) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.5 });
  }
};

/* A19: tiers of two-lipped florets at the nodes of a square stem */
export const A19 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const tiers = sp.s.tiers || 6;
  const form = sp.s.tierForm;

  for (let n = 0; n < tiers; n++) {
    const f = n / Math.max(1, tiers - 1);
    const t = 0.3 + f * 0.66;
    const at = info.at(t);
    const count = Math.max(3, Math.round(countOf(sp, rng) * (form === 'axillary' ? 0.8 : 1)));
    const shrink = 1 - f * 0.35;

    for (let i = 0; i < count; i++) {
      // two lips: an upper hood and a lower lip, on opposite sides. The whorl
      // keeps to two ranks rather than ringing the stem, which is what makes
      // a salvia a spike and not a fuzzy ball
      const a = (i % 2) * Math.PI + n * 0.55 + (rng() - 0.5) * 0.5;
      petal(s, {
        base: at,
        angle: a,
        tilt: sp.s.lip === 'hooded' ? 0.6 : 1.1,
        length: 0.16 * k * shrink,
        width: 0.08 * k * shrink,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.014,
        color: (u, v) => ramp(pal.stops, clamp(0.2 + f * 0.4 + v * 0.4)),
        start: 0.42 + f * 0.24,
        span: 0.18,
      });
      petal(s, {
        base: at,
        angle: a + Math.PI,
        tilt: 1.8,
        length: 0.13 * k * shrink,
        width: 0.09 * k * shrink,
        curl: sp.petal.curl * 0.7,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.014,
        color: (u, v) => ramp(pal.stops, clamp(0.15 + f * 0.4 + v * 0.4)),
        start: 0.44 + f * 0.24,
        span: 0.18,
      });
    }

    if (sp.centre.type !== 'none' && form !== 'axillary') {
      centre(s, { type: sp.centre.type, at, radius: 0.02 * k, colors: [pal.stops[1], pal.stops[3]], start: 0.46 + f * 0.24 });
    }
  }
};

/* A20: a clock of seeds on threads */
export const A20 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.08 });
  const top = [info.top[0], info.top[1] + 0.16 * k, info.top[2]];
  const radius = sp.centre.size * k;
  const seeds = sp.s.seeds || 100;
  const form = sp.s.clockForm;

  for (let i = 0; i < seeds; i++) {
    // a sphere, a wide sphere, or a mass of feathery styles
    const y = form === 'feathery' ? rand(rng, -0.6, 1) : 1 - (i / Math.max(1, seeds - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const dir = [Math.cos(a) * r, y, Math.sin(a) * r];
    const tip = [top[0] + dir[0] * radius, top[1] + dir[1] * radius * (form === 'large' ? 1.1 : 0.95), top[2] + dir[2] * radius];

    s.rope({
      curve: (t) => ({ p: [top[0] + dir[0] * radius * t, top[1] + dir[1] * radius * t, top[2] + dir[2] * radius * t], tangent: dir }),
      steps: 3,
      size: 0.009,
      sides: 1,
      color: () => mix(pal.stops[1], pal.stops[3], 0.6),
      start: 0.38 + (i / seeds) * 0.2,
      span: 0.16,
    });

    if (sp.s.pappus === 'feather') {
      for (let f = 0; f < 3; f++) {
        s.dots({
          count: 1,
          mark: 'streak',
          size: 0.05 * k,
          at: () => ({ p: tip, n: dir, roll: f * 1.05 }),
          color: () => ramp(pal.stops, 0.9),
          start: 0.48 + (i / seeds) * 0.2,
          span: 0.14,
        });
      }
    } else {
      s.dots({
        count: 1,
        mark: 'dot',
        size: (sp.s.pappus === 'coarse' ? 0.045 : 0.032) * k,
        at: () => ({ p: tip, n: dir }),
        color: () => ramp(pal.stops, 0.9),
        start: 0.48 + (i / seeds) * 0.2,
        span: 0.16,
      });
    }
  }

  // a few seeds already loose
  s.dots({
    count: 18,
    mark: 'dot',
    size: 0.03 * k,
    at: (t) => ({ p: [top[0] + 0.3 * k + t * 0.7 * k, top[1] + t * 0.5 * k, top[2] - 0.1 + t * 0.3 * k] }),
    color: () => mix(pal.stops[3], '#ffffff', 0.3),
    start: (t) => 0.6 + t * 0.3,
    span: 0.24,
    shade: 0.85,
  });
};
