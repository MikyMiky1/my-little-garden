import { TAU, rand, clamp, norm, add, mul, fibonacciSphere } from '../core/math.js';
import { ramp, mix } from '../core/color.js';
import { petal, stem, centre, bud, cup } from './parts.js';

/**
 * Archetypes A1 to A10.
 *
 * Each function is a structural system: it decides the petal or bract anatomy,
 * the centre or inflorescence construction, the stem and leaf habit, and the
 * bloom habit. The species hands over its numbers and its own structural block;
 * the archetype decides what those numbers mean.
 */

const jit = (rng, base, amount) => base * (1 + rand(rng, -amount, amount));

/** A ring of petals round an axis. */
export function ring(s, sp, ctx, o) {
  const { pal, k, rng } = ctx;
  const { count, base, tilt, length, width, start, span = 0.22, colorAt, twist, curl, phase = 0, size = 0.02 } = o;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + phase + rand(rng, -0.06, 0.06);
    petal(s, {
      base,
      angle,
      tilt: tilt + rand(rng, -0.05, 0.05),
      length: jit(rng, length, 0.07),
      width: jit(rng, width, 0.1),
      curl: curl ?? sp.petal.curl,
      twist: twist ?? sp.petal.twist,
      shape: sp.petal.shape,
      size,
      color: (u, v) => colorAt(u, v, i / count),
      start: start + rand(rng, 0, 0.05),
      span,
      shade: (u, v) => 0.55 + 0.5 * v,
    });
  }
}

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

export const A1 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const top = sp.stem.form === 'none' ? [0, 0.45 * k, 0] : [info.top[0], info.top[1], info.top[2]];
  const face = sp.s.discForm;
  const discR = sp.centre.size * k;

  // the face behind the seeds
  s.sheet({
    size: 0.03,
    u: [0, 1],
    v: [0, 1],
    surface: (u, v) => {
      const a = u * TAU;
      const r = discR * Math.sqrt(v);
      const rise = face === 'cone' ? (1 - v) * discR * 0.9 : face === 'dome' ? Math.cos(v * Math.PI * 0.5) * discR * 0.5 : 0;
      return { p: [top[0] + Math.cos(a) * r, top[1] + rise, top[2] + Math.sin(a) * r], n: [0, 1, 0] };
    },
    color: () => mix(pal.stops[0], pal.stops[1], 0.4),
    start: 0.34,
    span: 0.2,
  });

  // rays, in one or two rings, held flat or reflexed
  for (let L = 0; L < sp.s.rayRings; L++) {
    const outer = 1 - L / sp.s.rayRings;
    ring(s, sp, ctx, {
      count: countOf(sp, rng),
      base: [top[0], top[1] + (face === 'cone' ? discR * 0.5 : 0), top[2]],
      // reflex pushes the rays past flat and down behind the head, which is the
      // outline of a black-eyed susan; without it the ring lies out flat
      tilt: 1.26 + outer * 0.14 + (sp.s.reflex || 0) * 1.7,
      length: discR * (1.4 + outer * 0.7) * sp.s.rayLen,
      width: (0.07 + outer * 0.03) * k * (sp.s.rayWidth || 1),
      start: 0.42 + L * 0.05,
      phase: L * 0.5,
      size: 0.017,
      colorAt: (u, v) => ramp(pal.stops, clamp(0.35 + v * 0.65)),
    });
  }

  centre(s, { type: 'disc', at: [top[0], top[1] + 0.03, top[2]], radius: discR, colors: [pal.stops[0], pal.stops[2]], start: 0.46 });
};

