import * as THREE from 'three';
import { clamp, lerp, rand } from './math.js';

/**
 * Colour, in the two forms the flowers keep asking for: a ramp between a few
 * hex stops, and a small nudge that stops a field of cards reading as one flat
 * plastic sheet.
 */

export const color = (hex) => new THREE.Color(hex);

/** A ramp of hex stops, sampled 0..1. */
export function ramp(stops, t) {
  const n = stops.length - 1;
  const x = clamp(t) * n;
  const i = Math.min(n - 1, Math.floor(x));
  const f = x - i;
  return new THREE.Color(stops[i]).lerp(new THREE.Color(stops[i + 1]), f);
}

/** A ramp of THREE.Color objects, sampled 0..1. */
export function rampColors(stops, t) {
  const n = stops.length - 1;
  const x = clamp(t) * n;
  const i = Math.min(n - 1, Math.floor(x));
  return stops[i].clone().lerp(stops[i + 1], x - i);
}

/** The same colour, a little lighter or darker, without leaving its hue. */
export function nudge(c, rnd, amount = 0.12) {
  const k = 1 + rand(rnd, -amount, amount);
  return new THREE.Color(
    clamp(c.r * k, 0, 1),
    clamp(c.g * k, 0, 1),
    clamp(c.b * k, 0, 1),
  );
}

/** Push a colour toward white by t. */
export const pale = (c, t) => c.clone().lerp(new THREE.Color('#ffffff'), t);

/** Push a colour toward black by t. */
export const deep = (c, t) => c.clone().lerp(new THREE.Color('#000000'), t);

/** Mix two colours, in place on a fresh instance. */
export const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(t));

/** sRGB hex -> the same colour with a different lightness, cheap and readable. */
export function lighten(c, t) {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return new THREE.Color().setHSL(hsl.h, hsl.s, clamp(hsl.l + t));
}

export function withHue(c, shift) {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return new THREE.Color().setHSL((hsl.h + shift + 1) % 1, hsl.s, hsl.l);
}

export { lerp };
