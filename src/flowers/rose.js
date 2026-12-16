import * as THREE from 'three';
import { CardBuilder, quatFromBasis, randomQuat, mulberry32 } from '../cards.js';

/**
 * Rose.
 *
 * The flower is not a model. Six whorls of petals are generated from one curved-sheet
 * function, and the cards are scattered over that surface: every card lies flat on the
 * petal it belongs to, so a few thousand rectangles read as one soft, curved shape.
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

/**
 * A rose does not grow in rings, it grows in a spiral: each new petal comes out
 * at the golden angle from the last, a little further out and a little further
 * over. That is what makes the layers readable instead of a stack of identical
 * circles, so the whole flower is one loop over PETALS.
 */
const PETALS = 104;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function petalAt(u) {
  return {
    r: 0.012 + 0.26 * Math.pow(u, 1.15),
    len: 0.18 + 0.36 * u,
    w: 0.09 + 0.30 * u,
    tilt: 0.04 + 0.42 * Math.pow(u, 1.4),
    arc: 0.18 + 0.55 * Math.pow(u, 1.2),
    baseY: 0.17 - 0.20 * u,
    cup: 0.02 + 0.05 * u,
    cardW: 0.040 + 0.020 * u,
  };
}

const STEM_TOP = 0.04;
const STEM_BOTTOM = -1.05;
const BUD_CENTER = new THREE.Vector3(0, 0.10, 0);
const BUD_RADIUS = 0.26;

const DEEP = new THREE.Color('#f0325f');
const MID = new THREE.Color('#ff6f9c');
const PALE = new THREE.Color('#ffb9d0');
const WHITE = new THREE.Color('#ffeef5');
const STEM_DARK = new THREE.Color('#1d6b3c');
const STEM_LIGHT = new THREE.Color('#7fe0a3');

/**
 * A petal as a curved sheet: s runs base to tip, t runs across the width.
 * The spine is a circular arc, so the petal curls over instead of standing up.
 */
function petalPoint(ring, s, t) {
  const w = ring.w * (0.28 + 0.72 * Math.sin(Math.PI * Math.pow(s, 0.9)));
  const a = ring.arc * s;
  const radius = ring.len / Math.max(ring.arc, 1e-4);
  const y = radius * Math.sin(a);
  const z = radius * (1 - Math.cos(a));
  const cup = -ring.cup * t * t * (0.35 + 0.65 * s);
  return [t * w, y, z + cup];
}