export const A2 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: sp.s.puffForm === 'nodding-airy' ? 0.3 : 0.08 });
  const form = sp.s.puffForm;
  const top = [info.top[0], info.top[1] + 0.14 * k, info.top[2]];
  const radius = 0.2 * k;
  const florets = Math.round(24 + sp.petal.count[1] * 2.4);

  const dirs = form === 'hemisphere' ? fibonacciSphere(florets, 1).map((d) => [d[0], Math.abs(d[1]), d[2]]) : fibonacciSphere(florets, 1);

  dirs.forEach((d, i) => {
    const pedicel = sp.s.pedicel * k;
    const drop = sp.s.floretDrop * k;
    const at = [top[0] + d[0] * radius, top[1] + d[1] * radius, top[2] + d[2] * radius];

    s.rope({
      curve: (t) => ({
        p: [top[0] + d[0] * radius * t, top[1] + d[1] * radius * t - drop * t * t, top[2] + d[2] * radius * t],
        tangent: d,
      }),
      steps: 3,
      size: 0.009 * pedicel,
      sides: 1,
      color: () => pal.stem,
      start: 0.4 + (i / florets) * 0.16,
      span: 0.14,
    });

    const n = Math.max(3, Math.round(countOf(sp, rng) * 0.6));
    for (let p = 0; p < n; p++) {
      petal(s, {
        base: at,
        angle: (p / n) * TAU + i,
        tilt: sp.s.tip === 'dangling' ? 2.3 : 1.1 + rand(rng, -0.2, 0.2),
        length: (sp.s.tip === 'tubular' ? 0.1 : 0.07) * k,
        width: 0.045 * k,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.012,
        color: (u, v) => ramp(pal.stops, 0.3 + (d[1] * 0.5 + 0.5) * 0.4 + v * 0.3),
        start: 0.44 + (i / florets) * 0.2,
        span: 0.16,
      });
    }
  });

  if (sp.centre.type !== 'none') {
    centre(s, { type: 'cluster', at: top, radius: radius * 0.7, colors: [pal.stops[1], pal.stops[3]], start: 0.44 });
  }
};

export const A3 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: sp.stem.form === 'trailing' ? 0.35 : 0.12 });
  const heads = sp.s.heads || 1;
  const tubeLen = 0.18 * sp.s.tube * k;

  for (let h = 0; h < heads; h++) {
    const spread = heads > 1 ? (h / (heads - 1) - 0.5) * 0.5 : 0;
    const base = [info.top[0] + spread * k, info.top[1] - (sp.s.faceAngle === 'down' ? tubeLen * 0.6 : 0), info.top[2] + spread * 0.3];

    // the fused tube, widening toward the mouth
    s.rope({
      curve: (t) => ({
        p: [base[0], base[1] + t * tubeLen, base[2] + Math.sin(t * 2) * 0.02 * k],
        tangent: [0, 1, 0],
      }),
      steps: 16,
      size: 0.05 * k,
      sides: 3,
      taper: (t) => 0.5 + t * 1.0,
      color: (t) => ramp(pal.stops, 0.2 + t * 0.5),
      start: 0.32 + h * 0.03,
      span: 0.2,
      m: 1,
    });

    const mouth = [base[0], base[1] + tubeLen, base[2]];
    const tilt = sp.s.faceAngle === 'down' ? 2.3 : sp.s.faceAngle === 'out' ? 0.78 : 0.55;
    const lobes = sp.s.lobes || 5;

    for (let p = 0; p < lobes; p++) {
      petal(s, {
        base: mouth,
        angle: (p / lobes) * TAU + h,
        tilt,
        length: 0.26 * k,
        width: 0.24 * k,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.018,
        color: (u, v) => ramp(pal.stops, clamp(0.35 + v * 0.65)),
        start: 0.44 + h * 0.03,
        span: 0.22,
      });
    }

    centre(s, {
      type: sp.centre.type === 'none' ? 'stamens' : sp.centre.type,
      at: [mouth[0], mouth[1] + 0.02 * k, mouth[2]],
      radius: 0.06 * k,
      colors: [pal.stops[1], pal.stops[3]],
      start: 0.5,
    });
  }
};

