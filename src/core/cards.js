import * as THREE from 'three';
import { mulberry32, randomQuat, quatFromBasis } from './math.js';

/**
 * Cards.
 *
 * Every flower in the garden is drawn with the same object: a flat rectangle
 * carrying one rasterised sentence, or one of a few plain marks. All of them
 * live in a single InstancedMesh sharing one texture atlas, so a flower of
 * eighty thousand cards is one draw call.
 *
 * A flower never touches geometry. It hands CardBuilder a list of where each
 * card ends up, where it comes from, and when it moves. See shapes.js for the
 * vocabulary that fills those lists.
 */

export const CELL_W = 384; // atlas cell, px
/**
 * The smallest font a phrase cell is ever drawn at. Below this the text stops
 * being legible on a 390px phone, so a longer line is clipped with an ellipsis
 * rather than shrunk further.
 */
export const MIN_TEXT_PX = 24;
export const CELL_H = 96; // 4:1, so every card is a wide strip

/**
 * When a card is too small to show its sentence, it shows its cell's mean ink
 * instead. On a cell inked more than twice as heavily as an average one (the
 * atlas averages about 0.15) that mean is solid enough that every fragment
 * passes the discard test and the card renders as a flat plate: a grey slab in
 * the middle of a petal, which is the one thing this whole catalogue must not
 * do. A card in that state is dropped rather than drawn.
 *
 * The size is where a card is small enough that the mip chain has taken over
 * from the glyphs: at 12px tall a 96px cell is drawn at an eighth of its own
 * height, so what is left is an average, not letters.
 */
export const PLATE_COVER = 0.3;
export const PLATE_PX = 12;
const COLS = 8;
const PAD = 14;
/** How many lines a cell holds at most, and how far apart they sit. */
const MAX_LINES = 2;
const LINE_HEIGHT = 1.16;

// the scripts these faces do not carry (Arabic, Devanagari, CJK, ...) fall
// through to whatever the device already has
const SCRIPT_STACK =
  '"Noto Sans", "Nirmala UI", "Leelawadee UI", "Microsoft YaHei", "Malgun Gothic", "Yu Gothic UI", system-ui, sans-serif';

/** The species' own typeface first, then the device's script faces. */
function fontStack(family) {
  return family ? `"${family}", ${SCRIPT_STACK}` : SCRIPT_STACK;
}

// scripts that run right to left; canvas lays them out when told
const RTL = /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/**
 * Marks that are not words. A flower that needs seeds, dust or threads asks the
 * atlas for one of these instead of a phrase, and pays nothing extra for it:
 * they are cells in the same grid as the sentences.
 */
export const MARKS = ['dot', 'grain', 'streak', 'glow'];

/**
 * Cells are 4:1, so anything round has to be drawn four times wider than tall.
 * Each mark is drawn in a space squashed by exactly that ratio, which turns a
 * circle and its radial gradient into the ellipse the quad will stretch back
 * into a circle on screen.
 */