/** Leans the petal away from vertical, pushes it out to its whorl radius, spins it. */
function place(ring, azimuth, local) {
  const ct = Math.cos(ring.tilt);
  const st = Math.sin(ring.tilt);
  const ca = Math.cos(azimuth);
  const sa = Math.sin(azimuth);
  const x = local[0];
  const y = local[1] * ct - local[2] * st;
  const z = local[1] * st + local[2] * ct + ring.r;
  return [x * ca + z * sa, y + ring.baseY, -x * sa + z * ca];
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** Orientation of the sheet at (s, t), with the card's face pointing outward. */
function basisAt(placeFn, s, t, point) {
  let along = norm(sub(placeFn(Math.min(1, s + 0.02), t), point));
  let across = norm(sub(placeFn(s, Math.min(1, t + 0.02)), point));

  if (Math.hypot(across[0], across[1], across[2]) < 1e-5) across = norm(cross(along, [0, 1, 0]));
  if (Math.hypot(along[0], along[1], along[2]) < 1e-5) along = norm(cross([0, 1, 0], across));

  let n = norm(cross(across, along));
  if (n[0] * point[0] + n[2] * point[2] < 0) {
    n = [-n[0], -n[1], -n[2]];
    across = [-across[0], -across[1], -across[2]];
  }
  return { across, along, n };
}

/** Where a card waits during the bud stage: a fluffy ball on top of the stem. */
function budStart(point, rnd) {
  const d = norm([point[0] - BUD_CENTER.x, point[1] - BUD_CENTER.y, point[2] - BUD_CENTER.z]);
  const j = norm([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
  const u = norm([d[0] * 0.65 + j[0] * 0.35, d[1] * 0.65 + j[1] * 0.35, d[2] * 0.65 + j[2] * 0.35]);
  const radius = BUD_RADIUS * (0.45 + 0.6 * rnd());
  return [
    BUD_CENTER.x + u[0] * radius,
    BUD_CENTER.y + u[1] * radius * 1.15,
    BUD_CENTER.z + u[2] * radius,
  ];
}

/** h: 0 at the soil, 1 where the flower sits. */
function stemPoint(h) {
  return [0.055 * h * h, STEM_BOTTOM + (STEM_TOP - STEM_BOTTOM) * h, 0.03 * h];
}

/** Rotates a local direction into a petal's place in its whorl. */
function spinFor(ring, azimuth) {
  const ct = Math.cos(ring.tilt);
  const st = Math.sin(ring.tilt);
  const ca = Math.cos(azimuth);
  const sa = Math.sin(azimuth);
  return (v) => {
    const y = v[1] * ct - v[2] * st;
    const z = v[1] * st + v[2] * ct;
    return new THREE.Vector3(v[0] * ca + z * sa, y, -v[0] * sa + z * ca);
  };
}

export default {
  id: 'rose',
  name: 'Rose',
  subtitle: 'one sentence, every language',
  quote: 'Every language says it differently, and every one of them means the same thing.',
  duration: 24,

  stages: [
    { id: 'bud', label: 'bud', from: 0.0, to: 0.16 },
    { id: 'stem', label: 'stem', from: 0.16, to: 0.38 },
    { id: 'bloom', label: 'bloom', from: 0.38, to: 0.78 },
    { id: 'quote', label: 'quote', from: 0.78, to: 1.0 },
  ],

  phrases: PHRASES.map(([lang, text]) => ({ lang, text })),

  build() {
    const rnd = mulberry32(0x5eed19);
    const b = new CardBuilder();
    const languages = PHRASES.length;
    const pick = () => Math.floor(rnd() * languages);

    const bloomFrom = 0.38;
    const stemFrom = 0.16;
    const stemTo = 0.38;

    // ---- petals ----
    for (let i = 0; i < PETALS; i++) {
      const u = i / (PETALS - 1);
      const ring = petalAt(u);
      const azimuth = i * GOLDEN + 0.4 + (rnd() - 0.5) * 0.06;

      const cols = Math.max(3, Math.round(ring.w / 0.018));
      const rows = Math.max(6, Math.round(ring.len / 0.022));
      const placeFn = (s, t) => place(ring, 0, petalPoint(ring, s, t));
      const spin = spinFor(ring, azimuth);

      for (let iy = 0; iy < rows; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          const s = Math.min(1, 0.05 + ((iy + 0.5 + (rnd() - 0.5) * 0.7) / rows) * 0.95);
          const t = Math.max(-1, Math.min(1, ((ix + 0.5 + (rnd() - 0.5) * 0.7) / cols) * 2 - 1)) * 0.94;

          const local = petalPoint(ring, s, t);
          const point = place(ring, azimuth, local);
          const basis = basisAt(placeFn, s, t, local);

          const q = quatFromBasis(spin(basis.across), spin(basis.along), spin(basis.n));

          // inner petals sit in the light, outer ones fall into their own shade
          const color = DEEP.clone().lerp(MID, u * 0.9).lerp(PALE, rnd() * 0.28);
          color.multiplyScalar(1.34 - 0.7 * u);
          if (rnd() < 0.012) color.copy(WHITE).multiplyScalar(1.6);

          b.add({
            p: point,
            q,
            sp: budStart(point, rnd),
            sq: randomQuat(rnd),
            s: ring.cardW * (0.84 + rnd() * 0.34),
            c: color,
            start: bloomFrom + (1 - u) * 0.18 + rnd() * 0.03,
            span: 0.2,
            seed: rnd(),
            arc: 0.03 + rnd() * 0.08,
            phrase: pick(),
          });
        }
      }
    }

    // ---- stem ----
    const base = stemPoint(0);
    const stemCards = 900;
    for (let i = 0; i < stemCards; i++) {
      const h = Math.pow(rnd(), 0.8);
      const angle = rnd() * Math.PI * 2;
      const radius = 0.055 * (1.2 - 0.55 * h);
      const spine = stemPoint(h);
      const point = [spine[0] + Math.cos(angle) * radius, spine[1], spine[2] + Math.sin(angle) * radius];

      const q = quatFromBasis(
        new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle)),
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)),
      );

      b.add({
        p: point,
        q,
        sp: [base[0] + (rnd() - 0.5) * 0.04, base[1], base[2] + (rnd() - 0.5) * 0.04],
        sq: q,
        s: 0.046 * (0.82 + rnd() * 0.4),
        c: STEM_DARK.clone().lerp(STEM_LIGHT, 0.15 + rnd() * 0.7),
        start: stemFrom + h * (stemTo - stemFrom) * 0.88,
        span: 0.07,
        seed: rnd(),
        arc: 0,
        mode: 1,
        phrase: pick(),
      });
    }

    // ---- leaves ----
    const LEAVES = [
      { h: 0.30, azimuth: 0.5, tilt: 1.30, len: 0.30, w: 0.10 },
      { h: 0.50, azimuth: 2.7, tilt: 1.38, len: 0.26, w: 0.09 },
      { h: 0.70, azimuth: 4.6, tilt: 1.22, len: 0.22, w: 0.08 },
    ];

    LEAVES.forEach((leaf, li) => {
      const spine = stemPoint(leaf.h);
      const ring = { r: 0, tilt: leaf.tilt, w: leaf.w, len: leaf.len, cup: 0.02, arc: 0.30, baseY: 0 };
      const placeFn = (s, t) => place(ring, 0, petalPoint(ring, s, t));
      const cols = 7;
      const rows = 20;
      const spin = spinFor(ring, leaf.azimuth);

      for (let iy = 0; iy < rows; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          const s = Math.min(1, 0.06 + ((iy + 0.5 + (rnd() - 0.5) * 0.7) / rows) * 0.94);
          const t = ((ix + 0.5 + (rnd() - 0.5) * 0.85) / cols) * 2 - 1;

          const local = petalPoint(ring, s, t);
          const basis = basisAt(placeFn, s, t, local);
          const p = place(ring, leaf.azimuth, local);

          b.add({
            p: [p[0] + spine[0], p[1] + spine[1], p[2] + spine[2]],
            q: quatFromBasis(spin(basis.across), spin(basis.along), spin(basis.n)),
            sp: spine,
            sq: quatFromBasis(spin(basis.across), spin(basis.along), spin(basis.n)),
            s: 0.05 * (0.85 + rnd() * 0.3),
            c: STEM_DARK.clone().lerp(STEM_LIGHT, 0.2 + rnd() * 0.65),
            start: stemFrom + 0.05 + li * 0.03,
            span: 0.09,
            seed: rnd(),
            arc: 0,
            mode: 1,
            phrase: pick(),
          });
        }
      }
    });

    return b.pack();
  },
};