export const A4 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.08 });
  const heads = sp.s.heads || 1;

  for (let h = 0; h < heads; h++) {
    const at = [info.top[0] + (h - (heads - 1) / 2) * 0.16 * k, info.top[1] - h * 0.1 * k, info.top[2]];
    const L = 0.3 * k;
    const W = (sp.s.petals === 'wide' ? 0.17 : sp.s.petals === 'twisted' ? 0.12 : 0.1) * k;

    // two wings
    [-1, 1].forEach((side, i) => {
      petal(s, {
        base: at,
        angle: side > 0 ? 0 : Math.PI,
        tilt: sp.s.petals === 'twisted' ? 1.5 : 1.2,
        length: L,
        width: W,
        curl: sp.petal.curl,
        twist: sp.petal.twist * side * (sp.s.petals === 'twisted' ? 3 : 1),
        shape: sp.petal.shape,
        size: 0.019,
        color: (u, v) => ramp(pal.stops, 0.3 + v * 0.6),
        start: 0.42 + i * 0.03,
        span: 0.22,
      });
    });

    // the hood
    petal(s, {
      base: at,
      angle: Math.PI / 2,
      tilt: 0.5,
      length: L * 0.8,
      width: W * 0.6,
      curl: sp.petal.curl * 0.8,
      twist: sp.petal.twist,
      shape: sp.petal.shape,
      size: 0.019,
      color: (u, v) => ramp(pal.stops, 0.35 + v * 0.6),
      start: 0.44,
      span: 0.22,
    });

    // two sepals down
    [-1, 1].forEach((side, i) => {
      petal(s, {
        base: at,
        angle: -Math.PI / 2 + side * 0.6,
        tilt: 1.9,
        length: L * 0.7,
        width: W * 0.45,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.018,
        color: (u, v) => ramp(pal.stops, 0.25 + v * 0.6),
        start: 0.46 + i * 0.02,
        span: 0.2,
      });
    });

    // the lip: the part that makes it an orchid
    // the lip: the part that makes it an orchid. A broad lip is a flat plane
    // with a slight twist, which is what makes it a lip at phone width.
    if (sp.s.lip === 'broad') {
      s.sheet({
        size: 0.018,
        u: [0, 1],
        v: [0, 1],
        surface: (u, v) => {
          const w = (u - 0.5) * W * 2.8;
          const out = v * L * 1.1;
          const tw = sp.petal.twist * 0.7 * (v - 0.5);
          return {
            p: [
              at[0] + w * Math.cos(tw) - out * 0.1,
              at[1] - out * 0.5 - Math.abs(w) * 0.1,
              at[2] + w * Math.sin(tw) - out * 0.22,
            ],
            up: [0, 1, 0],
          };
        },
        color: (u, v) => ramp([pal.stops[3], pal.stops[2], pal.stops[3]], v * 0.9),
        start: 0.48,
        span: 0.22,
        shade: (u, v) => 0.55 + 0.45 * v,
      });
    }

    const lipTilt = sp.s.lip === 'pouch' ? 2.5 : 2.1;
    if (sp.s.lip !== 'broad') petal(s, {
      base: at,
      angle: -Math.PI / 2,
      tilt: lipTilt,
      length: L * (sp.s.lip === 'small' ? 0.5 : 0.85),
      width: W * (sp.s.lip === 'flat' ? 0.9 : 1.1),
      curl: clamp(sp.petal.curl + (sp.s.lip === 'pouch' ? 0.45 : 0.2)),
      twist: sp.petal.twist + (sp.s.lip === 'clasping' ? 0.4 : 0.1),
      shape: sp.s.lip === 'pouch' ? 'orbicular' : 'obovate',
      size: 0.016,
      color: (u, v) => ramp([pal.stops[3], pal.stops[2], pal.stops[3]], v * 0.9),
      start: 0.48,
      span: 0.22,
    });

    if (sp.s.spur) {
      s.rope({
        curve: (t) => ({ p: [at[0], at[1] - 0.08 * k - t * 0.1 * k * sp.s.spur, at[2] - t * 0.08 * k], tangent: [0, -1, -1] }),
        steps: 6,
        size: 0.02 * k,
        sides: 2,
        color: () => pal.stops[1],
        start: 0.5,
        span: 0.18,
      });
    }

    if (sp.centre.type !== 'none') {
      centre(s, { type: sp.centre.type, at: [at[0], at[1] + 0.02 * k, at[2]], radius: 0.05 * k, colors: [pal.stops[2], pal.stops[3]], start: 0.5 });
    }
  }
};