function drawMark(ctx, name, cx, cy) {
  const w = CELL_W;
  const h = CELL_H;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, h / w);

  const soft = (inner, mid, midAt, outer) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, outer);
    g.addColorStop(0, inner);
    g.addColorStop(midAt, mid);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    return g;
  };

  if (name === 'grain') {
    ctx.fillStyle = soft('rgba(255,255,255,1)', 'rgba(255,255,255,0.92)', 0.55, w * 0.22);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'streak') {
    // a horizontal run with soft ends: a wide, very flat gradient
    ctx.scale(1, 4.6);
    ctx.fillStyle = soft('rgba(255,255,255,1)', 'rgba(255,255,255,0.85)', 0.62, w * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'glow') {
    ctx.fillStyle = soft('rgba(255,255,255,0.85)', 'rgba(255,255,255,0.34)', 0.4, w * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = soft('rgba(255,255,255,1)', 'rgba(255,255,255,0.8)', 0.6, w * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Rasterises every phrase once into a grid of cells, then appends a cell per
 * mark. Cards point at a cell instead of carrying their own texture.
 */
export function buildAtlas(phrases, { marks = MARKS, family = null } = {}) {
  const FONT = fontStack(family);
  const total = phrases.length + marks.length;
  const rows = Math.max(1, Math.ceil(total / COLS));
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL_W;
  canvas.height = rows * CELL_H;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  const cellOrigin = (i) => [(i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H];

  /**
   * Break a sentence into at most `maxLines` lines that each fit `room`, and
   * say what is left over. Words are kept whole; a single word wider than the
   * cell (a link, a long compound) is broken by characters rather than pushed
   * out of the cell.
   */
  function wrapText(text, room, maxLines) {
    const raw = String(text).split(/\s+/).filter(Boolean);
    const words = [];
    raw.forEach((word) => {
      if (ctx.measureText(word).width <= room) {
        words.push(word);
        return;
      }
      let chunk = '';
      for (const ch of word) {
        if (!chunk || ctx.measureText(chunk + ch).width <= room) chunk += ch;
        else {
          words.push(chunk);
          chunk = ch;
        }
      }
      if (chunk) words.push(chunk);
    });

    const lines = [];
    let line = '';
    let overflow = '';
    for (let i = 0; i < words.length; i++) {
      const trial = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(trial).width <= room) {
        line = trial;
        continue;
      }
      if (!line) {
        line = words[i];
        continue;
      }
      if (lines.length + 1 >= maxLines) {
        overflow = [words[i], ...words.slice(i + 1)].join(' ');
        break;
      }
      lines.push(line);
      line = words[i];
    }
    if (line) lines.push(line);
    return { lines, overflow };
  }

  /** Cut a line down at a word boundary until it and an ellipsis fit the cell. */
  function clipLine(text, room) {
    const ellipsis = '\u2026';
    const words = String(text).split(/\s+/).filter(Boolean);
    while (words.length > 1 && ctx.measureText(`${words.join(' ')} ${ellipsis}`).width > room) words.pop();
    let out = words.join(' ');
    if (words.length <= 1) {
      let cut = out.length;
      while (cut > 1 && ctx.measureText(out.slice(0, cut) + ellipsis).width > room) cut -= 1;
      out = out.slice(0, cut);
    }
    return `${out.trimEnd()}${ellipsis}`;
  }

  /**
   * One phrase into one cell. Kept as its own function because the cell can be
   * rewritten later: a person's own words go into the same cell their language
   * used to occupy, so nothing about the flower has to be rebuilt.
   *
   * A phrase is set on one line when it fits. A longer one (the sentence a
   * visitor types) wraps at its spaces onto a second line instead of being cut
   * mid-word, and only a sentence too long for two lines is clipped, at a word
   * boundary, with an ellipsis. A cell is 4:1, so two lines is as many as the
   * cell holds at a size still worth reading.
   */
  function drawText(index, text) {
    const [cx, cy] = cellOrigin(index);
    ctx.clearRect(cx, cy, CELL_W, CELL_H);
    ctx.fillStyle = '#ffffff';
    ctx.direction = RTL.test(text) ? 'rtl' : 'ltr';

    const room = CELL_W - PAD * 2;

    // the largest size at which the whole sentence fits, wrapped over at most
    // two lines, down to the legibility floor
    let size = 62;
    let lines = null;
    let overflow = '';
    for (; size > MIN_TEXT_PX; size -= 2) {
      ctx.font = `600 ${size}px ${FONT}`;
      const fit = wrapText(text, room, MAX_LINES);
      const blockH = (fit.lines.length - 1) * size * LINE_HEIGHT + size;
      if (!fit.overflow && fit.lines.length <= MAX_LINES && blockH <= CELL_H - PAD) {
        lines = fit.lines;
        break;
      }
    }
    size = Math.max(size, MIN_TEXT_PX);
    ctx.font = `600 ${size}px ${FONT}`;

    // still too long at the smallest legible size: fill both lines and clip the
    // last one, so a long sentence can never spill into the next cell
    if (!lines) {
      const fit = wrapText(text, room, MAX_LINES);
      lines = fit.lines.slice(0, MAX_LINES);
      overflow = fit.overflow;
      if (lines.length === 0) lines = [String(text)];
      if (overflow) {
        const last = lines.length - 1;
        lines[last] = clipLine(`${lines[last]} ${overflow}`, room);
      } else {
        lines[lines.length - 1] = clipLine(lines[lines.length - 1], room);
      }
    }

    const lineHeight = size * LINE_HEIGHT;
    const top = -((lines.length - 1) * lineHeight) / 2;
    ctx.save();
    ctx.translate(cx + CELL_W / 2, cy + CELL_H / 2);
    lines.forEach((line, i) => ctx.fillText(line, 0, top + i * lineHeight + 1));
    ctx.restore();
  }

  phrases.forEach((phrase, i) => drawText(i, phrase.text));

  const marksIndex = {};
  marks.forEach((name, k) => {
    const i = phrases.length + k;
    const [cx, cy] = cellOrigin(i);
    marksIndex[name] = i;
    drawMark(ctx, name, cx + CELL_W / 2, cy + CELL_H / 2);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  // kept low: at grazing angles a high anisotropy makes the sampler pick a
  // coarser mip, the thin strokes average below the discard threshold and whole
  // petals dissolve into dust on a real GPU (a software renderer hides this)
  texture.anisotropy = 2;
  texture.needsUpdate = true;

  /**
   * How much of a cell is ink, 0..1.
   *
   * A card far enough away is sampled from the atlas mip chain, and what comes
   * back is roughly the cell's mean ink. When that mean is heavy the whole quad
   * passes the discard test and the card stops being a sentence and becomes a
   * flat plate of its own colour, which is the one thing a card must never do.
   * Knowing the mean lets the shader refuse those cards instead of drawing them.
   * Measured off a quarter-size copy: a mean does not need more, and it is cheap
   * enough to redo one cell when someone's own words replace a phrase.
   */
  const measure = document.createElement('canvas');
  measure.width = Math.floor(canvas.width / 4);
  measure.height = Math.floor(canvas.height / 4);
  const mctx = measure.getContext('2d', { willReadFrequently: true });
  const mw = Math.floor(measure.width / COLS);
  const mh = Math.floor(measure.height / rows);
  const cover = new Float32Array(total);

  // one readback for the whole atlas, then a mean per cell
  function measureAll() {
    mctx.clearRect(0, 0, measure.width, measure.height);
    mctx.drawImage(canvas, 0, 0, measure.width, measure.height);
    const px = mctx.getImageData(0, 0, measure.width, measure.height).data;
    for (let i = 0; i < total; i++) {
      const x0 = (i % COLS) * mw;
      const y0 = Math.floor(i / COLS) * mh;
      let sum = 0;
      for (let y = 0; y < mh; y++) {
        let k = ((y0 + y) * measure.width + x0) * 4 + 3;
        for (let x = 0; x < mw; x++, k += 4) sum += px[k];
      }
      cover[i] = sum / (mw * mh) / 255;
    }
  }
  function measureOne(index) {
    const [cx, cy] = cellOrigin(index);
    mctx.clearRect(0, 0, mw, mh);
    mctx.drawImage(canvas, cx, cy, CELL_W, CELL_H, 0, 0, mw, mh);
    const px = mctx.getImageData(0, 0, mw, mh).data;
    let sum = 0;
    for (let k = 3; k < px.length; k += 4) sum += px[k];
    cover[index] = sum / (px.length / 4) / 255;
  }
  measureAll();

  const cells = [];
  for (let i = 0; i < total; i++) {
    cells.push({
      u: ((i % COLS) * CELL_W) / canvas.width,
      v: 1 - ((Math.floor(i / COLS) + 1) * CELL_H) / canvas.height,
      su: CELL_W / canvas.width,
      sv: CELL_H / canvas.height,
    });
  }

  return {
    texture,
    cells,
    canvas,
    cover,
    phrases,
    marks: marksIndex,
    /**
     * Rewrite one phrase cell in place. This is the whole live-edit path: the
     * canvas is already bound to the texture, so this is a redraw plus an
     * upload, with no new texture, no new mesh and nothing to dispose.
     */
    redraw(index, text) {
      if (index < 0 || index >= phrases.length) return false;
      drawText(index, text);
      measureOne(index);
      texture.needsUpdate = true;
      return true;
    },
    /**
     * Rewrite every phrase cell at once. Someone's sentence replaces all of
     * them, so this is the path that runs while they type: draw them all, then
     * one readback for the whole atlas and one upload, rather than a readback
     * and an upload per cell.
     */
    redrawMany(texts) {
      const n = Math.min(texts.length, phrases.length);
      for (let i = 0; i < n; i++) drawText(i, texts[i]);
      measureAll();
      texture.needsUpdate = true;
      return n;
    },
    /** Cell index for a mark: atlas.mark('dot'). */
    mark: (name) => marksIndex[name] ?? 0,
    isMark: (index) => index >= phrases.length,
  };
}

// ---------------------------------------------------------------------------
// The words at reading distance.
// One atlas cell is 384px for a whole sentence: right for the tens of thousands
// of cards that make the shape, far too coarse when a single card fills the
// screen. Drawing a second, high resolution copy of the card in the flower was
// tried and abandoned: at the size where it would be readable it is a billboard
// floating in the petals, and at any smaller size it is one more band of type
// in a thicket of it. So the sentence of the card nearest the middle of the
// screen is handed to the page instead, where it is sharp at any zoom and reads
// as the caption it is.
// how far in the camera has to be, as a fraction of the framed view: the
// framed view itself differs by species, so an absolute distance showed the
// words on a small flower before the visitor had zoomed at all
const FOCUS_NEAR = 0.86;
const FOCUS_FULL = 0.62;
const FOCUS_DWELL = 600; // ms a challenger must hold the middle before it wins
const FOCUS_LEAD = 0.6; // ... and how much closer to the middle it must be

/**
 * Watches the camera and reports which sentence is worth reading.
 * Calls onFocus(text, strength, rtl) with null when nothing qualifies.
 */
function attachFocus(mesh, data, atlas, onFocus) {
  const phrases = atlas.phrases || [];
  if (!phrases.length || typeof onFocus !== 'function') return;
  const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  const camLocal = new THREE.Vector3();
  const localToCam = new THREE.Matrix4();
  const pt = new THREE.Vector3();
  let lastRun = 0;
  let baseDist = 0;
  let shown = -1;
  let shownScore = Infinity;
  let challenger = -1;
  let since = 0;
  let live = false;

  mesh.onBeforeRender = (renderer, scene, camera) => {
    // the card maths is in screen pixels, so it has to know the screen: a
    // hardcoded height was wrong on every phone and wrong again under zoom
    const viewH = renderer.domElement.clientHeight || 800;
    const uniforms = mesh.material.uniforms;
    if (uniforms.uViewH.value !== viewH) uniforms.uViewH.value = viewH;

    const now = performance.now();
    if (now - lastRun < 120) return;
    lastRun = now;

    const clear = () => {
      if (!live) return;
      live = false;
      shown = -1;
      shownScore = Infinity;
      challenger = -1;
      onFocus(null, 0, false);
    };

    if (uniforms.uAssemble.value < 0.999) return clear();

    mesh.updateWorldMatrix(true, false);
    camLocal.copy(camera.position);
    mesh.worldToLocal(camLocal);
    const dist = camLocal.length();
    // the baseline is the framed view, sampled once the bloom has finished
    // assembling (the intro moves the camera); it only grows if the visitor
    // pulls back past the framing, so the words never show unasked
    if (!baseDist || dist > baseDist * 1.1) baseDist = dist;
    const near = baseDist * FOCUS_NEAR;
    const full = baseDist * FOCUS_FULL;
    const strength = Math.min(1, Math.max(0, (near - dist) / Math.max(near - full, 0.001)));
    if (strength <= 0.03) return clear();

    // the card nearest the middle of the screen, not the nearest to the lens:
    // at this distance those are different cards, and the one in the middle is
    // the one the eye is on
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    const fovAspect = camera.aspect || 1;
    localToCam.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld);

    let best = -1;
    let bestScore = Infinity;
    let here = Infinity;
    for (let i = 0; i < data.count; i++) {
      const k = data.phrase[i] % phrases.length;
      if (atlas.isMark(data.phrase[i])) continue;
      pt.set(data.pos[i * 3], data.pos[i * 3 + 1], data.pos[i * 3 + 2]).applyMatrix4(localToCam);
      const depth = -pt.z;
      if (depth <= 0.02) continue;
      if (Math.abs(pt.x) > depth * tanHalf * fovAspect || Math.abs(pt.y) > depth * tanHalf) continue;
      const score = Math.sqrt((pt.x / (depth * tanHalf * fovAspect)) ** 2 + (pt.y / (depth * tanHalf)) ** 2);
      if (k === shown && score < here) here = score;
      if (score < bestScore) { bestScore = score; best = k; }
    }
    if (best === -1) return clear();
    if (shown !== -1 && Number.isFinite(here)) shownScore = here;

    if (shown === -1) {
      shown = best;
      shownScore = bestScore;
      live = true;
      challenger = -1;
      onFocus(phrases[shown].text, strength, RTL.test(phrases[shown].text));
      return;
    }

    if (best === shown) { challenger = -1; return; }

    // a card has to hold the middle, and be clearly more central than the one
    // on screen, before the line changes under a moving camera
    if (best !== challenger) { challenger = best; since = now; }
    const settled = now - since > FOCUS_DWELL && bestScore < shownScore * FOCUS_LEAD;
    if (!settled) {
      if (live) onFocus(phrases[shown].text, strength, RTL.test(phrases[shown].text));
      return;
    }
    shown = best;
    shownScore = bestScore;
    challenger = -1;
    onFocus(phrases[shown].text, strength, RTL.test(phrases[shown].text));
  };
}

/**
 * Collects cards, then packs them into the flat arrays the GPU wants.
 *
 *   p, q    where it ends up and how it is turned
 *   sp, sq  where it comes from (the bud) and how it was turned there
 *   s       card width, world units
 *   c       colour
 *   start   the 0..1 point where this card begins its move
 *   span    how much of the 0..1 timeline the move takes
 *   seed    0..1 random, used for shimmer and stagger
 *   arc     how much it rises on the way
 *   m       0 arrives with the bud, 1 grows on its own
 *   phrase  atlas cell index
 *   shade   0..1 extra darkness, used for depth inside a cup
 */
export class CardBuilder {
  constructor() {
    this.items = [];
  }

  add(card) {
    this.items.push(card);
    return this;
  }

  get count() {
    return this.items.length;
  }

  pack() {
    const n = this.items.length;
    const data = {
      count: n,
      pos: new Float32Array(n * 3),
      quat: new Float32Array(n * 4),
      startPos: new Float32Array(n * 3),
      startQuat: new Float32Array(n * 4),
      scale: new Float32Array(n),
      color: new Float32Array(n * 4),
      start: new Float32Array(n),
      span: new Float32Array(n),
      seed: new Float32Array(n),
      arc: new Float32Array(n),
      mode: new Float32Array(n),
      phrase: new Uint16Array(n),
    };

    for (let i = 0; i < n; i++) {
      const c = this.items[i];
      const i3 = i * 3;
      const i4 = i * 4;
      data.pos[i3] = c.p[0];
      data.pos[i3 + 1] = c.p[1];
      data.pos[i3 + 2] = c.p[2];
      const q = c.q && Number.isFinite(c.q[3]) ? c.q : [0, 0, 0, 1];
      data.quat[i4] = q[0];
      data.quat[i4 + 1] = q[1];
      data.quat[i4 + 2] = q[2];
      data.quat[i4 + 3] = q[3];
      data.startPos[i3] = c.sp[0];
      data.startPos[i3 + 1] = c.sp[1];
      data.startPos[i3 + 2] = c.sp[2];
      data.startQuat[i4] = c.sq[0];
      data.startQuat[i4 + 1] = c.sq[1];
      data.startQuat[i4 + 2] = c.sq[2];
      data.startQuat[i4 + 3] = c.sq[3];
      data.scale[i] = c.s;
      data.color[i4] = c.c.r;
      data.color[i4 + 1] = c.c.g;
      data.color[i4 + 2] = c.c.b;
      data.color[i4 + 3] = c.shade ?? 1;
      data.start[i] = c.start;
      data.span[i] = c.span;
      data.seed[i] = c.seed;
      data.arc[i] = c.arc ?? 0;
      data.mode[i] = c.m ?? 0;
      data.phrase[i] = c.phrase;
    }

    this.items = null;
    return data;
  }
}

const vertexShader = /* glsl */ `
  attribute vec3 aPos;
  attribute vec4 aQuat;
  attribute vec3 aStartPos;
  attribute vec4 aStartQuat;
  attribute float aScale;
  attribute vec4 aColor;
  attribute float aStart;
  attribute float aSpan;
  attribute float aSeed;
  attribute float aArc;
  attribute float aMode;
  attribute vec2 aUv;
  attribute float aCover;

  uniform float uProgress;
  uniform float uAssemble;
  uniform float uTime;
  uniform float uCardAspect;
  uniform vec2 uCell;
  uniform float uViewH;
  uniform vec3 uLight;
  uniform float uRim;
  uniform float uKeyLow;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uWind;
  uniform float uSway;
  uniform float uPlateCover;
  uniform float uPlatePx;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vFog;
  varying float vPx;

  vec4 slerp(vec4 a, vec4 b, float t) {
    float d = dot(a, b);
    if (d < 0.0) { b = -b; d = -d; }
    if (d > 0.9995) return normalize(mix(a, b, t));
    float theta = acos(clamp(d, -1.0, 1.0));
    float s = sin(theta);
    return (a * sin((1.0 - t) * theta) + b * sin(t * theta)) / s;
  }

  vec3 qrot(vec4 q, vec3 v) {
    return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
  }

  void main() {
    // one 0..1 number drives the whole flower; each card owns a window of it
    float t = clamp((uProgress - aStart) / max(aSpan, 0.0001), 0.0, 1.0);

    // easeOutBack: the card overshoots its place and settles into it.
    // written as a polynomial because pow() is undefined for a negative base
    float c1 = 1.28;
    float c3 = c1 + 1.0;
    float m = t - 1.0;
    float e = 1.0 + m * m * (c3 * m + c1);

    vec3 p = mix(aStartPos, aPos, e);
    p.y += sin(3.14159265 * clamp(e, 0.0, 1.0)) * aArc;

    vec4 q = slerp(aStartQuat, aQuat, smoothstep(0.0, 1.0, t));

    // petals arrive together as the bud ball; stem and leaves grow on their own
    float appear = aMode < 0.5
      ? smoothstep(0.0, 0.9, uAssemble - aSeed * 0.22)
      : smoothstep(0.0, 0.55, t);
    float s = aScale * appear * mix(0.5, 1.0, clamp(e, 0.0, 1.0));

    // wind: only what has settled moves, and higher cards move more, so a stem
    // stays planted while the head breathes
    float settled = smoothstep(0.35, 1.0, e) * smoothstep(0.55, 0.95, uAssemble);
    float breath = sin(uTime * 0.9 + aSeed * 6.2831 + p.y * 1.7) * uWind
                 + sin(uTime * 0.31 + p.x * 1.3) * uSway;
    p.x += breath * settled;
    p.z += breath * 0.45 * settled;

    vec3 local = position * vec3(s, s / uCardAspect, 1.0);
    vec3 world = qrot(q, local) + p;

    vec3 n = normalize(mat3(modelMatrix) * qrot(q, vec3(0.0, 0.0, 1.0)));
    vec3 toEye = normalize(cameraPosition - world);

    // key light with a hard-ish falloff, plus a soft fill from the opposite side,
    // so a petal turned away from the light still reads as a surface, not a hole
    float key = clamp(dot(n, normalize(uLight)) * 0.5 + 0.5, 0.0, 1.0);
    float shade = uKeyLow + (1.0 - uKeyLow) * pow(key, 1.35);
    shade *= 0.86 + 0.14 * clamp(dot(n, vec3(0.0, -1.0, 0.0)) * 0.5 + 0.5, 0.0, 1.0);

    // a thin bright line where a surface turns edge-on to the camera
    float rim = pow(1.0 - abs(dot(n, toEye)), 2.6);
    shade += rim * uRim * smoothstep(0.15, 0.75, appear);

    float shimmer = 1.0 + 0.06 * sin(uTime * 1.7 + aSeed * 6.2831);

    // cheap occlusion: cards low in the cup sit in their own shadow
    float ao = 0.62 + 0.38 * smoothstep(-0.10, 0.40, p.y);

    vUv = aUv + uv * uCell;
    vColor = aColor.rgb * aColor.a * shade * shimmer * ao * (0.35 + 0.65 * appear);

    vec4 mv = modelViewMatrix * vec4(world, 1.0);
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);

    // how tall this card is on screen, 0 = a speck, 1 = comfortably large.
    // small cards get their alpha lifted so a distant petal stays a surface
    float ndcH = (s / uCardAspect) * projectionMatrix[1][1] / max(-mv.z, 0.0001);
    vPx = clamp(ndcH * 0.5 * uViewH / 14.0, 0.0, 1.0);
    // A card this small is sampled from the mip chain, so what it shows is its
    // cell's mean ink. On a densely inked cell that mean clears the discard test
    // everywhere, and the card stops being a sentence: it becomes a flat plate of
    // its own colour in the middle of a petal. Such a card has nothing to show, so
    // it is dropped rather than drawn as a placeholder. Sparse cells are left
    // alone: their mean is low, the gaps survive, and they keep reading as words.
    float cardPx = vPx * 14.0;
    bool plate = aCover > uPlateCover && cardPx < uPlatePx;
    gl_Position = plate ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uFogColor;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vFog;
  varying float vPx;

  void main() {
    // alphaTest instead of blending: no sorting, no overdraw cost, crisp glyphs.
    // the cutoff relaxes for cards only a few pixels tall, so they survive
    // minification instead of thinning the flower out
    float a = texture2D(uMap, vUv).a * mix(1.7, 1.0, vPx);
    if (a < mix(0.09, 0.20, vPx)) discard;
    vec3 col = vColor;
    col = mix(col, uFogColor, vFog * 0.92);
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Turns packed card data into the single instanced mesh. */
export function createField(data, atlas, options = {}) {
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);
  geo.instanceCount = data.count;

  const inst = (array, size) => new THREE.InstancedBufferAttribute(array, size);
  geo.setAttribute('aPos', inst(data.pos, 3));
  geo.setAttribute('aQuat', inst(data.quat, 4));
  geo.setAttribute('aStartPos', inst(data.startPos, 3));
  geo.setAttribute('aStartQuat', inst(data.startQuat, 4));
  geo.setAttribute('aScale', inst(data.scale, 1));
  geo.setAttribute('aColor', inst(data.color, 4));
  geo.setAttribute('aStart', inst(data.start, 1));
  geo.setAttribute('aSpan', inst(data.span, 1));
  geo.setAttribute('aSeed', inst(data.seed, 1));
  geo.setAttribute('aArc', inst(data.arc, 1));
  geo.setAttribute('aMode', inst(data.mode, 1));
  geo.setAttribute('aPhrase', inst(new Float32Array(data.phrase), 1));
  const cover = new Float32Array(data.count);
  for (let i = 0; i < data.count; i++) {
    cover[i] = atlas.cover ? atlas.cover[data.phrase[i] % atlas.cover.length] || 0 : 0;
  }

  const uv = new Float32Array(data.count * 2);
  const uvScale = new Float32Array(data.count * 2);
  for (let i = 0; i < data.count; i++) {
    const cell = atlas.cells[data.phrase[i] % atlas.cells.length] || atlas.cells[0];
    uv[i * 2] = cell.u;
    uv[i * 2 + 1] = cell.v;
    uvScale[i * 2] = cell.su;
    uvScale[i * 2 + 1] = cell.sv;
  }
  geo.setAttribute('aUv', inst(uv, 2));
  geo.setAttribute('aCover', inst(cover, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: atlas.texture },
      uLodBias: { value: Number(new URLSearchParams(location.search).get('lb') ?? 0) },
      uProgress: { value: 0 },
      uAssemble: { value: 0 },
      uTime: { value: 0 },
      uCardAspect: { value: CELL_W / CELL_H },
      uCell: { value: new THREE.Vector2(atlas.cells[0]?.su ?? CELL_W / 512, atlas.cells[0]?.sv ?? CELL_H / 512) },
      uViewH: { value: (typeof window !== 'undefined' && window.innerHeight) || 900 },
    uPlateCover: { value: PLATE_COVER },
    uPlatePx: { value: PLATE_PX },
      uLight: { value: options.light ?? new THREE.Vector3(0.35, 0.72, 0.6).normalize() },
      uRim: { value: options.rim ?? 0.22 },
      uKeyLow: { value: options.keyLow ?? 0.48 },
      uFogColor: { value: new THREE.Color(options.fogColor ?? '#05030a') },
      uFogNear: { value: options.fogNear ?? 1.3 },
      uFogFar: { value: options.fogFar ?? 4.2 },
      uWind: { value: options.wind ?? 0.004 },
      uSway: { value: options.sway ?? 0.002 },
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  attachFocus(mesh, data, atlas, options.onFocus);
  return mesh;
}

export { mulberry32, randomQuat, quatFromBasis };
