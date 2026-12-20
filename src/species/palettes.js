/**
 * Named palettes.
 *
 * A species never carries raw hex stops. It names a palette, and the palette
 * carries a family (what a person would call the colour), a gradient of at
 * least three stops from the throat of the flower to the tip of the petal, and
 * the colours of the stem and the leaves.
 *
 * The family is what the uniqueness test compares, so two species that share a
 * palette are still distinct only if something structural separates them.
 */


/**
 * Colour mass.
 *
 * The palettes are drawn from real petals, and a real petal's tip is nearly
 * white. Rendered small, with light falling off and cards overlapping, those
 * near-white stops read as dust, and a flower built mostly from them looks
 * faded rather than coloured. Every stop therefore gets pushed away from grey,
 * and a stop that is nearly white takes the hue of the stop before it and comes
 * down to where it still has colour in it.
 */
function punch(hex, hueFrom) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l0 = (max + min) / 2;
  const d = max - min;
  let h = hueFrom ? hueFrom.h : 0;
  let sat = hueFrom ? hueFrom.s : 0;
  if (d > 0.0001) {
    sat = l0 > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) / 6 : max === g ? ((b - r) / d + 2) / 6 : ((r - g) / d + 4) / 6;
  }
  let l = l0;
  let s2 = sat;
  if (l0 > 0.82) {
    // a near-white tip: keep the hue of the colour it grew out of
    l = 0.78;
    s2 = Math.max(0.42, sat * 0.9);
  } else {
    s2 = Math.min(1, sat * 1.18 + 0.06);
    l = Math.max(0.06, l0 * 0.95);
  }
  const q = l < 0.5 ? l * (1 + s2) : l + s2 - l * s2;
  const p1 = 2 * l - q;
  const to = (t) => {
    let x = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    const v = x < 1 / 6 ? p1 + (q - p1) * 6 * x : x < 1 / 2 ? q : x < 2 / 3 ? p1 + (q - p1) * (2 / 3 - x) * 6 : p1;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  };
  const out = `#${[to(h + 1 / 3), to(h), to(h - 1 / 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  return { hex: out, hsl: { h, s: s2, l } };
}

function punchStops(stops) {
  let hue = null;
  return stops.map((hex) => {
    const out = punch(hex, hue);
    hue = out.hsl;
    return out.hex;
  });
}

export const PALETTES = {
  rose: {
    family: 'red',
    stops: ['#3d0510', '#a81238', '#ff5c7a', '#ffc2ce'],
    stem: '#3f5a2c',
    leaf: '#54713a',
  },
  blush: {
    family: 'pink',
    stops: ['#6b1e3c', '#d86a92', '#ffb9cf', '#fff0f5'],
    stem: '#4a6034',
    leaf: '#6b8548',
  },
  coral: {
    family: 'orange',
    stops: ['#5c1608', '#c8391a', '#ff7a45', '#ffc9a8'],
    stem: '#46592e',
    leaf: '#5f7a3c',
  },
  amber: {
    family: 'gold',
    stops: ['#4a2405', '#b06a10', '#ffb02e', '#ffe6a8'],
    stem: '#4f5c22',
    leaf: '#6d7d33',
  },
  butter: {
    family: 'yellow',
    stops: ['#5c4608', '#c9a01c', '#ffe45c', '#fffbe0'],
    stem: '#4c6329',
    leaf: '#6a8340',
  },
  acid: {
    family: 'green',
    stops: ['#1c3a10', '#5c8f22', '#a8d94a', '#eaffb0'],
    stem: '#3d5a24',
    leaf: '#5e8036',
  },
  moss: {
    family: 'green',
    stops: ['#10240f', '#33572c', '#7a9c5a', '#d2e6bc'],
    stem: '#2c4423',
    leaf: '#4a6b34',
  },
  teal: {
    family: 'teal',
    stops: ['#04211f', '#0d5a55', '#3fbfae', '#d6fff5'],
    stem: '#2d4a3f',
    leaf: '#3f6b56',
  },
  sky: {
    family: 'blue',
    stops: ['#08183a', '#1f4fa8', '#5f9bff', '#d8e8ff'],
    stem: '#33472c',
    leaf: '#4d6b3c',
  },
  violet: {
    family: 'violet',
    stops: ['#1b0a3d', '#4b2a9e', '#8f6cff', '#e2d8ff'],
    stem: '#37452c',
    leaf: '#52663c',
  },
  ice: {
    family: 'blue',
    stops: ['#12202e', '#3f6b8a', '#a8cfe0', '#ffffff'],
    stem: '#374a44',
    leaf: '#4f6b5e',
  },
  ash: {
    family: 'neutral',
    stops: ['#14161a', '#3c4048', '#8a9098', '#e6e9ee'],
    stem: '#3a3f36',
    leaf: '#555c48',
  },
  wine: {
    family: 'red',
    stops: ['#16040a', '#4a0a1e', '#9c1f4a', '#e88fb0'],
    stem: '#3a2a24',
    leaf: '#4f3f30',
  },
  copper: {
    family: 'orange',
    stops: ['#241006', '#6b2c10', '#b8642a', '#f0c49a'],
    stem: '#4a3324',
    leaf: '#5f4a32',
  },
  plum: {
    family: 'violet',
    stops: ['#1a0618', '#4a1440', '#8f3f7a', '#e6b8d8'],
    stem: '#3a2a30',
    leaf: '#4f3f44',
  },
  sand: {
    family: 'neutral',
    stops: ['#2a2118', '#5c4a34', '#a89170', '#f0e6d2'],
    stem: '#4a4432',
    leaf: '#5f5a42',
  },
};

export const paletteNames = Object.keys(PALETTES);

const punched = new Map();

export const palette = (name) => {
  const key = PALETTES[name] ? name : 'blush';
  if (!punched.has(key)) {
    const base = PALETTES[key];
    punched.set(key, { ...base, stops: punchStops(base.stops) });
  }
  return punched.get(key);
};
