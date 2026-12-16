import * as THREE from 'three';
import { CardBuilder, quatFromBasis, randomQuat, mulberry32 } from '../cards.js';

/**
 * Open rose (Rosa).
 *
 * The first flower in the garden is a rose seen from the side: tall, cupped, seven
 * whorls standing up around a hollow throat. This one is the same species at the
 * other end of its life, seen from the front: a bloom that has opened all the way
 * out into a wide shallow disc, so flat that its width is three times its height.
 *
 * What makes it read as this flower and not a generic disc of text:
 *
 *   - the disc is wide and shallow, and it is not smooth at the edge. Every petal
 *     ends in a ruffled, feathered rim, so the silhouette is a fringe of loose
 *     threads rather than a clean circle.
 *   - the rim is bleached pale and the heart is deep magenta. The colour is a
 *     function of how far out and how high the card sits, so the light seems to
 *     fall into the middle of the flower.
 *   - under the bloom there is a ring of long, thin sepals that leave the flower
 *     almost horizontally and then curl down past the stem. They are the reason
 *     the bloom looks like it is sitting on something.
 *   - the stem is thick and bristled, and two big veined leaves hang off it low
 *     down, one either side. A rose is a whole plant, not a flower head.
 *
 * Construction: a petal is a sheet written as f(s, t), sampled on a jittered grid,
 * with the card turned to the sheet's own tangents. The sepals and the stem are
 * ropes instead: cards rolled around a curve, so they stay solid from any angle.
 */

