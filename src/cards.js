import * as THREE from 'three';

/**
 * Cards: one flat, textured rectangle per phrase copy.
 *
 * Everything a flower produces goes through CardBuilder, and every card in the
 * scene is drawn by a single InstancedMesh that shares one texture atlas, so the
 * whole flower is one draw call no matter how many thousand cards it has.
 */

export const CELL_W = 384;   // atlas cell, px
export const CELL_H = 96;    // 4:1, so every card is a wide strip
const COLS = 8;
const PAD = 14;

const FONT = '"Segoe UI", "Noto Sans", "Nirmala UI", "Leelawadee UI", "Microsoft YaHei", "Malgun Gothic", "Yu Gothic UI", system-ui, sans-serif';

// scripts that run right to left; canvas lays them out when told
const RTL = /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/** Small deterministic PRNG so a flower looks the same every load. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Every distinct phrase is rasterised once into a grid of cells. Cards then point
 * at a cell instead of carrying their own texture: 117 textures, one draw call.
 */
export function buildAtlas(phrases, anisotropy = 8) {
  const rows = Math.max(1, Math.ceil(phrases.length / COLS));
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL_W;
  canvas.height = rows * CELL_H;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  phrases.forEach((phrase, i) => {
    const text = phrase.text;
    const cx = (i % COLS) * CELL_W;
    const cy = Math.floor(i / COLS) * CELL_H;

    ctx.direction = RTL.test(text) ? 'rtl' : 'ltr';

    let size = 62;
    let width = 0;
    for (; size > 11; size -= 2) {
      ctx.font = `600 ${size}px ${FONT}`;
      width = ctx.measureText(text).width;
      if (width <= CELL_W - PAD * 2) break;
    }
    ctx.font = `600 ${size}px ${FONT}`;

    // a handful of phrases are still wider than a cell; squeeze rather than clip
    const squeeze = Math.min(1, (CELL_W - PAD * 2) / Math.max(width, 1));

    ctx.save();
    ctx.translate(cx + CELL_W / 2, cy + CELL_H / 2);
    if (squeeze < 1) ctx.scale(squeeze, 1);
    ctx.fillText(text, 0, 1);
    ctx.restore();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;

  const cells = phrases.map((_, i) => ({
    u: ((i % COLS) * CELL_W) / canvas.width,
    v: 1 - ((Math.floor(i / COLS) + 1) * CELL_H) / canvas.height,
    su: CELL_W / canvas.width,
    sv: CELL_H / canvas.height,
  }));

  return { texture, cells, canvas };
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();

/** Quaternion whose +X, +Y, +Z axes are the three vectors given. */
export function quatFromBasis(x, y, z) {
  _m.makeBasis(x, y, z);
  _q.setFromRotationMatrix(_m);
  return [_q.x, _q.y, _q.z, _q.w];
}

export function randomQuat(rnd) {
  const u1 = rnd(), u2 = rnd() * Math.PI * 2, u3 = rnd() * Math.PI * 2;
  const s1 = Math.sqrt(1 - u1), s2 = Math.sqrt(u1);
  return [s1 * Math.sin(u2), s1 * Math.cos(u2), s2 * Math.sin(u3), s2 * Math.cos(u3)];
}

export const vec = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Collects cards, then packs them into the flat arrays the GPU wants.
 * A flower only ever calls add().
 */
export class CardBuilder {
  constructor() {
    this.items = [];
  }

  /** p, q: final place and orientation. sp, sq: where it comes from. */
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
      data.pos[i3] = c.p[0]; data.pos[i3 + 1] = c.p[1]; data.pos[i3 + 2] = c.p[2];
      data.quat[i4] = c.q[0]; data.quat[i4 + 1] = c.q[1]; data.quat[i4 + 2] = c.q[2]; data.quat[i4 + 3] = c.q[3];
      data.startPos[i3] = c.sp[0]; data.startPos[i3 + 1] = c.sp[1]; data.startPos[i3 + 2] = c.sp[2];
      data.startQuat[i4] = c.sq[0]; data.startQuat[i4 + 1] = c.sq[1]; data.startQuat[i4 + 2] = c.sq[2]; data.startQuat[i4 + 3] = c.sq[3];
      data.scale[i] = c.s;
      data.color[i4] = c.c.r; data.color[i4 + 1] = c.c.g; data.color[i4 + 2] = c.c.b;
      data.color[i4 + 3] = c.shade ?? 1;
      data.start[i] = c.start;
      data.span[i] = c.span;
      data.seed[i] = c.seed;
      data.arc[i] = c.arc;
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
  attribute vec2 aUvScale;

  uniform float uProgress;
  uniform float uAssemble;
  uniform float uTime;
  uniform float uCardAspect;
  uniform vec3 uLight;
  uniform float uRim;
  uniform float uKeyLow;
  uniform float uFogNear;
  uniform float uFogFar;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vFog;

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

    vUv = aUv + uv * aUvScale;
    vColor = aColor.rgb * aColor.a * shade * shimmer * ao * (0.35 + 0.65 * appear);

    vec4 mv = modelViewMatrix * vec4(world, 1.0);
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uFogColor;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vFog;

  void main() {
    float a = texture2D(uMap, vUv).a;
    // alphaTest instead of blending: no sorting, no overdraw cost, crisp glyphs
    if (a < 0.20) discard;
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
  geo.setAttribute('aUvScale', inst(uvScale, 2));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: atlas.texture },
      uProgress: { value: 0 },
      uAssemble: { value: 0 },
      uTime: { value: 0 },
      uCardAspect: { value: CELL_W / CELL_H },
      uLight: { value: options.light ?? new THREE.Vector3(0.35, 0.72, 0.6).normalize() },
      uRim: { value: options.rim ?? 0.22 },
      uKeyLow: { value: options.keyLow ?? 0.34 },
      uFogColor: { value: new THREE.Color('#05030a') },
      uFogNear: { value: options.fogNear ?? 1.3 },
      uFogFar: { value: options.fogFar ?? 4.2 },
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
  return mesh;
}
