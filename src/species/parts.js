import { TAU, add, mul, norm, cross, sub, dot, rand, clamp } from '../core/math.js';
import { ramp } from '../core/color.js';

/**
 * The parts a flower is assembled from: a petal, a stem, a centre, a bud.
 *
 * Every archetype in archetypes.js is a different arrangement of these four, so
 * the difference between two species is structural rather than a different
 * shade of the same petal.
 *
 * A petal here is a surface with a real shape: it is wide or narrow at
 * different points along its length, it cups across its width, it curls back
 * along its length, and it can twist about its own axis. That is what stops a
 * flower reading as a flat cut-out.
 */

/**
 * Two numbers that set how the whole catalog reads at phone width.
 *
 * The camera frames whatever a flower builds, so absolute size means nothing;
 * only the bloom's size against the stem's matters. A bloom that is a small
 * thing on a tall stick reads as a stick. These two put the bloom at roughly
 * half the plant's height, which is where the hand-built flowers sit.
 */
const BLOOM = 1.85;
const STEM = 0.72;

const WIDTH_PROFILE = {
  lance: (v) => Math.sin(Math.PI * Math.pow(v, 0.55)),
  spatulate: (v) => Math.sin(Math.PI * Math.pow(v, 0.38)),
  obovate: (v) => Math.sin(Math.PI * Math.pow(v, 0.72)),
  linear: (v) => Math.sin(Math.PI * Math.pow(v, 0.85)) * 0.55,
  orbicular: (v) => Math.sqrt(Math.max(0, Math.sin(Math.PI * v))),
  fringed: (v) => Math.sin(Math.PI * Math.pow(v, 0.6)) * 0.9,
};

/**
 * One petal, built in the flower's own frame.
 *
 *   base    where the petal joins the flower
 *   angle   which way it points around the axis, radians
 *   tilt    how far it leans away from vertical (0 = straight up, PI/2 = flat)
 *   length  how far it reaches
 *   width   how wide it is at its widest
 *   curl    cup across the width, and bend back along the length
 *   twist   turn about its own axis
 */
export function petal(s, o) {
  const {
    base = [0, 0, 0],
    angle = 0,
    tilt = 1.2,
    length: lengthIn = 0.4,
    width: widthIn = 0.12,
    curl = 0.4,
    twist = 0,
    shape = 'lance',
    color,
    size = 0.02,
    start = 0.42,
    span = 0.24,
    shade = null,
    roll = 0,
  } = o;

  const profile = WIDTH_PROFILE[shape] || WIDTH_PROFILE.lance;
  const length = lengthIn * BLOOM;
  const width = widthIn * BLOOM;
  // a petal is a small surface; if its cards are much narrower than the petal
  // it reads as a barcode of slivers instead of a petal. Two or three cards
  // across the widest part is the point where the word on them still shows and
  // the shape still reads.
  // A card much wider than a third of the petal leaves only two columns, the
  // columns touch, and a long sentence then merges with its neighbour into one
  // solid plate of text instead of reading as a petal.
  const cardW = Math.max(size, width * (width > 0.3 ? 0.26 : 0.45));
  const c = Math.cos(angle);
  const sn = Math.sin(angle);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  return s.sheet({
    size: cardW,
    u: [0, 1],
    v: [0.04, 1],
    surface: (u, v) => {
      const halfW = width * 0.5 * profile(v) + 0.004;
      const across = (u * 2 - 1) * halfW;

      // along the petal: out from the base, then leaning over by the tilt
      const reach = v * length;
      // across the petal: a cup, deepest at the base
      const cup = curl * halfW * (1 - Math.pow(u * 2 - 1, 2)) * (0.4 + 0.6 * v);
      // along the petal: the tip curls back
      const back = curl * 0.45 * v * v * length;

      // local frame: x across the petal, y outward from the axis, z up.
      // tilt runs from 0 (straight up) to PI/2 (flat), so the reach splits
      // between outward and up by sin and cos, and the curled-back tip leans
      // the other way: out when the petal stands, down when it lies flat.
      let lx = across;
      let ly = reach * st + back * ct;
      let lz = reach * ct - back * st + cup;

      if (twist) {
        const a = twist * v;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const nx = lx * ca - lz * sa;
        const nz = lx * sa + lz * ca;
        lx = nx;
        lz = nz;
      }

      return {
        p: [
          base[0] + lx * c - ly * sn,
          base[1] + lz,
          base[2] + lx * sn + ly * c,
        ],
        up: [0, 1, 0],
        roll,
      };
    },
    color: (u, v) => (typeof color === 'function' ? color(u, v) : color),
    start: typeof start === 'function' ? start : start,
    span,
    shade: shade || ((u, v) => 0.55 + 0.5 * v),
  });
}

