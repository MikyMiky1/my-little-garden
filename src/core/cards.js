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

const FONT =
  '"Segoe UI", "Noto Sans", "Nirmala UI", "Leelawadee UI", "Microsoft YaHei", "Malgun Gothic", "Yu Gothic UI", system-ui, sans-serif';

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
export function buildAtlas(phrases, { marks = MARKS } = {}) {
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
   * One phrase into one cell. Kept as its own function because the cell can be
   * rewritten later: a person's own words go into the same cell their language
   * used to occupy, so nothing about the flower has to be rebuilt.
   */
  function drawText(index, text) {
    const [cx, cy] = cellOrigin(index);
    ctx.clearRect(cx, cy, CELL_W, CELL_H);
    ctx.fillStyle = '#ffffff';
    ctx.direction = RTL.test(text) ? 'rtl' : 'ltr';

    const room = CELL_W - PAD * 2;

    // shrink to fit, down to MIN_TEXT_PX, and stop there
    let size = 62;
    let width = 0;
    for (; size > MIN_TEXT_PX; size -= 2) {
      ctx.font = `600 ${size}px ${FONT}`;
      width = ctx.measureText(text).width;
      if (width <= room) break;
    }
    size = Math.max(size, MIN_TEXT_PX);
    ctx.font = `600 ${size}px ${FONT}`;
    width = ctx.measureText(text).width;

    // still too wide at the smallest legible size: clip with an ellipsis, so a
    // long line can never spill into the next cell
    let shown = text;
    if (width > room) {
      const ellipsis = '\u2026';
      let cut = text.length;
      while (cut > 1 && ctx.measureText(text.slice(0, cut) + ellipsis).width > room) cut -= 1;
      shown = text.slice(0, cut) + ellipsis;
    }

    ctx.save();
    ctx.translate(cx + CELL_W / 2, cy + CELL_H / 2);
    ctx.fillText(shown, 0, 1);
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
    /** Cell index for a mark: atlas.mark('dot'). */
    mark: (name) => marksIndex[name] ?? 0,
    isMark: (index) => index >= phrases.length,
  };
}

// ---------------------------------------------------------------------------
// Detail layer.
// One atlas cell is 384px for a whole sentence: right for the tens of thousands
// of cards that make the shape, far too coarse when a single card fills the
// screen. When the camera comes close, the nearest cards are swapped for
// individually rendered high resolution textures. Bounded by a fixed slot pool
// and an LRU cache, so the cost stays flat whatever the zoom.
const DETAIL_SLOTS = typeof window !== 'undefined' && window.innerWidth < 700 ? 40 : 100;
const DETAIL_CELL = 0.3; // spatial bucket, world units
const DETAIL_REACH = 12; // buckets walked out from the camera: 3.6 world units
const DETAIL_NEAR = 3.0; // camera distance at which detail switches on
const DETAIL_MIN_PX = 30; // a card narrower than this on screen keeps the atlas
const DETAIL_GROW = 6; // the most a detail card is drawn larger than its own size
/**
 * The size of a detail card's texture, and the most pixels it is ever allowed
 * to cover. A card drawn wider than its own texture is magnified, and a
 * magnified sentence is a smear: at reading zoom the text used to turn to mush
 * exactly when it should have been at its clearest. The quad is capped at the
 * texture's width, so the words stay sharp however far the camera goes in.
 */
const DETAIL_TEX_W = 1024;
const DETAIL_MAX_PX = DETAIL_TEX_W;