export const A5 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const heads = sp.s.heads || 1;

  for (let h = 0; h < heads; h++) {
    const at = [info.top[0] + (h - (heads - 1) / 2) * 0.2 * k, info.top[1] - h * 0.12 * k, info.top[2]];

    // three falls, hanging out and down
    for (let i = 0; i < 3; i++) {
      petal(s, {
        base: at,
        angle: (i / 3) * TAU + 0.4,
        tilt: sp.s.fallAngle,
        length: 0.42 * k,
        width: 0.2 * k * sp.s.fallWidth,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.02,
        color: (u, v) => ramp(pal.stops, 0.2 + v * 0.7),
        start: 0.42 + h * 0.02,
        span: 0.24,
        shade: (u, v) => 0.6 + 0.4 * v,
      });

      if (sp.s.beard) {
        s.dots({
          count: 14,
          mark: 'grain',
          size: 0.014,
          at: (t) => {
            const a = (i / 3) * TAU + 0.4;
            const r = t * 0.2 * k;
            return { p: [at[0] + Math.cos(a) * r, at[1] - t * 0.18 * k, at[2] + Math.sin(a) * r] };
          },
          color: () => mix(pal.stops[3], '#ffe9a8', 0.5),
          start: 0.54,
          span: 0.2,
        });
      }
    }

    // three standards, standing up and folded
    for (let i = 0; i < 3; i++) {
      petal(s, {
        base: at,
        angle: (i / 3) * TAU + 0.4 + TAU / 6,
        tilt: sp.s.standards === 'upright' ? 0.5 : sp.s.standards === 'tall' ? 0.35 : 0.75,
        length: 0.34 * k,
        width: 0.13 * k,
        curl: sp.petal.curl * 0.8,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.02,
        color: (u, v) => ramp(pal.stops, 0.35 + v * 0.6),
        start: 0.46 + i * 0.02,
        span: 0.22,
      });
    }
  }
};

export const A6 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.14 });
  const at = [info.top[0], info.top[1], info.top[2]];
  const n = Math.max(4, countOf(sp, rng));

  for (let i = 0; i < n; i++) {
    petal(s, {
      base: at,
      angle: (i / n) * TAU + rand(rng, -0.05, 0.05),
      tilt: 0.7 + sp.s.cup * 0.9,
      length: 0.42 * k,
      width: 0.34 * k,
      // the crumple is a wave across the petal and a faster one along it
      curl: sp.petal.curl + sp.s.crumple * 0.5,
      twist: sp.petal.twist,
      shape: sp.petal.shape,
      size: 0.02,
      color: (u, v) => ramp(pal.stops, Math.pow(v, 0.7) * 0.85 + 0.1 * u),
      start: 0.4 + i * 0.03,
      span: 0.24,
      shade: (u, v) => 0.5 + 0.5 * v,
    });
  }

  centre(s, { type: 'disc', at: [at[0], at[1] + 0.02, at[2]], radius: sp.centre.size * k, colors: [pal.stops[0], pal.stops[2]], start: 0.46 });

  if (sp.s.dropEarly) {
    s.dots({
      count: 10,
      mark: 'dot',
      size: 0.03,
      at: (t) => ({ p: [at[0] + Math.sin(t * 9) * 0.4 * k, at[1] - 0.1 - t * 0.5 * k, at[2] + Math.cos(t * 7) * 0.3 * k] }),
      color: () => ramp(pal.stops, 0.8),
      start: (t) => 0.7 + t * 0.2,
      span: 0.2,
      shade: 0.7,
    });
  }
};