/** A stem that tapers, bends, and carries a few leaves. */
export function stem(s, o) {
  const {
    height: heightIn = 0.9,
    bend = 0.12,
    form = 'erect',
    color = '#4a6b34',
    thickness = 0.06,
    leaves = 2,
    leafShape = 'blade',
    leafColor = '#5f7a3c',
    start = 0.18,
    span = 0.22,
    leafStart = 0.24,
  } = o;

  const height = heightIn * STEM;
  const path = (t) => {
    switch (form) {
      case 'arching':
        return [Math.sin(t * 1.3) * bend * 1.8, t * height, Math.sin(t * 2.1) * bend * 0.4];
      case 'zigzag':
        return [Math.sin(t * 9) * bend * 0.5, t * height, Math.cos(t * 7) * bend * 0.3];
      case 'trailing':
        // up, over, and down again: a vine that arches. A stem that just runs
        // sideways puts the bloom a long way off to one side, and the camera
        // then frames the whole sprawl, so the flower ends up a speck.
        return [
          Math.sin(t * 1.6) * bend * 1.1,
          height * (t < 0.62 ? t / 0.62 : 1 - ((t - 0.62) / 0.38) * 0.5),
          Math.sin(t * 2.6) * bend * 0.5,
        ];
      default:
        return [Math.sin(t * 1.6) * bend, t * height, Math.cos(t * 1.9) * bend * 0.6];
    }
  };

  if (form !== 'none') {
    s.rope({
      curve: (t) => ({ p: path(t), tangent: sub(path(Math.min(1, t + 0.02)), path(t)) }),
      // steps from the length, not a fixed count: a card is only as tall as a
      // quarter of its width, so a long stem needs more of them or it reads as
      // a dotted line
      steps: Math.max(30, Math.round(height * 150)),
      size: thickness,
      sides: 4,
      taper: (t) => 1 - t * 0.35,
      color: (t) => (typeof color === 'function' ? color(t) : color),
      start,
      span,
      m: 1,
    });
  }

  // leaves come off the stem at their own heights and angles, never mirrored
  for (let i = 0; i < leaves; i++) {
    const t = 0.16 + (i / Math.max(1, leaves)) * 0.62;
    const at = path(t);
    const turn = i * 2.39996 + 0.6;
    const out = form === 'trailing' ? 0.4 : 0.5;

    s.blade({
      at: [at[0], at[1], at[2]],
      dir: norm([Math.cos(turn) * out, 0.55 + (i % 2) * 0.25, Math.sin(turn) * out]),
      // a leaf that reaches half the plant's height sets the camera's width
      // and shrinks the flower it is meant to sit under
      length: leafShape === 'needle' ? 0.2 : 0.2 + (i % 3) * 0.04,
      width: leafShape === 'round' ? 0.11 : leafShape === 'needle' ? 0.025 : 0.07,
      bend: 0.45,
      cup: leafShape === 'strap' ? 0.7 : 0.3,
      size: 0.03,
      color: (u, v) => ramp([leafColor, color, leafColor], 0.4 + v * 0.3),
      start: leafStart + i * 0.02,
      span: 0.2,
      m: 1,
    });
  }

  return { top: path(1), at: path };
}

/**
 * A cup hanging or standing from a point: the shape a bell, a trumpet or a
 * morning glory tube actually is. A ring of petals round a point reads as a
 * star; a surface with a throat and a mouth reads as a bell.
 */