/** One phrase, drawn big enough to read when the card fills the viewport. */
function detailTexture(phrase) {
  const c = document.createElement('canvas');
  c.width = DETAIL_TEX_W;
  c.height = DETAIL_TEX_W / 4;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.direction = RTL.test(phrase.text) ? 'rtl' : 'ltr';

  const room = c.width - 32;
  let size = 140;
  let width = 0;
  for (; size > 16; size -= 2) {
    ctx.font = `600 ${size}px ${FONT}`;
    width = ctx.measureText(phrase.text).width;
    if (width <= room) break;
  }
  ctx.font = `600 ${size}px ${FONT}`;
  // A sentence too long for the card at the smallest size is clipped with an
  // ellipsis, exactly as the atlas cell clips it. It used to be refused, and the
  // card then stayed on its atlas cell: at reading zoom that cell is magnified
  // into a grey slab, which is the one thing a card must never do. Clipped and
  // sharp beats whole and unreadable.
  let shown = phrase.text;
  if (width > room) {
    const ellipsis = '\u2026';
    let cut = shown.length;
    while (cut > 1) {
      shown = phrase.text.slice(0, cut) + ellipsis;
      if (ctx.measureText(shown).width <= room) break;
      cut -= 1;
    }
    width = ctx.measureText(shown).width;
  }
  const squeeze = Math.min(1, room / Math.max(width, 1));

  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  if (squeeze < 1) ctx.scale(squeeze, 1);
  ctx.fillText(shown, 0, 2);
  ctx.restore();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

function attachDetail(mesh, geo, data, atlas) {
  const phrases = atlas.phrases || [];
  const n = data.count;
  const aspect = CELL_W / CELL_H;

  // spatial buckets over the settled card positions, built once
  const grid = new Map();
  const bucket = (v) => Math.floor(v / DETAIL_CELL);
  for (let i = 0; i < n; i++) {
    if (atlas.isMark(data.phrase[i])) continue;
    const key = `${bucket(data.pos[i * 3])},${bucket(data.pos[i * 3 + 1])},${bucket(data.pos[i * 3 + 2])}`;
    let list = grid.get(key);
    if (!list) {
      list = [];
      grid.set(key, list);
    }
    list.push(i);
  }

  const blankCanvas = document.createElement('canvas');
  blankCanvas.width = 1;
  blankCanvas.height = 1;
  const blank = new THREE.CanvasTexture(blankCanvas);

  const group = new THREE.Group();
  group.frustumCulled = false;
  const slots = [];
  for (let s = 0; s < DETAIL_SLOTS; s++) {
    const material = new THREE.MeshBasicMaterial({
      map: blank,
      color: 0xffffff,
      side: THREE.DoubleSide,
      alphaTest: 0.35,
      transparent: false,
      depthWrite: true,
      depthTest: true,
      fog: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    quad.visible = false;
    quad.frustumCulled = false;
    group.add(quad);
    slots.push(quad);
  }
  mesh.add(group);

  const scaleAttr = geo.getAttribute('aScale');
  const hidden = new Set();
  const tooLong = new Set(); // phrases that never fit a detail card
  const cache = new Map();
  const cacheMax = DETAIL_SLOTS * 2;
  const camLocal = new THREE.Vector3();
  const localToCam = new THREE.Matrix4();
  const pt = new THREE.Vector3();
  const near = [];
  let lastRun = 0;
  let cleared = true;

  function textureFor(index) {
    const key = index % Math.max(1, phrases.length);
    let tex = cache.get(key);
    if (tex) {
      cache.delete(key);
      cache.set(key, tex);
      return tex;
    }
    const phrase = phrases[key];
    if (!phrase) return null;
    if (tooLong.has(key)) return null;
    tex = detailTexture(phrase);
    if (!tex) {
      tooLong.add(key);
      return null;
    }
    cache.set(key, tex);
    if (cache.size > cacheMax) {
      const oldest = cache.keys().next().value;
      cache.get(oldest).dispose();
      cache.delete(oldest);
    }
    return tex;
  }

  function release() {
    for (const s of slots) s.visible = false;
    if (hidden.size) {
      for (const i of hidden) scaleAttr.array[i] = data.scale[i];
      hidden.clear();
      scaleAttr.needsUpdate = true;
    }
    cleared = true;
  }

  mesh.onBeforeRender = (renderer, scene, camera) => {
    // the card-size maths is in screen pixels, so it has to know the screen: a
    // hardcoded height was wrong on every phone and wrong again the moment the
    // page was zoomed. Updated before any early return, so it stays true even
    // when the detail layer is idle.
    const viewH = renderer.domElement.clientHeight || 800;
    if (mesh.material.uniforms.uViewH.value !== viewH) mesh.material.uniforms.uViewH.value = viewH;

    const now = performance.now();
    if (now - lastRun < 90) return;
    lastRun = now;

    const uniforms = mesh.material.uniforms;
    mesh.updateWorldMatrix(true, false);
    camLocal.copy(camera.position);
    mesh.worldToLocal(camLocal);
    const dist = camLocal.length();

    if (uniforms.uAssemble.value < 0.999 || dist > DETAIL_NEAR || !grid.size) {
      if (!cleared) release();
      return;
    }

    const height = viewH;
    const viewW = renderer.domElement.clientWidth || 400;
    const dpr = renderer.getPixelRatio() || 1;
    const pxPerUnit = (height * 0.5) / Math.tan((camera.fov * Math.PI) / 360);

    // Cards are ranked by how much of the screen they cover, not by how close
    // they sit to the camera. At deep zoom the two disagree: a card a hand's
    // width off to the side can fill a third of the viewport while forty
    // smaller cards nearer the lens take every slot, and the big one is left
    // showing its atlas cell, magnified into a flat slab. Same slots, spent on
    // the cards a person is actually looking at.
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    const fovAspect = camera.aspect || 1;
    localToCam.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld);

    const bx = bucket(camLocal.x);
    const by = bucket(camLocal.y);
    const bz = bucket(camLocal.z);
    near.length = 0;
    for (let r = 0; r <= DETAIL_REACH; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dz = -r; dz <= r; dz++) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            const list = grid.get(`${bx + dx},${by + dy},${bz + dz}`);
            if (!list) continue;
            for (let k = 0; k < list.length; k++) {
              const i = list[k];
              pt.set(data.pos[i * 3], data.pos[i * 3 + 1], data.pos[i * 3 + 2]).applyMatrix4(localToCam);
              const depth = -pt.z; // in front of the lens is positive
              if (depth <= 0.02) continue;
              const px = (data.scale[i] * pxPerUnit) / Math.max(depth, 0.05); // width on screen
              if (px < DETAIL_MIN_PX) continue;
              // a huge card just outside the frame is no use on screen
              const limX = depth * tanHalf * fovAspect * 1.25;
              const limY = depth * tanHalf * 1.25;
              if (Math.abs(pt.x) > limX || Math.abs(pt.y) > limY) continue;
              near.push([px, i, depth]);
            }
          }
        }
      }
    }

    near.sort((a, b) => b[0] - a[0]);
    const count = Math.min(slots.length, near.length);

    const wanted = new Set();
    for (let s = 0; s < count; s++) {
      const i = near[s][1];
      const quad = slots[s];
      const tex = textureFor(data.phrase[i]);
      if (!tex) {
        // no detail card: the atlas copy stays at its own scale, which is the
        // only version of this sentence that is legible at all
        quad.visible = false;
        continue;
      }
      wanted.add(i);
      if (quad.material.map !== tex) {
        quad.material.map = tex;
        quad.material.needsUpdate = true;
      }
      const i4 = i * 4;
      const shade = data.color[i4 + 3];
      quad.material.color.setRGB(
        Math.min(1, data.color[i4] * shade * 1.15),
        Math.min(1, data.color[i4 + 1] * shade * 1.15),
        Math.min(1, data.color[i4 + 2] * shade * 1.15),
      );
      quad.position.set(data.pos[i * 3], data.pos[i * 3 + 1], data.pos[i * 3 + 2]);
      quad.quaternion.set(data.quat[i4], data.quat[i4 + 1], data.quat[i4 + 2], data.quat[i4 + 3]);
      // the closer the camera gets, the larger the detail cards are drawn, so a
      // sentence ends up wide enough on screen to actually read. Only the nearest
      // few dozen cards grow; the rest of the flower keeps its scale.
      const depth = near[s][2];
      // grow the card until its words are wide enough to read, and no further
      // than the texture can stay sharp: a card is never magnified
      const natW = (data.scale[i] * pxPerUnit) / Math.max(depth, 0.05);
      // the closer the camera gets, the larger the words are drawn, easing in
      // from the size at which a card stops being a shape and starts being a
      // sentence nobody can read. Bounded by the texture, so it never blurs.
      const ramp = Math.min(1, Math.max(0, (natW - DETAIL_MIN_PX) / 60));
      const targetW = Math.min(viewW * 0.8, DETAIL_MAX_PX / dpr) * ramp;
      const grow = Math.min(DETAIL_GROW, Math.max(1, targetW / Math.max(natW, 1)));
      // never wider on screen than the texture is: past that the card is being
      // magnified and the sentence blurs into a band of light
      // device pixels, not CSS ones: on a phone at ratio 3 a card 400 CSS px
      // wide is 1200 real pixels of texture being stretched from 1024
      const pxPerPx = pxPerUnit / Math.max(depth, 0.05);
      const roomPx = DETAIL_MAX_PX / (pxPerPx * dpr);
      const s0 = Math.min(data.scale[i] * grow, roomPx);
      quad.scale.set(s0, s0 / aspect, 1);
      quad.visible = true;
    }
    for (let s = count; s < slots.length; s++) slots[s].visible = false;

    // the atlas copy of a detailed card steps aside so the sharp one stands alone
    let dirty = false;
    for (const i of hidden) {
      if (!wanted.has(i)) {
        scaleAttr.array[i] = data.scale[i];
        hidden.delete(i);
        dirty = true;
      }
    }
    for (const i of wanted) {
      if (!hidden.has(i)) {
        scaleAttr.array[i] = 0;
        hidden.add(i);
        dirty = true;
      }
    }
    if (dirty) scaleAttr.needsUpdate = true;
    cleared = false;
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
    float ao = 0.42 + 0.58 * smoothstep(-0.10, 0.40, p.y);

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
      uKeyLow: { value: options.keyLow ?? 0.34 },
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
  if (options.detail !== false) attachDetail(mesh, geo, data, atlas);
  return mesh;
}

export { mulberry32, randomQuat, quatFromBasis };