export const A7 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx);
  const tiers = sp.s.tiers || 9;
  const form = sp.s.floretForm;

  /**
   * Where the mass of a spike sits, which is the whole difference between the
   * species that grow this way. A foxglove is a one-sided droop, lavender is a
   * club with the weight at the top, mullein is an even woolly column and a
   * delphinium is a candelabra with gaps in it. Same tiers, same florets, four
   * outlines: on a phone the outline is the only thing that tells them apart.
   */
  const profile = sp.s.profile || 'taper';

  for (let n = 0; n < tiers; n++) {
    const f = n / Math.max(1, tiers - 1);
    let t = 0.34 + f * 0.64;
    let shrink = 1 - f * 0.5;
    let reach = 1;
    if (profile === 'club') {
      // narrow at the base, swelling into a head at the top
      t = 0.46 + f * 0.5;
      shrink = 0.42 + f * 0.95;
      reach = 0.75 + f * 0.7;
    } else if (profile === 'column') {
      // an even band of mass from bottom to top, wide and dense
      t = 0.38 + f * 0.6;
      shrink = 1.0;
      reach = 1.15;
    } else if (profile === 'candelabra') {
      // tiers in spaced pairs, reaching out: gaps are the point
      t = 0.4 + f * 0.58;
      shrink = n % 2 ? 0.5 : 1.15;
      reach = 1.45;
    } else if (profile === 'droop') {
      // the lower florets hang wide and the spire narrows as it climbs
      t = 0.36 + f * 0.62;
      shrink = 1.2 - f * 0.55;
      reach = 1.1;
    }
    const at = info.at(t);
    const petals = Math.max(3, countOf(sp, rng));
    const side = sp.s.oneSided ? 0.35 : 1;

    for (let p = 0; p < petals; p++) {
      const a = (p / petals) * TAU + n * 1.1;
      const tilt =
        form === 'tubular' ? 1.9
          : form === 'bilabiate' ? 1.1
            : form === 'fluffy' ? 0.6
              : form === 'spurred' ? 1.5
                : 1.3;
      petal(s, {
        base: at,
        angle: a,
        tilt,
        length: 0.1 * k * shrink * reach * (form === 'fluffy' ? 1.5 : 1),
        width: 0.06 * k * shrink,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.013,
        color: (u, v) => ramp(pal.stops, clamp(0.15 + f * 0.5 + v * 0.4)),
        start: sp.s.openOrder === 'top-down' ? 0.6 - f * 0.2 : 0.4 + f * 0.26,
        span: 0.18,
        shade: (u, v) => 0.6 + 0.4 * v,
      });
    }

    if (sp.centre.type !== 'none' && (form === 'bilabiate' || form === 'flat')) {
      centre(s, { type: sp.centre.type, at, radius: 0.02 * k, colors: [pal.stops[1], pal.stops[3]], start: 0.44 + f * 0.26 });
    }
  }
};

