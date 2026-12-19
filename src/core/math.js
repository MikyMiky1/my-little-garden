import * as THREE from 'three';

/**
 * Small maths the shapes and flowers share. Nothing here knows about flowers.
 */

export const TAU = Math.PI * 2;

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Deterministic PRNG, so a flower looks the same on every load. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rand = (rnd, a = 0, b = 1) => a + (b - a) * rnd();
export const pick = (rnd, list) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];

/* ------------------------------------------------------------------ vectors */

export const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Rotate v about the Y axis by angle. */
export const rotY = (v, angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};

/* -------------------------------------------------------------- quaternions */

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

const asVector = (v) => (v && v.isVector3 ? v : new THREE.Vector3(v[0], v[1], v[2]));

/** Quaternion whose +X, +Y, +Z axes are the three vectors given. */
export function quatFromBasis(x, y, z) {
  _m.makeBasis(asVector(x), asVector(y), asVector(z));
  _q.setFromRotationMatrix(_m);
  return [_q.x, _q.y, _q.z, _q.w];
}

/**
 * A card's orientation from the surface it lies on: +Z is the normal, +Y runs
 * along `up` projected onto the surface, and `roll` spins it in its own plane.
 * Falls back to a stable axis when the up hint is parallel to the normal.
 */
export function frameQuat(normal, up = [0, 1, 0], roll = 0) {
  const n = norm(normal);
  let u = norm(up);
  if (Math.abs(dot(n, u)) > 0.985) u = Math.abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
  let x = cross(u, n);
  if (len(x) < 1e-6) x = cross([1, 0, 0], n);
  x = norm(x);
  const y = norm(cross(n, x));
  if (!roll) return quatFromBasis(x, y, n);
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  return quatFromBasis(add(mul(x, c), mul(y, s)), add(mul(y, c), mul(x, -s)), n);
}

export function randomQuat(rnd) {
  const u1 = rnd();
  const u2 = rnd() * TAU;
  const u3 = rnd() * TAU;
  const s1 = Math.sqrt(1 - u1);
  const s2 = Math.sqrt(u1);
  return [s1 * Math.sin(u2), s1 * Math.cos(u2), s2 * Math.sin(u3), s2 * Math.cos(u3)];
}

export function quatFromEuler(x, y, z) {
  _e.set(x, y, z);
  _q.setFromEuler(_e);
  return [_q.x, _q.y, _q.z, _q.w];
}

/**
 * A local frame on a surface: pass a normal and an up hint, get a function that
 * turns local (x across, y along, z out) into world space. Every flower that
 * repeats a shape over a curved body uses this.
 */
export function basisFor(normal, up = [0, 1, 0]) {
  const z = norm(normal);
  let y = sub(up, mul(z, dot(up, z)));
  if (len(y) < 1e-6) y = Math.abs(z[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
  y = norm(y);
  const x = norm(cross(y, z));
  return (v) => [
    x[0] * v[0] + y[0] * v[1] + z[0] * v[2],
    x[1] * v[0] + y[1] * v[1] + z[1] * v[2],
    x[2] * v[0] + y[2] * v[1] + z[2] * v[2],
  ];
}

/* ----------------------------------------------------------------- patterns */

/** Vogel spiral: the arrangement sunflower seeds actually use. */
export function phyllotaxis(count, radius = 1, turn = 2.399963229728653) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const r = radius * Math.sqrt((i + 0.5) / count);
    const a = i * turn;
    out.push([Math.cos(a) * r, Math.sin(a) * r, i / count]);
  }
  return out;
}

/** Evenly spread points on a sphere. */
export function fibonacciSphere(count, radius = 1) {
  const out = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = golden * i;
    out.push([Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius]);
  }
  return out;
}