const PHRASES = [
  ['English', 'I love you'],
  ['Arabic', 'أحبك'],
  ['Spanish', 'Te quiero'],
  ['French', "Je t'aime"],
  ['German', 'Ich liebe dich'],
  ['Italian', 'Ti amo'],
  ['Portuguese', 'Eu te amo'],
  ['Russian', 'Я тебя люблю'],
  ['Japanese', '愛してる'],
  ['Korean', '사랑해'],
  ['Chinese', '我爱你'],
  ['Cantonese', '我愛你'],
  ['Hindi', 'मैं तुमसे प्यार करता हूँ'],
  ['Urdu', 'میں تم سے پیار کرتا ہوں'],
  ['Bengali', 'আমি তোমাকে ভালোবাসি'],
  ['Assamese', 'মই তোমাক ভাল পাঁও'],
  ['Punjabi', 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ'],
  ['Gujarati', 'હું તને પ્રેમ કરું છું'],
  ['Marathi', 'मी तुझ्यावर प्रेम करतो'],
  ['Bhojpuri', 'हम तोहसे प्यार करीं'],
  ['Tamil', 'நான் உன்னை காதலிக்கிறேன்'],
  ['Telugu', 'నేను నిన్ను ప్రేమిస్తున్నాను'],
  ['Malayalam', 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു'],
  ['Kannada', 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ'],
  ['Nepali', 'म तिमीलाई माया गर्छु'],
  ['Sinhala', 'මම ඔයාට ආදරෙයි'],
  ['Thai', 'ฉันรักคุณ'],
  ['Lao', 'ຂ້ອຍຮັກເຈົ້າ'],
  ['Khmer', 'ខ្ញុំស្រលាញ់អ្នក'],
  ['Burmese', 'ငါ မင်းကို ချစ်တယ်'],
  ['Tibetan', 'ང་ཁྱེད་ལ་དགའ་པོ་ཡོད'],
  ['Vietnamese', 'Anh yêu em'],
  ['Indonesian', 'Aku cinta kamu'],
  ['Malay', 'Saya cintakan awak'],
  ['Javanese', 'Aku tresna karo kowe'],
  ['Sundanese', 'Abdi bogoh ka anjeun'],
  ['Filipino', 'Mahal kita'],
  ['Cebuano', 'Gihigugma ko ikaw'],
  ['Tok Pisin', 'Mi laikim yu'],
  ['Turkish', 'Seni seviyorum'],
  ['Azerbaijani', 'Səni sevirəm'],
  ['Turkmen', 'Men seni söýýärin'],
  ['Kazakh', 'Мен сені жақсы көремін'],
  ['Kyrgyz', 'Мен сени сүйөм'],
  ['Uzbek', 'Men seni sevaman'],
  ['Tajik', 'Ман туро дӯст медорам'],
  ['Persian', 'دوستت دارم'],
  ['Kurdish', 'Ez te hez dikim'],
  ['Pashto', 'زه تا سره مينه لرم'],
  ['Uyghur', 'مەن سېنى سۆيىمەن'],
  ['Mongolian', 'Би чамд хайртай'],
  ['Hebrew', 'אני אוהב אותך'],
  ['Yiddish', 'איך ליב דיך'],
  ['Greek', 'Σ\' αγαπώ'],
  ['Georgian', 'მიყვარხარ'],
  ['Armenian', 'Ես քեզ սիրում եմ'],
  ['Albanian', 'Të dua'],
  ['Romanian', 'Te iubesc'],
  ['Bulgarian', 'Обичам те'],
  ['Macedonian', 'Те сакам'],
  ['Serbian', 'Волим те'],
  ['Croatian', 'Volim te'],
  ['Bosnian', 'Volim te'],
  ['Slovenian', 'Ljubim te'],
  ['Polish', 'Kocham cię'],
  ['Czech', 'Miluji tě'],
  ['Slovak', 'Ľúbim ťa'],
  ['Hungarian', 'Szeretlek'],
  ['Ukrainian', 'Я тебе кохаю'],
  ['Belarusian', 'Я цябе кахаю'],
  ['Lithuanian', 'Aš tave myliu'],
  ['Latvian', 'Es tevi mīlu'],
  ['Estonian', 'Ma armastan sind'],
  ['Finnish', 'Rakastan sinua'],
  ['Swedish', 'Jag älskar dig'],
  ['Norwegian', 'Jeg elsker deg'],
  ['Danish', 'Jeg elsker dig'],
  ['Icelandic', 'Ég elska þig'],
  ['Faroese', 'Eg elski teg'],
  ['Dutch', 'Ik hou van je'],
  ['Flemish', 'Ik zie je graag'],
  ['Afrikaans', 'Ek is lief vir jou'],
  ['Luxembourgish', 'Ech hunn dech gär'],
  ['German Swiss', 'Ich ha di lieb'],
  ['Welsh', "Rwy'n dy garu di"],
  ['Irish', 'Is breá liom tú'],
  ['Scottish Gaelic', 'Tha gaol agam ort'],
  ['Manx', 'Ta graih aym ort'],
  ['Cornish', "My a'th kar"],
  ['Breton', 'Da garout a ran'],
  ['Basque', 'Maite zaitut'],
  ['Catalan', "T'estimo"],
  ['Galician', 'Quérote'],
  ['Asturian', 'Quiérote'],
  ['Occitan', "T'aimi"],
  ['Corsican', 'Ti tengu caru'],
  ['Sardinian', "T'amo"],
  ['Friulian', 'Ti ami'],
  ['Romansh', 'Jau ta tem'],
  ['Sicilian', 'Ti vogghiu beni'],
  ['Neapolitan', 'Te voglio bene'],
  ['Venetian', 'Te vòjo ben'],
  ['Maltese', 'Inħobbok'],
  ['Esperanto', 'Mi amas vin'],
  ['Latin', 'Te amo'],
  ['Hawaiian', 'Aloha au iā ʻoe'],
  ['Māori', 'Kei te aroha au ki a koe'],
  ['Samoan', 'Ou te alofa ia te oe'],
  ['Tongan', "'Ofa atu"],
  ['Fijian', 'Au lomani iko'],
  ['Swahili', 'Nakupenda'],
  ['Kinyarwanda', 'Ndagukunda'],
  ['Luganda', 'Nkwagala'],
  ['Lingala', 'Nalingi yo'],
  ['Wolof', 'Nob naa la'],
  ['Bambara', "N b'i fɛ"],
  ['Yoruba', 'Mo nífẹ̀ẹ́ rẹ'],
  ['Igbo', "Ahụrụ m gị n'anya"],
  ['Hausa', 'Ina son ka'],
  ['Somali', 'Waan ku jeclahay'],
  ['Oromo', 'Sin jaalladha'],
  ['Amharic', 'እወድሃለሁ'],
  ['Tigrinya', 'እየፈተውኩኻ'],
  ['Zulu', 'Ngiyakuthanda'],
  ['Xhosa', 'Ndiyakuthanda'],
  ['Shona', 'Ndinokuda'],
  ['Chichewa', 'Ndimakukonda'],
  ['Sesotho', 'Kea u rata'],
  ['Setswana', 'Ke a go rata'],
  ['Malagasy', 'Tiako ianao'],
  ['Hmong', 'Kuv hlub koj'],
  ['Cherokee', 'ᎬᎨᏳᎢ'],
  ['Quechua', 'Munakuyki'],
  ['Guaraní', 'Rohayhu'],
  ['Nahuatl', 'Nimitztlazohtla'],
  ['Haitian Creole', 'Mwen renmen ou'],
];

const RAD = Math.PI / 180;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * How hard the bloom is squashed vertically. The petals are written with angles
 * measured from straight up, and then only the vertical step is scaled, so a petal
 * that leaves the flower at 70 degrees still leaves at 70 degrees but covers much
 * less height. That is the difference between a cup and a plate.
 */
const FY = 0.42;

const DEEP = new THREE.Color('#a81347');
const MID = new THREE.Color('#e12b6b');
const PINK = new THREE.Color('#ff5f96');
const PALE = new THREE.Color('#ffc4dc');
const WHITE = new THREE.Color('#fff7fb');
const STEM_DARK = new THREE.Color('#0c3f26');
const STEM_LIGHT = new THREE.Color('#63d59a');
const VEIN = new THREE.Color('#b6f2cb');

/**
 * Rings of petals, outermost first.
 *
 * n      how many petals
 * r      how far out their feet sit
 * y      how high their feet sit
 * tilt   angle from straight up: 0 stands up, 90 lies flat, past 90 hangs down
 * curl   how much more it bends over as it runs out to its tip
 * len    length along its own spine
 * w      half width at its widest
 * cup    how much the sheet folds across its width
 * cardW  how finely it is covered in text
 * tone   0 outer, 1 inner: drives how pale and how bright the cards are
 */
const RINGS = [
  { n: 15, r: 0.400, y: 0.000, tilt: 87, curl: 8, len: 0.275, w: 0.170, cup: 0.20, cardW: 0.0265, tone: 0.00 },
  { n: 13, r: 0.310, y: 0.024, tilt: 74, curl: 16, len: 0.250, w: 0.160, cup: 0.24, cardW: 0.0250, tone: 0.10 },
  { n: 11, r: 0.230, y: 0.048, tilt: 52, curl: 28, len: 0.215, w: 0.145, cup: 0.28, cardW: 0.0230, tone: 0.24 },
  { n: 9, r: 0.155, y: 0.070, tilt: 34, curl: 18, len: 0.170, w: 0.120, cup: 0.32, cardW: 0.0200, tone: 0.40 },
  { n: 7, r: 0.085, y: 0.088, tilt: 18, curl: 4, len: 0.120, w: 0.090, cup: 0.34, cardW: 0.0170, tone: 0.58 },
];

const STEM_TOP = -0.170;
const STEM_BOTTOM = -1.02;
const BUD_CENTER = new THREE.Vector3(0, 0.02, 0);
const BUD_RADIUS = 0.115;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
const basisQuat = (x, y, z) => quatFromBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z));

function spin(azimuth, v) {
  const ca = Math.cos(azimuth);
  const sa = Math.sin(azimuth);
  return [v[0] * ca + v[2] * sa, v[1], -v[0] * sa + v[2] * ca];
}

/** Where a card waits during the bud stage: a small tight ball on the stem. */
function budStart(point, rnd) {
  const d = norm(sub(point, [BUD_CENTER.x, BUD_CENTER.y, BUD_CENTER.z]));
  const j = norm([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
  const u = norm([d[0] * 0.7 + j[0] * 0.3, d[1] * 0.7 + j[1] * 0.3, d[2] * 0.7 + j[2] * 0.3]);
  const radius = BUD_RADIUS * (0.45 + 0.6 * rnd());
  return [
    BUD_CENTER.x + u[0] * radius,
    BUD_CENTER.y + u[1] * radius * 1.25,
    BUD_CENTER.z + u[2] * radius,
  ];
}

// ---------------------------------------------------------------------------
// one petal

const STEPS = 22;

/** The petal's spine in its own frame: x runs out from the flower, y is up. */
function spineOf(ring) {
  const pts = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let i = 1; i <= STEPS; i++) {
    const s = i / STEPS;
    const a = (ring.tilt + ring.curl * Math.pow(s, 1.6)) * RAD;
    x += (Math.sin(a) * ring.len) / STEPS;
    y += (Math.cos(a) * ring.len * FY) / STEPS;
    pts.push([x, y]);
  }
  return pts;
}

/**
 * Half width at s. Narrow where it grips the flower, broad over most of its length,
 * blunt at the tip, and crinkled the whole way along so the edge never reads as a
 * clean arc.
 */
function widthAt(ring, s) {
  const foot = 0.30 + 0.70 * smooth(0.0, 0.26, s);
  const tip = 1 - Math.pow(smooth(0.80, 1.0, s), 1.7);
  const crinkle = 1 + 0.05 * Math.sin(s * Math.PI * 7.0);
  return ring.w * foot * tip * crinkle;
}

/** A point on the petal sheet. */
function sheetPoint(ring, spine, s, t, twist) {
  const i = Math.min(STEPS - 1, Math.floor(s * STEPS));
  const f = s * STEPS - i;
  const sx = spine[i][0] + (spine[i + 1][0] - spine[i][0]) * f;
  const sy = spine[i][1] + (spine[i + 1][1] - spine[i][1]) * f;

  const a = (ring.tilt + ring.curl * Math.pow(s, 1.6)) * RAD;
  const nx = Math.cos(a);
  const ny = -Math.sin(a);

  const w = widthAt(ring, s);
  const cup = ring.cup * (1 - 0.55 * s);
  const tw = twist * s;

  const ax = nx * Math.sin(tw);
  const ay = ny * Math.sin(tw);
  const az = Math.cos(tw);

  // the cup pulls the two edges back along the normal
  let dip = -cup * t * t * w;

  // the last third of the petal waves across its width: this is the ruffled rim
  const loose = smooth(0.58, 1.0, s);
  dip += loose * w * (0.11 * Math.sin(t * 8.5 + ring.tone * 6.0) + 0.06 * Math.sin(t * 19.0));

  return [
    ring.r + sx + ax * t * w + nx * dip,
    ring.y + sy + ay * t * w + ny * dip,
    az * t * w,
  ];
}

/** The card frame at a point on the sheet, from the sheet's own tangents. */
function frameAt(ring, spine, s, t, twist) {
  const point = sheetPoint(ring, spine, s, t, twist);

  const a = (ring.tilt + ring.curl * Math.pow(s, 1.6)) * RAD;
  const nx = Math.cos(a);
  const ny = -Math.sin(a);
  const tw = twist * s;

  const across = norm([nx * Math.sin(tw), ny * Math.sin(tw), Math.cos(tw)]);

  const ds = 0.008;
  const s2 = Math.min(1, s + ds);
  const along = norm(sub(sheetPoint(ring, spine, s2, t, twist), point));

  let n = norm(cross(across, along));
  let along2 = along;
  if (Math.hypot(n[0], n[1], n[2]) < 1e-4) {
    along2 = norm([Math.sin(a), Math.cos(a), 0]);
    n = norm(cross(across, along2));
  }
  if (Math.hypot(n[0], n[1], n[2]) < 1e-4) n = [0, 1, 0];

  // A petal that curls past vertical flips its own normal, and a card facing away
  // from the camera is culled: whole petals vanish. Force every petal to face the
  // sky, which is the side the flower is seen from.
  if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
  along2 = norm(cross(n, across));

  return { point, across, along: along2, n };
}

/** A rope: cards rolled around a curve so it stays solid from any side. */
function rope(b, curve, opts) {
  const { rnd, count, radius, color, shade, start, span, phrase, thick = 0.03 } = opts;
  for (let i = 0; i < count; i++) {
    const h = i / Math.max(1, count - 1);
    const p = curve(h);
    const p2 = curve(Math.min(1, h + 0.01));
    const p0 = curve(Math.max(0, h - 0.01));
    const tangent = norm(sub(p2, p0));
    const ref = Math.abs(tangent[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = norm(cross(tangent, ref));
    const v = norm(cross(tangent, u));

    const a = rnd() * Math.PI * 2;
    const rad = radius * (0.55 + 0.5 * rnd());
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const nrm = norm([u[0] * ca + v[0] * sa, u[1] * ca + v[1] * sa, u[2] * ca + v[2] * sa]);
    const pos = [p[0] + nrm[0] * rad, p[1] + nrm[1] * rad, p[2] + nrm[2] * rad];

    b.add({
      p: pos,
      q: basisQuat(tangent, norm(cross(nrm, tangent)), nrm),
      sp: pos,
      sq: randomQuat(rnd),
      s: thick * (0.85 + 0.35 * rnd()),
      c: color(rnd()),
      shade: shade(h, nrm, rnd()),
      start: start + h * span * 0.9,
      span: span * 0.22,
      seed: rnd(),
      arc: 0,
      m: 1,
      phrase: phrase(),
    });
  }
}

export default {
  id: 'openrose',
  name: 'Open Rose',
  subtitle: 'the whole bloom, wide open',
  quote: 'The same words hold the whole thing up: petal, sepal, stem and leaf.',
  duration: 24,

  stages: [
    { id: 'bud', label: 'bud', from: 0.0, to: 0.16 },
    { id: 'stem', label: 'stem', from: 0.16, to: 0.38 },
    { id: 'bloom', label: 'bloom', from: 0.38, to: 0.78 },
    { id: 'quote', label: 'quote', from: 0.78, to: 1.0 },
  ],

  phrases: PHRASES.map(([lang, text]) => ({ lang, text })),

  build() {
    const rnd = mulberry32(0x0b10ed);
    const b = new CardBuilder();
    const languages = PHRASES.length;
    const pick = () => Math.floor(rnd() * languages);

    const bloomFrom = 0.38;
    const stemFrom = 0.16;
    const stemTo = 0.38;

    // ---- the heart of the flower ----
    // Under the petals there is a solid mass, not a shell. Without it every gap
    // between two petals shows the background and the bloom reads hollow. A
    // Fibonacci disc, gently domed, deeper at the very middle where the last
    // petals are still closed over each other.
    {
      const R = 0.255;
      const cards = 6000;
      for (let i = 0; i < cards; i++) {
        const u = (i + 0.5) / cards;
        const rho = R * Math.sqrt(u);
        const phi = i * GOLDEN;
        const k = rho / R;

        // domed, with a shallow dip in the very middle
        const y = 0.104 - 0.018 * k * k;
        const ca = Math.cos(phi);
        const sa = Math.sin(phi);
        const rr = rho * (0.99 + 0.02 * rnd());

        const point = [rr * ca, y + (rnd() - 0.5) * 0.004, rr * sa];
        const slope = 0.030 * 2 * k + 0.01;
        const normal = norm([ca * slope * 6, 1.0, sa * slope * 6]);
        const across = norm([-sa, 0, ca]);
        const along = norm(cross(normal, across));

        const color = DEEP.clone()
          .lerp(MID, 0.65 + 0.35 * rnd())
          .lerp(PINK, 0.45 * smooth(0.35, 1.0, k))
          .lerp(PALE, 0.14 * rnd());

        b.add({
          p: point,
          q: basisQuat(along, across, normal),
          sp: budStart(point, rnd),
          sq: randomQuat(rnd),
          s: 0.019 * (0.9 + 0.25 * rnd()),
          c: color,
          shade: 0.60 + 0.42 * smooth(0.0, 0.9, k) + 0.10 * rnd(),
          start: bloomFrom + (1 - k) * 0.10 + rnd() * 0.02,
          span: 0.15,
          seed: rnd(),
          arc: 0.01 + rnd() * 0.04,
          phrase: pick(),
        });
      }
    }

    // ---- the knot in the middle ----
    // The last petals curl over the axis and leave a throat you can see down into.
    // A small furled ball of cards caps it, so the heart of the flower is a tight
    // deep-magenta bud rather than a hole.
    {
      const centre = new THREE.Vector3(0, 0.130, 0);
      const radius = 0.072;
      const knot = 1400;
      for (let i = 0; i < knot; i++) {
        const t = Math.pow(rnd(), 0.5);
        const phi = i * GOLDEN + rnd() * 0.1;
        const theta = Math.acos(1 - 0.95 * t);
        const dir = norm([
          Math.sin(theta) * Math.cos(phi),
          Math.cos(theta) * 0.85 + 0.25,
          Math.sin(theta) * Math.sin(phi),
        ]);
        const point = [
          centre.x + dir[0] * radius * (0.85 + rnd() * 0.25),
          centre.y + dir[1] * radius * (0.85 + rnd() * 0.25),
          centre.z + dir[2] * radius * (0.85 + rnd() * 0.25),
        ];
        const across = norm(cross(dir, [0, 1, 0.0001]));
        const along = norm(cross(dir, across));
        const color = DEEP.clone()
          .lerp(MID, 0.55 + 0.4 * rnd())
          .lerp(PINK, 0.35 * rnd());

        b.add({
          p: point,
          q: basisQuat(across, along, dir),
          sp: budStart(point, rnd),
          sq: randomQuat(rnd),
          s: 0.014 * (0.9 + 0.3 * rnd()),
          c: color,
          shade: 0.85 + 0.35 * rnd(),
          start: bloomFrom + 0.17 + rnd() * 0.03,
          span: 0.14,
          seed: rnd(),
          arc: 0.01 + rnd() * 0.03,
          phrase: pick(),
        });
      }
    }

    // ---- petals ----
    RINGS.forEach((ring, ri) => {
      const out = ri / (RINGS.length - 1); // 0 outer, 1 inner
      const step = (Math.PI * 2) / ring.n;
      const base = ri * step * 0.5 + ri * GOLDEN * 0.2 + 0.31;

      for (let p = 0; p < ring.n; p++) {
        const azimuth = base + p * step + (rnd() - 0.5) * 0.10 * step;
        const twist = (rnd() - 0.5) * 0.34 + (ri % 2 ? 0.10 : -0.10);
        const own = { ...ring };
        own.len = ring.len * (0.84 + rnd() * 0.28);
        own.w = ring.w * (0.86 + rnd() * 0.26);
        own.tilt = ring.tilt * (0.94 + rnd() * 0.12);
        own.curl = ring.curl * (0.90 + rnd() * 0.22);
        own.r = ring.r * (0.94 + rnd() * 0.12);
        const spine = spineOf(own);

        const cardH = own.cardW / 4;
        const rows = Math.max(7, Math.round(own.len / (cardH * 0.56)));

        for (let iy = 0; iy < rows; iy++) {
          const s = Math.min(0.995, 0.012 + ((iy + 0.5 + (rnd() - 0.5) * 0.42) / rows) * 0.985);
          const half = widthAt(own, s);
          const cols = Math.max(3, Math.round((2 * half) / (own.cardW * 0.58)));

          for (let ix = 0; ix < cols; ix++) {
            const t = Math.max(-0.98, Math.min(0.98, ((ix + 0.5 + (rnd() - 0.5) * 0.44) / cols) * 2 - 1));

            const frame = frameAt(own, spine, s, t, twist);
            const point = spin(azimuth, frame.point);
            const qa = spin(azimuth, frame.across);
            const qb = spin(azimuth, frame.along);
            const qn = spin(azimuth, frame.n);

            // deep where the petal grips the flower, mid over its body, bleached
            // out at the rim, and a touch paler in the middle of every petal
            const color = DEEP.clone()
              .lerp(MID, Math.min(1, 0.55 + 0.85 * smooth(0.0, 0.55, s)))
              .lerp(PINK, 0.30 * ring.tone + 0.24 * rnd() + 0.18 * Math.abs(t))
              .lerp(PALE, 0.06 + 0.34 * smooth(0.52, 0.99, s) + 0.08 * Math.abs(t))
              .lerp(WHITE, 0.30 * ring.tone * smooth(0.55, 0.99, s) + 0.16 * smooth(0.86, 1.0, s) + (rnd() < 0.02 ? 0.45 : 0));
            color.multiplyScalar(1.0 + 0.22 * rnd() + 0.10 * ring.tone);

            let shade = 0.74 + 0.24 * smooth(0.04, 0.60, s) + 0.30 * smooth(0.60, 1.0, s);
            const edge = Math.abs(t);
            shade *= 1 - 0.20 * smooth(0.42, 0.88, edge) * (1 - smooth(0.93, 1.0, edge));
            shade += 0.34 * smooth(0.90, 1.0, edge) * smooth(0.30, 0.95, s);
            shade *= 1.14 - 0.30 * out;
            shade *= 0.93 + 0.14 * rnd();

            b.add({
              p: point,
              // the long axis of every card runs across the petal, not along it: a
              // card laid radially points straight at the camera on the near side of
              // the flower and collapses into a sliver, which punches a hole in the
              // bloom. Across, a card is broad-side to the viewer from every azimuth.
              q: basisQuat(qa, qb, qn),
              sp: budStart(point, rnd),
              sq: randomQuat(rnd),
              s: own.cardW * (0.9 + rnd() * 0.22),
              c: color,
              shade,
              start: bloomFrom + (1 - out) * 0.16 + rnd() * 0.025,
              span: 0.17,
              seed: rnd(),
              arc: 0.015 + rnd() * 0.05,
              phrase: pick(),
            });
          }
        }

        // ---- the feathered rim ----
        // The two outer rings end in a spray of loose threads that stick out past
        // the tip of the petal. This is what stops the bloom reading as a smooth
        // disc: the silhouette is a fringe, not a circle.
        if (ri <= 1) {
          const threads = ri === 0 ? 64 : 34;
          const tip = spineOf(own)[STEPS];
          for (let k = 0; k < threads; k++) {
            const t = (k / (threads - 1)) * 2 - 1;
            const at = sheetPoint(own, spine, 0.97, t * 0.96, twist);
            const dir = norm([tip[0] - at[0], tip[1] - at[1], 0]);
            const reach = 0.04 + rnd() * 0.11;
            const p3 = spin(azimuth, [
              at[0] + dir[0] * reach + (rnd() - 0.5) * 0.02,
              at[1] + dir[1] * reach + (rnd() - 0.5) * 0.03,
              at[2] + (rnd() - 0.5) * 0.02,
            ]);
            const along = norm(spin(azimuth, [dir[0], dir[1] * 0.55 + 0.06, (rnd() - 0.5) * 0.6]));
            const across = norm(cross(along, [0, 1, 0.0001]));
            const nrm = norm(cross(across, along));

            const color = PALE.clone().lerp(WHITE, 0.35 + 0.5 * rnd()).lerp(MID, 0.25 * rnd());

            b.add({
              p: p3,
              q: basisQuat(across, along, nrm),
              sp: budStart(p3, rnd),
              sq: randomQuat(rnd),
              s: 0.024 + rnd() * 0.038,
              c: color,
              shade: 0.9 + 0.5 * rnd(),
              start: bloomFrom + 0.15 + rnd() * 0.04,
              span: 0.16,
              seed: rnd(),
              arc: 0.01 + rnd() * 0.04,
              phrase: pick(),
            });
          }
        }
      }
    });

    // ---- the underside ----
    // A shallow bowl under the petals, dark maroon fading to green where it meets
    // the stem. It gives the sepals something to come out of and closes the bloom.
    {
      const R = 0.56;
      const cards = 4200;
      for (let i = 0; i < cards; i++) {
        const u = (i + 0.5) / cards;
        const rho = R * Math.sqrt(u);
        const phi = i * GOLDEN;
        const k = rho / R;

        const y = -0.055 - 0.085 * (1 - k * k);
        const ca = Math.cos(phi);
        const sa = Math.sin(phi);
        const rr = rho * (0.99 + 0.02 * rnd());

        const point = [rr * ca, y + (rnd() - 0.5) * 0.004, rr * sa];
        const normal = norm([ca * 0.55 * k, -1.0, sa * 0.55 * k]);
        const across = norm([-sa, 0, ca]);
        const along = norm(cross(normal, across));

        const color = new THREE.Color('#6b0a28')
          .lerp(new THREE.Color('#a81a48'), 0.35 + 0.5 * rnd())
          .lerp(new THREE.Color('#d0306a'), 0.45 * smooth(0.40, 1.0, k))
          .lerp(STEM_DARK, 0.45 * (1 - smooth(0.0, 0.30, k)));

        b.add({
          p: point,
          q: basisQuat(along, across, normal),
          sp: budStart(point, rnd),
          sq: randomQuat(rnd),
          s: 0.020 * (0.9 + 0.25 * rnd()),
          c: color,
          shade: 0.52 + 0.45 * smooth(0.0, 0.9, k) + 0.1 * rnd(),
          start: bloomFrom + 0.02 + (1 - k) * 0.08,
          span: 0.15,
          seed: rnd(),
          arc: 0.01 + rnd() * 0.03,
          phrase: pick(),
        });
      }
    }

    // ---- sepals ----
    // Six long thin leaves that leave the flower almost flat and curl down past
    // the stem. They are what makes the bloom look heavy.
    {
      const sepals = 6;
      for (let i = 0; i < sepals; i++) {
        const azimuth = (i / sepals) * Math.PI * 2 + 0.4 + (rnd() - 0.5) * 0.2;
        const len = 0.42 + rnd() * 0.14;
        const startY = -0.105 - rnd() * 0.025;
        const curve = (h) => {
          const a = (96 + 74 * Math.pow(h, 1.25) + (rnd() - 0.5) * 0.02) * RAD;
          // integrate outward: a thin arc that goes out, then down
          const steps = 16;
          let x = 0.155;
          let y = startY;
          for (let s = 1; s <= steps; s++) {
            const aa = (96 + 74 * Math.pow((s / steps) * h, 1.25)) * RAD;
            x += (Math.sin(aa) * len) / steps;
            y += (Math.cos(aa) * len) / steps;
          }
          const sway = 0.05 * h * h;
          return spin(azimuth, [x, y - sway * 0.2, sway]);
        };

        rope(b, curve, {
          rnd,
          count: 130,
          radius: 0.019,
          thick: 0.036,
          color: (r) => STEM_DARK.clone().lerp(STEM_LIGHT, 0.10 + r * 0.38).lerp(new THREE.Color('#2b6b45'), 0.28),
          shade: (h, n, r) => 0.55 + 0.5 * smooth(0, 1, h) * (0.6 + 0.5 * n[1]) + 0.1 * r,
          start: stemFrom + 0.02,
          span: 0.10,
          phrase: pick,
        });
      }
    }

    // ---- stem ----
    {
      const curve = (h) => [0.045 * h * h, STEM_BOTTOM + (STEM_TOP - STEM_BOTTOM) * h, 0.02 * h];
      rope(b, curve, {
        rnd,
        count: 1500,
        radius: 0.052,
        thick: 0.042,
        color: (r) => STEM_DARK.clone().lerp(STEM_LIGHT, 0.10 + r * 0.34),
        shade: (h, n, r) => 0.62 + 0.45 * (0.5 + 0.5 * n[0]) + 0.12 * r,
        start: stemFrom,
        span: stemTo - stemFrom,
        phrase: pick,
      });

      // bristles: the stem in the reference is rough, not a smooth tube
      for (let i = 0; i < 260; i++) {
        const h = Math.pow(rnd(), 0.75) * 0.82;
        const p = curve(h);
        const a = rnd() * Math.PI * 2;
        const dir = norm([Math.cos(a), 0.25 + rnd() * 0.5, Math.sin(a)]);
        const pos = [p[0] + dir[0] * 0.045, p[1] + dir[1] * 0.03, p[2] + dir[2] * 0.045];
        const across = norm(cross(dir, [0, 1, 0.0001]));
        b.add({
          p: pos,
          q: basisQuat(dir, across, norm(cross(across, dir))),
          sp: pos,
          sq: randomQuat(rnd),
          s: 0.018 + rnd() * 0.02,
          c: STEM_DARK.clone().lerp(STEM_LIGHT, 0.3 + rnd() * 0.6),
          shade: 0.7 + 0.5 * rnd(),
          start: stemFrom + h * (stemTo - stemFrom) * 0.85,
          span: 0.05,
          seed: rnd(),
          arc: 0,
          m: 1,
          phrase: pick(),
        });
      }
    }

    // ---- leaves ----
    // Two of them, low on the stem, one each side: broad, pointed, folded along a
    // strong midrib, with the lateral veins bright enough to read.
    {
      const LEAVES = [
        { h: 0.62, azimuth: 0.20, tilt: 74, curl: 20, len: 0.95, w: 0.275 },
        { h: 0.50, azimuth: 2.35, tilt: 78, curl: 16, len: 0.90, w: 0.265 },
      ];

      LEAVES.forEach((leaf, li) => {
        const foot = [0.045 * leaf.h * leaf.h, STEM_BOTTOM + (STEM_TOP - STEM_BOTTOM) * leaf.h, 0.02 * leaf.h];

        // the blade's midrib, in the leaf's own frame
        const steps = 20;
        const spine = [[0, 0]];
        let x = 0;
        let y = 0;
        for (let i = 1; i <= steps; i++) {
          const s = i / steps;
          const a = (leaf.tilt + leaf.curl * Math.pow(s, 1.3)) * RAD;
          x += (Math.sin(a) * leaf.len) / steps;
          y += (Math.cos(a) * leaf.len) / steps;
          spine.push([x, y]);
        }

        const halfWidth = (s) => {
          const blade = Math.sin(Math.PI * Math.pow(s, 0.62));
          const teeth = 1 + 0.055 * Math.sin(s * Math.PI * 22) * smooth(0.12, 0.5, s);
          return leaf.w * Math.pow(blade, 0.8) * teeth;
        };

        const pointAt = (s, t) => {
          const i = Math.min(steps - 1, Math.floor(s * steps));
          const f = s * steps - i;
          const sx = spine[i][0] + (spine[i + 1][0] - spine[i][0]) * f;
          const sy = spine[i][1] + (spine[i + 1][1] - spine[i][1]) * f;
          const w = halfWidth(s);
          // folded along the midrib, and the fold opens out toward the tip
          const fold = -0.22 * t * t * w * (1 - 0.35 * s);
          const a = (leaf.tilt + leaf.curl * Math.pow(s, 1.3)) * RAD;
          const nx = Math.cos(a);
          const ny = -Math.sin(a);
          const local = [sx + nx * fold, sy + ny * fold, t * w];
          const spun = spin(leaf.azimuth, local);
          return [spun[0] + foot[0], spun[1] + foot[1], spun[2] + foot[2]];
        };

        const rows = 96;
        for (let iy = 0; iy < rows; iy++) {
          const s = Math.min(0.99, 0.02 + ((iy + 0.5 + (rnd() - 0.5) * 0.5) / rows) * 0.96);
          const w = halfWidth(s);
          const cols = Math.max(4, Math.round((2 * w) / 0.019));

          for (let ix = 0; ix < cols; ix++) {
            const t = Math.max(-0.97, Math.min(0.97, ((ix + 0.5 + (rnd() - 0.5) * 0.5) / cols) * 2 - 1));
            const p3 = pointAt(s, t);
            // Build the frame from directions, not from differences of nearby points:
            // at the tip and at the two edges the sheet pinches to nothing and a
            // difference quotient there is a zero vector, which loses the card.
            // The basis has to be right-handed (z = x cross y) or the quaternion is
            // not a rotation at all and the card comes out mirrored and culled.
            const a = (leaf.tilt + leaf.curl * Math.pow(s, 1.3)) * RAD;
            let across = norm(spin(leaf.azimuth, [0, 0, 1]));
            const along = norm(spin(leaf.azimuth, [Math.sin(a), Math.cos(a), 0]));
            let nrm = norm(cross(across, along));
            // face the sky: a half turn about the midrib, which keeps the basis proper
            if (nrm[1] < 0) {
              across = [-across[0], -across[1], -across[2]];
              nrm = [-nrm[0], -nrm[1], -nrm[2]];
            }

            // veins: the midrib, then laterals that leave it at an angle
            let vein = 0;
            if (Math.abs(t) < 0.075) vein += 0.75 * (1 - Math.abs(t) / 0.075);
            for (let v = 0; v < 5; v++) {
              const at = 0.20 + v * 0.16;
              const d = Math.abs(s - (at + 0.10 * Math.abs(t)));
              vein += 0.55 * (1 - smooth(0.0, 0.022, d)) * smooth(0.0, 0.12, Math.abs(t));
            }

            const color = STEM_DARK.clone()
              .lerp(STEM_LIGHT, 0.42 + 0.45 * rnd() + 0.2 * Math.abs(t))
              .lerp(VEIN, Math.min(0.85, vein));
            color.multiplyScalar(1.0 + 0.2 * rnd());

            b.add({
              p: p3,
              q: basisQuat(across, along, nrm),
              sp: foot,
              sq: basisQuat(along, across, nrm),
              s: 0.026 * (0.9 + rnd() * 0.22),
              c: color,
              shade: 0.85 + 0.35 * smooth(0.05, 0.75, s) + 0.5 * vein + 0.1 * rnd(),
              start: stemFrom + 0.04 + li * 0.035,
              span: 0.10,
              seed: rnd(),
              arc: 0,
              m: 1,
              phrase: pick(),
            });
          }
        }
      });
    }

    // The shader darkens anything low in the cup, and a rose is a low flower. Lift
    // the whole plant so the bloom sits where the light is, and the stem still
    // leaves the frame at the bottom.
    const LIFT = 0.15;
    for (const card of b.items) {
      card.p[1] += LIFT;
      card.sp[1] += LIFT;
    }

    return b.pack();
  },
};