export const A8 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  // a stem that stands carries one bell at its tip; a stem that arches carries
  // a row of them under the arch
  const info = stemOf(s, sp, ctx, { bend: sp.stem.form === 'erect' ? 0.08 : 0.34 });
  const bells = sp.s.bells || 5;
  const form = sp.s.bellForm;
  const oneSided = sp.s.raceme === 'one-sided';
  const bellScale = sp.s.bellSize || 1;
  const alone = bells === 1;
  const dropBase = sp.s.bellDrop ?? (oneSided ? 0.09 : 0.07);
  const dropRise = sp.s.bellDropRise ?? (oneSided ? 0.12 : 0.04);

  for (let b = 0; b < bells; b++) {
    const f = b / bells;
    // a single bell sits at the top of its stem, not a third of the way up it
    const t = alone ? 0.93 : 0.22 + f * 0.72;
    const at = info.at(t);
    const shrink = (1 - f * 0.28) * bellScale;
    // one-sided: every bell hangs off the same flank, and they sag further the
    // higher the stem climbs. alternate: they swing either side of it. At phone
    // size that is the difference between a bluebell and a campanula.
    // a one-sided raceme still needs air between the bells: they hang off
    // stalks of alternating length, so no two cups sit on top of each other
    const swing = alone ? 0 : oneSided ? (b % 2 ? 0.3 : 0.02) * k : (b % 2 ? 0.12 : -0.1) * k;
    const drop = (alone ? sp.s.bellDrop ?? 0.17 : dropBase + f * dropRise) * k;
    const bell = [at[0] + swing, at[1] - drop, at[2] + (oneSided ? 0.05 : (b % 2 ? -0.04 : 0.06)) * k];
    const mouth = (form === 'tiny' ? 0.1 : form === 'star-mouth' ? 0.2 : 0.15) * k * shrink;

    // the stalk the bell hangs from
    s.rope({
      curve: (u) => ({ p: [at[0] + u * swing, at[1] - u * drop, at[2] + u * (oneSided ? 0.05 : 0) * k], tangent: [0.6, -1, 0.3] }),
      steps: 6,
      size: 0.012 * k,
      sides: 2,
      color: () => pal.stem,
      start: 0.3 + (b / bells) * 0.2,
      span: 0.14,
    });

    // the bell itself: a real cup, not a ring of petals round a point
    const hang = sp.s.hangAngle >= 1.6;
    // a bell that hangs straight down shows its back to the camera; nod turns
    // the mouth toward the viewer so the bell reads as a bell
    const nod = sp.s.nod || (hang ? [0.16, -1, 0.08] : [0.3, -1, 0.16]);
    const axis = norm(nod);
    const depthK = form === 'star-mouth' ? 0.72 : 1.6;
    // where the mouth ends up, so the tips and the middle of the bell sit on
    // the mouth and not wherever a straight-down bell would have put them
    const mouthAt = add(bell, mul(axis, mouth * depthK * 1.85));
    cup(s, {
      at: bell,
      dir: nod,
      mouth,
      depth: mouth * depthK,
      flare: form === 'star-mouth' ? 2.6 : 1.5,
      lobes: 5,
      color: (u, v) =>
        form === 'checkered'
          ? ramp([pal.stops[0], pal.stops[2], pal.stops[1], pal.stops[3]], (u * 3 + v * 2) % 1)
          : ramp(pal.stops, 0.25 + v * 0.65),
      size: 0.02,
      start: 0.42 + (b / bells) * 0.2,
      span: 0.18,
    });

    // the little skirt of reflexed tips at the mouth
    if (form === 'star-mouth' || form === 'checkered') {
      const tips = Math.max(4, countOf(sp, rng));
      for (let p = 0; p < tips; p++) {
        petal(s, {
          base: [mouthAt[0], mouthAt[1], mouthAt[2]],
          angle: (p / tips) * TAU,
          tilt: 2.5,
          length: mouth * 0.6,
          width: mouth * 0.45,
          curl: sp.petal.curl,
          twist: sp.petal.twist,
          shape: sp.petal.shape,
          size: 0.014,
          color: (u, v) => ramp(pal.stops, 0.5 + v * 0.5),
          start: 0.56 + (b / bells) * 0.2,
          span: 0.14,
        });
      }
    }

    if (sp.centre.type !== 'none' && sp.centre.type !== 'disc') {
      centre(s, { type: sp.centre.type, at: mouthAt, radius: mouth * 0.35, colors: [pal.stops[2], pal.stops[3]], start: 0.52 });
    }
  }
};

export const A9 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.14 });
  const top = info.top;
  const form = sp.s.umbelForm;
  const spokes = sp.s.spokes || 8;
  const ringRadius = 0.26 * k;

  // an involucre of bracts under the umbel, when the species has them
  if (sp.s.bracts) {
    for (let i = 0; i < sp.s.bracts; i++) {
      petal(s, {
        base: [top[0], top[1] - 0.02 * k, top[2]],
        angle: (i / sp.s.bracts) * TAU,
        tilt: 1.5,
        length: 0.12 * k,
        width: 0.05 * k,
        curl: 0.2,
        twist: 0.05,
        shape: 'lance',
        size: 0.016,
        color: (u, v) => ramp([pal.leaf, pal.stem], v),
        start: 0.3,
        span: 0.16,
      });
    }
  }

  if (form === 'peltate') {
    // a flat disc on a stalk, with florets standing on its face
    s.sheet({
      size: 0.03,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const a = u * TAU;
        const r = ringRadius * Math.sqrt(v);
        return { p: [top[0] + Math.cos(a) * r, top[1] + 0.02 * k, top[2] + Math.sin(a) * r], n: [0, 1, 0] };
      },
      color: () => mix(pal.stops[1], pal.leaf, 0.4),
      start: 0.32,
      span: 0.18,
    });
  }

  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU + rand(rng, -0.08, 0.08);
    const reach = ringRadius * (form === 'peltate' ? 0.55 : 1);
    const drop = form === 'hanging-sphere' ? 0.16 * k : 0.04 * k;
    const tip = [top[0] + Math.cos(a) * reach, top[1] + rand(rng, 0.02, 0.08) * k - drop, top[2] + Math.sin(a) * reach];

    s.rope({
      curve: (t) => ({
        p: [top[0] + (tip[0] - top[0]) * t, top[1] + (tip[1] - top[1]) * t, top[2] + (tip[2] - top[2]) * t],
        tangent: [Math.cos(a), 0.2, Math.sin(a)],
      }),
      steps: 5,
      size: 0.013,
      sides: 1,
      color: () => pal.stem,
      start: 0.32 + (i / spokes) * 0.08,
      span: 0.16,
      m: 1,
    });

    const n = Math.max(4, countOf(sp, rng));
    for (let p = 0; p < n; p++) {
      petal(s, {
        base: tip,
        angle: (p / n) * TAU + i,
        tilt: form === 'hanging-sphere' ? 2.2 : 1.25,
        length: 0.07 * k,
        width: 0.05 * k,
        curl: sp.petal.curl,
        twist: sp.petal.twist,
        shape: sp.petal.shape,
        size: 0.012,
        color: (u, v) => ramp(pal.stops, 0.3 + v * 0.6),
        start: 0.44 + (i / spokes) * 0.1,
        span: 0.16,
      });
    }
  }

  if (sp.centre.type !== 'none') {
    centre(s, { type: sp.centre.type, at: [top[0], top[1] + 0.04 * k, top[2]], radius: (sp.centre.size || 0.04) * k, colors: [pal.stops[1], pal.stops[3]], start: 0.46 });
  }
};