export function cup(s, o) {
  const {
    at = [0, 0.8, 0],
    dir = [0, -1, 0],
    mouth: mouthIn = 0.12,
    depth: depthIn = 0.2,
    flare = 1.5,
    lobes = 5,
    color,
    size = 0.022,
    start = 0.4,
    span = 0.2,
    scallop = 0.12,
    rim = true,
  } = o;

  const mouth = mouthIn * BLOOM;
  const depth = depthIn * BLOOM;
  const axis = norm(dir);
  const side = norm(cross(axis, [0, 0, 1]));
  const other = norm(cross(side, axis));

  /**
   * A bell is not a petal. A petal is a broad sheet that can be tiled with small
   * cards; a cup at bell size has a rim several times longer than any petal's
   * edge, and a fixed card size hits the grid's ceiling long before the shell
   * closes, so the bell turns into a point cloud and only its colour mass
   * reads. The card therefore grows with the mouth: a cup keeps roughly the
   * same number of cards round its rim whatever size the bell is, which is what
   * makes a big bell as solid as a small one.
   */
  const cardW = Math.max(size, mouth * 0.11);

  const surface = (u, v) => {
    const a = u * TAU;
    // narrow at the throat, flaring at the mouth, scalloped by the lobes
    const r = mouth * Math.pow(v, 1 / flare) * (1 + scallop * Math.cos(a * lobes));
    const drop = depth * v;
    return {
      p: [
        at[0] + axis[0] * drop + (side[0] * Math.cos(a) + other[0] * Math.sin(a)) * r,
        at[1] + axis[1] * drop + (side[1] * Math.cos(a) + other[1] * Math.sin(a)) * r,
        at[2] + axis[2] * drop + (side[2] * Math.cos(a) + other[2] * Math.sin(a)) * r,
      ],
      up: axis,
    };
  };

  // the body of the bell
  s.sheet({
    size: cardW,
    u: [0, 1],
    v: [0.02, 1],
    surface,
    color: (u, v) => (typeof color === 'function' ? color(u, v) : color),
    start,
    span,
    shade: (u, v) => 0.5 + 0.5 * v,
    maxCols: 170,
    maxRows: 340,
  });

  /**
   * The lip. A bell is read from its outline before anything else: the ring
   * where the shell stops. The shell's own cards straddle that edge and half of
   * them lean away, so the edge goes soft. This lays a denser, slightly smaller
   * ring of cards exactly on the rim, which is where the eye needs the line.
   */
  if (rim) {
    s.sheet({
      size: cardW * 0.66,
      u: [0, 1],
      v: [0.9, 1],
      surface,
      color: (u, v) => (typeof color === 'function' ? color(u, v) : color),
      start: start + span * 0.4,
      span: span * 0.6,
      shade: () => 1,
      maxCols: 260,
      maxRows: 12,
    });
  }
}

