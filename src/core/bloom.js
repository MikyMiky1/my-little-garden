/**
 * How a flower opens.
 *
 * Every card carries a start time and a span, and the renderer turns those into
 * a growth curve. The same flower, with the same cards, can therefore perform
 * several different ways just by rewriting those two numbers: nothing else
 * about the plant changes, so a replay is a different performance of the same
 * flower.
 *
 * A variant maps (index, y, radius, start, span) to a new [start, span]. Each
 * one is deterministic: the same seed and the same variant give the same
 * performance, always.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const VARIANTS = {
  /** the way it is built: in the order the flower was made */
  'stem-out': (i, n, y, r, start, span) => [start, span],

  /** the other way round: the last thing made opens first */
  'tip-in': (i, n, y, r, start, span) => [1 - (start + span), span],

  /** from the outside in, so the flower closes towards its heart */
  'outside-in': (i, n, y, r, start, span) => [1.05 - r * 0.55 - start * 0.35, span * 1.15],

  /** from the heart outwards: the centre opens, the petals follow it */
  'heart-out': (i, n, y, r, start, span) => [start * 0.35 + r * 0.5, span * 1.1],

  /** bottom to top, so a spike fills upward like a glass */
  'bottom-up': (i, n, y, r, start, span) => [y * 0.62 + start * 0.3, span],

  /** a slow spiral round the axis, one petal after another */
  spiral: (i, n, y, r, start, span) => [((i * 0.6180339887498949) % 1) * 0.72 + start * 0.22, span * 0.9],

  /** all at once, then a long settle */
  together: (i, n, y, r, start, span) => [start * 0.25, span * 2.2],
};

export const BLOOM_VARIANTS = Object.keys(VARIANTS);

/** Rewrite a packed flower's timing so it performs as the named variant. */
export function applyBloom(data, variant) {
  const fn = VARIANTS[variant];
  if (!fn || variant === 'stem-out' || !data || !data.count) return data;

  const { count, pos, start, span } = data;
  const outStart = new Float32Array(count);
  const outSpan = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const y = pos[i * 3 + 1];
    const r = Math.hypot(pos[i * 3], pos[i * 3 + 2]);
    const [s, p] = fn(i, count, y, r, start[i], span[i]);
    outStart[i] = clamp01(s);
    outSpan[i] = Math.max(0.04, p);
  }

  data.start = outStart;
  data.span = outSpan;
  return data;
}

/** The variant a flower performs on this load. */
export function pickVariant(seed, variants = BLOOM_VARIANTS) {
  return variants[Math.abs(Math.floor(seed)) % variants.length];
}