export const A10 = (s, sp, ctx) => {
  const { pal, k, rng } = ctx;
  const info = stemOf(s, sp, ctx, { bend: 0.16 });
  const heads = sp.s.heads || 1;

  for (let h = 0; h < heads; h++) {
    const at = [info.top[0] + (h - (heads - 1) / 2) * 0.18 * k, info.top[1] - h * 0.08 * k, info.top[2]];

    // the collar of bracts where the petals would be
    for (let i = 0; i < (sp.s.collar || 0); i++) {
      petal(s, {
        base: [at[0], at[1] - 0.02 * k, at[2]],
        angle: (i / Math.max(1, sp.s.collar)) * TAU,
        tilt: 1.35,
        length: 0.13 * k,
        width: 0.07 * k,
        curl: 0.3,
        twist: 0.05,
        shape: 'lance',
        size: 0.016,
        color: (u, v) => ramp([pal.leaf, pal.stem], v),
        start: 0.32,
        span: 0.18,
      });
    }

    // the boss: stamens, feathery styles, or a loose cloud
    const boss = sp.s.bossForm;
    if (boss === 'cloud') {
      s.dots({
        count: 40,
        mark: 'dot',
        size: 0.02,
        at: (t, i) => {
          const a = i * 2.39996;
          const r = 0.1 * k * Math.sqrt(t);
          return { p: [at[0] + Math.cos(a) * r, at[1] + 0.06 + Math.sin(a) * r * 1.4, at[2] + Math.sin(a) * r] };
        },
        color: () => ramp(pal.stops, 0.7),
        start: 0.44,
        span: 0.2,
        shade: 0.8,
      });
    } else {
      // a feathery boss is a brush on top of a body: dots alone read as dust
      if (boss === 'feathery') {
        centre(s, {
          type: 'stamens',
          at: [at[0], at[1] + sp.s.bossHeight * k * 0.6, at[2]],
          radius: sp.centre.size * k * 1.5 * (sp.s.bossScale || 1),
          colors: [pal.stops[1], pal.stops[3]],
          start: 0.4,
        });
      }
      centre(s, {
        type: boss === 'feathery' ? 'seedhead' : 'stamens',
        at: [at[0], at[1] + sp.s.bossHeight * k, at[2]],
        // a boss of stamens is the whole flower here, so it carries the frame;
        // a species with no petals at all needs it larger still to read at
        // phone width
        radius: sp.centre.size * k * 2.2 * (sp.s.bossScale || 1),
        colors: [pal.stops[1], pal.stops[3]],
        start: 0.44,
      });
    }
  }
};