/** The middle of the flower. Six kinds, because one sphere reads as one flower. */
export function centre(s, o) {
  const {
    type = 'disc',
    at = [0, 0.8, 0],
    radius: radiusIn = 0.1,
    colors = ['#ffd45e', '#fff0b8'],
    start = 0.44,
    span = 0.2,
  } = o;

  if (type === 'none') return;
  const radius = radiusIn * BLOOM;

  if (type === 'stamens') {
    // a brush of threads with anthers on the ends. A boss that carries a whole
    // flower is much wider than a centre in the middle of petals, and thirty
    // hairlines at that width read as dust, so the brush thickens with it.
    const threads = Math.max(30, Math.min(110, Math.round(radius * 260)));
    const threadSize = Math.max(0.022, radius * 0.1);
    for (let i = 0; i < threads; i++) {
      const a = (i / threads) * TAU + 0.4;
      const lean = rand(s.rnd, 0.15, 0.45);
      s.rope({
        curve: (t) => ({
          p: [
            at[0] + Math.cos(a) * t * radius * lean * 2,
            // a thread leans out and up; at a wide boss it must not turn into
            // a column of rings stacked above the flower
            at[1] + t * Math.min(radius * 3.2, 0.16),
            at[2] + Math.sin(a) * t * radius * lean * 2,
          ],
          tangent: [Math.cos(a) * lean, 1, Math.sin(a) * lean],
        }),
        steps: 5,
        size: threadSize,
        sides: 2,
        color: () => ramp(colors, 0.5),
        start: start + (i / threads) * 0.05,
        span: 0.16,
      });
      s.dots({
        count: 3,
        mark: 'grain',
        size: 0.042,
        at: (u) => ({
          p: [
            at[0] + Math.cos(a) * radius * lean * 2 + (u - 0.5) * 0.02,
            at[1] + radius * 3.2 - Math.abs(u - 0.5) * 0.02,
            at[2] + Math.sin(a) * radius * lean * 2 + (u - 0.5) * 0.02,
          ],
        }),
        color: () => ramp(colors, 1),
        start: start + 0.08,
        span: 0.14,
      });
    }
    return;
  }

  if (type === 'seedhead') {
    s.dots({
      count: 84,
      mark: 'dot',
      size: 0.034,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = radius * Math.sqrt(t);
        const y = at[1] + Math.cos(a * 1.7) * r * 0.9;
        return { p: [at[0] + Math.cos(a) * r, y, at[2] + Math.sin(a) * r] };
      },
      color: () => ramp(colors, 0.9),
      start,
      span,
      shade: 0.9,
    });
    return;
  }

  if (type === 'cluster') {
    s.dots({
      count: 34,
      mark: 'grain',
      size: 0.026,
      at: (t, i) => {
        const a = i * 2.39996;
        const r = radius * Math.sqrt(t);
        return { p: [at[0] + Math.cos(a) * r, at[1] + (1 - t) * radius * 0.5, at[2] + Math.sin(a) * r] };
      },
      color: (t) => ramp(colors, 0.3 + t * 0.7),
      start,
      span,
    });
    return;
  }

  if (type === 'dome') {
    s.sheet({
      size: 0.022,
      u: [0, 1],
      v: [0, 1],
      surface: (u, v) => {
        const a = u * TAU;
        const r = radius * Math.sqrt(v);
        return {
          p: [at[0] + Math.cos(a) * r, at[1] + Math.cos(v * Math.PI * 0.5) * radius * 0.8, at[2] + Math.sin(a) * r],
        };
      },
      color: (u, v) => ramp(colors, 0.2 + v * 0.7),
      start,
      span,
      shade: (u, v) => 0.5 + 0.5 * v,
    });
    return;
  }

  // disc: a flat face of florets packed on the seed spiral
  s.sheet({
    size: 0.018,
    u: [0, 1],
    v: [0, 1],
    surface: (u, v) => {
      const a = u * TAU;
      const r = radius * Math.sqrt(v);
      return { p: [at[0] + Math.cos(a) * r, at[1] + 0.012, at[2] + Math.sin(a) * r], n: [0, 1, 0] };
    },
    color: () => ramp(colors, 0.15),
    start,
    span,
    shade: 0.8,
  });

  s.dots({
    count: 90,
    mark: 'grain',
    size: 0.016,
    at: (t, i) => {
      const a = i * 2.39996;
      const r = radius * Math.sqrt(t);
      return { p: [at[0] + Math.cos(a) * r, at[1] + 0.022, at[2] + Math.sin(a) * r], n: [0, 1, 0] };
    },
    color: (t) => ramp(colors, Math.pow(t, 0.6)),
    start: start + 0.02,
    span,
  });
}

/** A closed bud: the same palette, half the size, no opening. */
export function bud(s, o) {
  const { at = [0, 0.7, 0], angle = 0.4, color, start = 0.3, span = 0.2 } = o;
  const length = (o.length ?? 0.18) * BLOOM;
  const width = (o.width ?? 0.09) * BLOOM;

  s.sheet({
    size: 0.018,
    u: [0, 1],
    v: [0.03, 1],
    surface: (u, v) => {
      const a = angle + (u - 0.5) * 1.5;
      const halfW = width * 0.5 * Math.sin(Math.PI * Math.pow(v, 0.5));
      const across = (u * 2 - 1) * halfW;
      const r = v * width * 0.7;
      return {
        p: [at[0] + Math.cos(a) * r - Math.sin(a) * across, at[1] + v * length, at[2] + Math.sin(a) * r + Math.cos(a) * across],
      };
    },
    color: (u, v) => (typeof color === 'function' ? color(u, v) : color),
    start,
    span,
    shade: (u, v) => 0.5 + 0.4 * v,
  });
}
