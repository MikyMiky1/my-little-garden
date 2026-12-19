import * as THREE from 'three';

/**
 * How much of the world a flower needs on screen.
 *
 * The camera used to be told the whole plant's box, which sounds fair and is
 * not: a plant that carries a small bloom on a long stem then gets framed by
 * its stem, and the flower itself ends up a smudge in the middle of the card.
 * The catalogue species all grow from one set of proportions, so they were all
 * framed that way together and they all read small, while the hand-built
 * flowers, which are mostly bloom, filled the card.
 *
 * So the box is built around the bloom, with a slice of stem left under it so
 * the flower does not look cut out and floating. `bloomFrom` is where the top
 * of the plant starts voting: everything above 45% of its height counts as
 * flower, everything below as stem and leaf.
 */
export const BLOOM_FROM = 0.45;
const MARGIN_W = 1.22;
const MARGIN_H = 1.5;

export function frameFor(data) {
  if (!data.count) return { halfHeight: 0.9, halfWidth: 0.75, halfDepth: 0.75, centerY: 0.22 };

  let minY = Infinity;
  let maxY = -Infinity;
  let plantX = 0;
  let plantZ = 0;
  for (let i = 0; i < data.count; i++) {
    const x = data.pos[i * 3];
    const y = data.pos[i * 3 + 1];
    const z = data.pos[i * 3 + 2];
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (Math.abs(x) > plantX) plantX = Math.abs(x);
    if (Math.abs(z) > plantZ) plantZ = Math.abs(z);
  }

  const bloomFrom = minY + (maxY - minY) * BLOOM_FROM;
  const xs = [];
  const zs = [];
  for (let i = 0; i < data.count; i++) {
    if (data.pos[i * 3 + 1] < bloomFrom) continue;
    xs.push(Math.abs(data.pos[i * 3]));
    zs.push(Math.abs(data.pos[i * 3 + 2]));
  }
  // A percentile, not the maximum: one stray card at the edge of a petal is
  // not the flower, and letting it set the frame is how a bloom ends up small
  // in the middle of its own card.
  const pct = (arr, p) => {
    if (!arr.length) return 0;
    const sorted = arr.slice().sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
  };
  const bloomX = pct(xs, 0.98);
  const bloomZ = pct(zs, 0.98);

  const plantH = Math.max(0.2, maxY - minY);
  const bloomH = Math.max(0.06, maxY - bloomFrom);
  const centerY = (maxY + minY) / 2;

  // The frame holds the whole plant, because a flower cut off at the stem looks
  // like a sticker. What it does not do is let one leaf set the width: a leaf
  // may widen the shot to twice the bloom's own width and no further, or the
  // flower ends up a smudge in the middle of its own card.
  const halfHeight = Math.max(0.12, (bloomH / 2) * MARGIN_H);
  const halfWidth = Math.max(0.12, Math.max(bloomX, 0.1) * MARGIN_W);
  const halfDepth = Math.max(0.08, Math.max(bloomZ, 0.08) * MARGIN_W);

  // The caption block owns the bottom of a phone screen, so the flower sits
  // high in the card rather than dead in the middle of it.
  return {
    halfHeight,
    halfWidth,
    halfDepth,
    centerY: (maxY + bloomFrom) / 2 - halfHeight * 0.12,
    bloomFrom,
    bloomH,
  };
}

/** The camera-frame fit: never closer than the plain box fit, only ever further. */
export function fitDistance(camera, subject, direction) {
  const vFov = (camera.fov * Math.PI) / 180;
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(worldUp, direction);
  if (right.lengthSq() < 1e-8) right.set(1, 0, 0);
  right.normalize();
  const camUp = new THREE.Vector3().crossVectors(direction, right).normalize();

  let distance = Math.max(
    subject.halfHeight / Math.tan(vFov / 2),
    subject.halfWidth / Math.tan(hFov / 2),
  );
  const corner = new THREE.Vector3();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        corner.set(sx * subject.halfWidth, sy * subject.halfHeight, sz * (subject.halfDepth ?? subject.halfWidth));
        const along = corner.dot(direction);
        distance = Math.max(
          distance,
          Math.abs(corner.dot(camUp)) / Math.tan(vFov / 2) + along,
          Math.abs(corner.dot(right)) / Math.tan(hFov / 2) + along,
        );
      }
    }
  }
  return Math.max(0.9, distance);
}
