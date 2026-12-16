import * as THREE from 'three';
import { CardBuilder, quatFromBasis, randomQuat, mulberry32 } from '../cards.js';

/**
 * Spider lily (higanbana, Lycoris radiata).
 *
 * The rose is built from broad sheets sampled on a surface. This one is built from
 * rope: every card is laid along a curve, and each curve is a closed loop. That is what
 * a higanbana actually looks like up close, six narrow tepals that curl right back on
 * themselves into rings, wrapped in a tangle, with the stamens thrown out far past the
 * petals. There are no leaves on it when it flowers, only a bare green scape.
 *
 * Four things make it read as itself:
 *
 *   - the loops. A tepal leaves the centre, swings out to twice its loop radius and
 *     comes back to the centre. Twelve of them, each in its own plane, so the bloom is
 *     a knot rather than a rosette.
 *   - the stamens. Longer than the flower, leaving the bloom almost vertical and only
 *     bending out near the top, so the silhouette is a fountain, not a star.
 *   - the dark. Behind the loops sits a dark red dome, so the gaps between threads read
 *     as shadow inside a solid mass instead of the night sky showing through it.
 *   - the clump. One tall flower opens first, then five shorter ones lean out around
 *     its feet from the same crown of stems.
 *
 * A rope is not a surface, so a card is not oriented to a surface normal: each thread of
 * a rope is a run of cards rolled to a different angle about the thread's own tangent.
 * Seen from any side, some of them face you, and the rope stays solid all the way round.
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
];;

const RAD = Math.PI / 180;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const TAU = Math.PI * 2;

const DEEP = new THREE.Color('#5c0604');
const BLOOD = new THREE.Color('#b00e07');
const MID = new THREE.Color('#ea160a');
const HOT = new THREE.Color('#ff4a2b');
const EMBER = new THREE.Color('#ff9a70');
const GOLD = new THREE.Color('#ffd27c');
const STEM_DARK = new THREE.Color('#0a2410');
const STEM_LIT = new THREE.Color('#2a5a22');

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/**
 * A loop of rope: one tepal, seen as what it is when it curls all the way back.
 *
 * The curve starts at the flower's centre, swings out along `u` and returns, so its far
 * point sits at twice the loop radius. `roll` turns the whole plane about `u`, which is
 * what stops twelve loops from making a flat flower, and `wobble` pushes the ring out of
 * its own plane here and there so no two are quite the same circle.
 */
function addLoop(b, rnd, pick, cfg) {
  const { center, azimuth, radius, elevation, roll, width, strands, cardW, bright, startFrom, span, wait, spiral } = cfg;

  const el = elevation * RAD;
  const u = [Math.cos(el) * Math.cos(azimuth), Math.sin(el), Math.cos(el) * Math.sin(azimuth)];
  // the most upright direction perpendicular to u, then rolled about u
  const up = [0, 1, 0];
  const dot = up[0] * u[0] + up[1] * u[1] + up[2] * u[2];
  const w0 = norm([up[0] - u[0] * dot, up[1] - u[1] * dot, up[2] - u[2] * dot]);
  const planeN = norm(cross(u, w0));
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const w = [w0[0] * cr + planeN[0] * sr, w0[1] * cr + planeN[1] * sr, w0[2] * cr + planeN[2] * sr];
  const n = norm(cross(u, w));

  const wobblePhase = rnd() * TAU;
  const wobbleAmp = radius * (0.02 + rnd() * 0.06);
  const ringLen = TAU * radius * 0.94;
  const rows = Math.max(12, Math.round(ringLen / (cardW * 0.36)));
  const taper = (s) => smooth(0, 0.07, s) * (1 - smooth(0.9, 1, s));

  for (let k = 0; k < strands; k++) {
    const phase = rnd() * 0.9;
    const rollAngle = (k / strands) * Math.PI + rnd() * 0.9;

    for (let i = 0; i < rows; i++) {
      const s = clamp((i + 0.5 + phase) / rows, 0.004, 0.996);
      const phi = s * TAU * 0.94;
      const rr = radius * (1 + (spiral || 0) * s);
      const taperHere = taper(s);

      // the ring's own point, pushed off its plane by the wobble
      const ring = [u[0] * (1 - Math.cos(phi)) + w[0] * Math.sin(phi), u[1] * (1 - Math.cos(phi)) + w[1] * Math.sin(phi), u[2] * (1 - Math.cos(phi)) + w[2] * Math.sin(phi)];
      const wob = Math.sin(phi * 2.4 + wobblePhase) * wobbleAmp;
      const base = [center[0] + ring[0] * rr + n[0] * wob, center[1] + ring[1] * rr + n[1] * wob, center[2] + ring[2] * rr + n[2] * wob];

      // tangent of the ring at this point
      const tangent = norm([
        u[0] * Math.sin(phi) + w[0] * Math.cos(phi),
        u[1] * Math.sin(phi) + w[1] * Math.cos(phi),
        u[2] * Math.sin(phi) + w[2] * Math.cos(phi),
      ]);

      // the strand sits somewhere across the rope's thickness, and is rolled about the
      // thread so the bundle has faces pointing every way
      const a1 = Math.cos(rollAngle);
      const a2 = Math.sin(rollAngle);
      const sideA = [n[0] * a1 + 0, n[1] * a1, n[2] * a1];
      const perp = norm(cross(tangent, n));
      const offA = (rnd() - 0.5) * width * 0.34 * taperHere;
      const offB = (rnd() - 0.5) * width * 0.34 * taperHere;
      const p = [
        base[0] + n[0] * offA + perp[0] * offB,
        base[1] + n[1] * offA + perp[1] * offB,
        base[2] + n[2] * offA + perp[2] * offB,
      ];

      const yAxis = norm([n[0] * a1 + perp[0] * a2, n[1] * a1 + perp[1] * a2, n[2] * a1 + perp[2] * a2]);
      const zAxis = norm(cross(tangent, yAxis));

      // colour: dark where the loop grips the centre, hot along its back, pale at the far
      // bend, and a rare flare of ember where the light catches a thread square on
      const color = DEEP.clone()
        .lerp(BLOOD, Math.min(1, 0.4 + 1.2 * smooth(0.0, 0.35, s)))
        .lerp(MID, 0.6 * smooth(0.15, 0.75, s))
        .lerp(HOT, 0.4 * smooth(0.35, 0.85, s) + 0.2 * rnd())
        .lerp(EMBER, rnd() < 0.07 ? 0.55 : 0.0);

      let shade = 0.58 + 0.62 * smooth(0.05, 0.5, s) + 0.34 * smooth(0.55, 0.92, s);
      shade *= bright * (0.86 + 0.3 * rnd());
      shade += 0.10 * smooth(0.4, 0.9, s) * (rnd() < 0.5 ? 1 : 0);

      b.add({
        p,
        q: quatFromBasis(V(tangent), V(yAxis), V(zAxis)),
        sp: wait(p, rnd),
        sq: randomQuat(rnd),
        s: cardW * (0.9 + 0.2 * rnd()),
        c: color,
        shade,
        start: startFrom + s * 0.05 + rnd() * 0.025,
        span,
        seed: rnd(),
        arc: 0.012 + rnd() * 0.04,
        phrase: pick(),
      });
    }
  }
}

/**
 * One stamen: a single thread, much thinner than a tepal, that leaves the centre almost
 * vertical and only bends out near the top, ending in a small bright anther. This is the
 * part you recognise from across the room, so it is the longest thing in the flower.
 */
function addStamen(b, rnd, pick, cfg) {
  const { center, azimuth, len, spread, tilt, roll, cardW, bright, startFrom, span, wait } = cfg;

  const rows = Math.max(10, Math.round(len / (cardW * 0.26)));
  const el = roll;
  const u = [Math.cos(el) * Math.cos(azimuth), Math.sin(el), Math.cos(el) * Math.sin(azimuth)];
  const up = [0, 1, 0];
  const dot = up[0] * u[0] + up[1] * u[1] + up[2] * u[2];
  const w0 = norm([up[0] - u[0] * dot, up[1] - u[1] * dot, up[2] - u[2] * dot]);
  const n = norm(cross(u, w0));

  let px = 0;
  let py = 0;
  let pz = 0;
  const phase = rnd() * 0.8;

  for (let i = 0; i < rows; i++) {
    const s = clamp((i + 0.5 + phase) / rows, 0.006, 0.994);
    // the filament's angle from straight up grows with s: vertical at the foot, fanned
    // out at the tip. Recompute the whole path each step so it curves instead of kinking
    const a = (tilt + spread * Math.pow(s, 1.9)) * RAD;
    const step = len / rows;
    px += Math.sin(a) * Math.cos(azimuth) * step;
    py += Math.cos(a) * step;
    pz += Math.sin(a) * Math.sin(azimuth) * step;

    const tangent = norm([Math.sin(a) * Math.cos(azimuth), Math.cos(a), Math.sin(a) * Math.sin(azimuth)]);
    const rollAngle = rnd() * Math.PI;
    const perp = norm(cross(tangent, u));
    const yAxis = norm([n[0] * Math.cos(rollAngle) + perp[0] * Math.sin(rollAngle), n[1] * Math.cos(rollAngle) + perp[1] * Math.sin(rollAngle), n[2] * Math.cos(rollAngle) + perp[2] * Math.sin(rollAngle)]);
    const zAxis = norm(cross(tangent, yAxis));

    const p = [center[0] + px, center[1] + py, center[2] + pz];
    const color = MID.clone().lerp(HOT, 0.35 + 0.55 * smooth(0.05, 0.9, s)).lerp(EMBER, 0.25 * rnd());
    const shade = (0.75 + 0.75 * smooth(0.0, 0.9, s)) * bright * (0.88 + 0.24 * rnd());

    b.add({
      p,
      q: quatFromBasis(V(tangent), V(yAxis), V(zAxis)),
      sp: wait(p, rnd),
      sq: randomQuat(rnd),
      s: cardW * (0.9 + 0.2 * rnd()),
      c: color,
      shade,
      start: startFrom + s * 0.1 + rnd() * 0.02,
      span,
      seed: rnd(),
      arc: 0.008 + rnd() * 0.03,
      phrase: pick(),
    });
  }

  // the anther: a few bright grains at the tip
  const tip = [center[0] + px, center[1] + py, center[2] + pz];
  for (let g = 0; g < 4; g++) {
    const jitter = [(rnd() - 0.5) * 0.014, (rnd() - 0.5) * 0.014, (rnd() - 0.5) * 0.014];
    b.add({
      p: [tip[0] + jitter[0], tip[1] + jitter[1], tip[2] + jitter[2]],
      q: randomQuat(rnd),
      sp: wait(tip, rnd),
      sq: randomQuat(rnd),
      s: 0.007 + rnd() * 0.004,
      c: GOLD.clone().lerp(EMBER, rnd() * 0.4),
      shade: 1.5 + rnd() * 0.6,
      start: startFrom + 0.13 + rnd() * 0.03,
      span: 0.1,
      seed: rnd(),
      arc: 0.004,
      phrase: pick(),
    });
  }
}

/** A dark red ball behind the loops, so the gaps between threads read as shadow. */
function addDome(b, rnd, pick, cfg) {
  const { center, radius, count, bright, startFrom, span, wait } = cfg;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const yy = 1 - 2 * u;
    const r = Math.sqrt(Math.max(0, 1 - yy * yy));
    const phi = i * GOLDEN + rnd() * 0.08;
    const dir = [r * Math.cos(phi), yy * 0.9, r * Math.sin(phi)];
    const rad = radius * (0.84 + 0.28 * rnd());
    const p = [center[0] + dir[0] * rad, center[1] + dir[1] * rad, center[2] + dir[2] * rad];

    const across = norm(cross([0, 1, 0], dir));
    const along = norm(cross(dir, across));

    b.add({
      p,
      q: quatFromBasis(V(across), V(along), V(norm(dir))),
      sp: wait(p, rnd),
      sq: randomQuat(rnd),
      s: 0.040 * (0.85 + 0.3 * rnd()),
      c: DEEP.clone().lerp(BLOOD, 0.2 + 0.5 * rnd()),
      shade: (0.42 + 0.44 * smooth(-0.9, 0.9, dir[1]) + 0.16 * rnd()) * bright,
      start: startFrom + rnd() * 0.05,
      span,
      seed: rnd(),
      arc: 0.01,
      phrase: pick(),
    });
  }
}

/** The scape: bare, thin, slightly bowed, and there is never a leaf on it. */
function addStem(b, rnd, pick, cfg) {
  const { base, control, top, radius, count, startFrom, startTo } = cfg;
  const bez = (u) => {
    const m = 1 - u;
    return [
      m * m * base[0] + 2 * m * u * control[0] + u * u * top[0],
      m * m * base[1] + 2 * m * u * control[1] + u * u * top[1],
      m * m * base[2] + 2 * m * u * control[2] + u * u * top[2],
    ];
  };
  const bezTan = (u) => {
    const m = 1 - u;
    return norm([
      2 * m * (control[0] - base[0]) + 2 * u * (top[0] - control[0]),
      2 * m * (control[1] - base[1]) + 2 * u * (top[1] - control[1]),
      2 * m * (control[2] - base[2]) + 2 * u * (top[2] - control[2]),
    ]);
  };

  for (let i = 0; i < count; i++) {
    const u = Math.pow(rnd(), 0.85);
    const point = bez(u);
    const tangent = bezTan(u);
    const helper = Math.abs(tangent[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const ax = norm(cross(helper, tangent));
    const az = norm(cross(tangent, ax));

    const angle = rnd() * TAU;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const xa = [ax[0] * ca + az[0] * sa, ax[1] * ca + az[1] * sa, ax[2] * ca + az[2] * sa];
    const za = [-ax[0] * sa + az[0] * ca, -ax[1] * sa + az[1] * ca, -ax[2] * sa + az[2] * ca];

    const r = radius * (1.3 - 0.55 * u) * (0.85 + 0.3 * rnd());
    const p = [point[0] + xa[0] * r, point[1] + xa[1] * r, point[2] + xa[2] * r];

    b.add({
      p,
      q: quatFromBasis(V(xa), V(tangent), V(za)),
      sp: [base[0] + (rnd() - 0.5) * 0.02, base[1], base[2] + (rnd() - 0.5) * 0.02],
      sq: quatFromBasis(V(xa), V(tangent), V(za)),
      s: 0.026 * (0.85 + 0.3 * rnd()),
      c: STEM_DARK.clone().lerp(STEM_LIT, 0.06 + 0.34 * rnd() * (0.3 + 0.7 * u)),
      shade: 0.46 + 0.34 * rnd(),
      start: startFrom + u * (startTo - startFrom) * 0.92,
      span: 0.06,
      seed: rnd(),
      arc: 0,
      mode: 1,
      phrase: pick(),
    });
  }
}

/**
 * The clump. The tall one in the middle opens first and carries the longest stamens; the
 * five around its feet are smaller, dimmer and later, so there is one bright thing to
 * look at and the rest stays quiet around it.
 */
const CROWN = [0, -0.95, 0];

const FLOWERS = [
  { azimuth: 0.0, topR: 0.0, topY: 0.44, scale: 1.0, bright: 1.0, open: 0.345, stamens: 16, bow: 0.02 },
];
for (let i = 0; i < 5; i++) {
  FLOWERS.push({
    azimuth: 0.85 + i * (TAU / 5) + (i % 2 ? 0.22 : -0.18),
    topR: 0.50 + (i % 3) * 0.055,
    topY: -0.02 + ((i * 3) % 5) * 0.030,
    scale: 0.58 + (i % 3) * 0.055,
    bright: 0.84 + (i % 2) * 0.10,
    open: 0.45 + i * 0.021,
    stamens: 9 + (i % 3),
    bow: 0.055,
  });
}

const STEM_FROM = 0.12;
const STEM_TO = 0.345;

export default {
  id: 'spiderlily',
  name: 'Spider Lily',
  subtitle: 'the flower and its leaves never meet',
  quote: 'Higanbana opens at the autumn equinox, when its leaves are already gone. The flower and the leaf pass each other without ever meeting.',
  duration: 23,

  stages: [
    { id: 'bud', label: 'bud', from: 0.0, to: 0.12 },
    { id: 'stem', label: 'stem', from: 0.12, to: 0.345 },
    { id: 'bloom', label: 'bloom', from: 0.345, to: 0.82 },
    { id: 'quote', label: 'quote', from: 0.82, to: 1.0 },
  ],

  phrases: PHRASES.map(([lang, text]) => ({ lang, text })),

  // rope wants more rim and a lower key floor than a sheet: seen edge-on, the rim is the
  // only thing that keeps a thread from going flat
  field: {
    light: new THREE.Vector3(0.42, 0.78, 0.46).normalize(),
    rim: 0.34,
    keyLow: 0.28,
  },

  build() {
    const rnd = mulberry32(0x1c0b7a);
    const b = new CardBuilder();
    const languages = PHRASES.length;
    const pick = () => Math.floor(rnd() * languages);

    FLOWERS.forEach((f, fi) => {
      const scale = f.scale;
      const azimuth = f.azimuth;
      const ca = Math.cos(azimuth);
      const sa = Math.sin(azimuth);

      const top = [f.topR * ca, f.topY, f.topR * sa];
      const base = [CROWN[0] + ca * 0.045 * scale, CROWN[1], CROWN[2] + sa * 0.045 * scale];
      const control = [
        (base[0] + top[0]) * 0.5 + ca * f.bow,
        (base[1] + top[1]) * 0.5 + 0.02,
        (base[2] + top[2]) * 0.5 + sa * f.bow,
      ];

      // where every card of this flower waits before it opens: a tight bud on the end of
      // the stem for the tall one, a knot at the crown for the small ones
      const waitAt = fi === 0 ? [top[0], top[1] + 0.05, top[2]] : [base[0], base[1] + 0.07, base[2]];
      const waitRadius = (fi === 0 ? 0.055 : 0.05) * scale;
      const wait = (p, r) => {
        const dir = norm([p[0] - waitAt[0], p[1] - waitAt[1], p[2] - waitAt[2]]);
        const jit = norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]);
        const u2 = norm([dir[0] * 0.6 + jit[0] * 0.4, dir[1] * 0.6 + jit[1] * 0.4, dir[2] * 0.6 + jit[2] * 0.4]);
        const rad = waitRadius * (0.35 + 0.8 * r());
        return [waitAt[0] + u2[0] * rad, waitAt[1] + u2[1] * rad * 1.2, waitAt[2] + u2[2] * rad];
      };

      const bloomR = 0.245 * scale;

      addStem(b, rnd, pick, {
        base,
        control,
        top,
        radius: 0.012 * scale,
        count: Math.round(620 * scale),
        startFrom: STEM_FROM + fi * 0.005,
        startTo: STEM_TO,
      });

      addDome(b, rnd, pick, {
        center: top,
        radius: bloomR * 0.50,
        count: Math.round(820 * scale),
        bright: f.bright,
        startFrom: f.open + 0.005,
        span: 0.15,
        wait,
      });

      // ---- the loops ----
      // twelve tepals. Six leave the centre at a shallow angle and make the wide skirt of
      // the bloom, six stand up and make the top of the ball; each plane is rolled about
      // its own outward axis, so the rings cross instead of nesting.
      const loops = 15;
      for (let i = 0; i < loops; i++) {
        const outer = i < 8;
        const n0 = outer ? 8 : 7;
        const az = azimuth + (i % n0) * (TAU / n0) + (outer ? 0 : TAU / (n0 * 2)) + (rnd() - 0.5) * 0.24;
        // the ring's foot sits a little off the axis, so nine rings do not all pass
        // through one point and knot into a single ball of string
        const footR = bloomR * (0.04 + rnd() * 0.16);
        const footAz = rnd() * TAU;
        addLoop(b, rnd, pick, {
          center: [
            top[0] + Math.cos(footAz) * footR,
            top[1] + (outer ? 0 : 0.035 * scale) + (rnd() - 0.5) * bloomR * 0.14,
            top[2] + Math.sin(footAz) * footR,
          ],
          azimuth: az,
          radius: bloomR * (outer ? 0.42 + rnd() * 0.16 : 0.30 + rnd() * 0.16),
          elevation: outer ? -6 + rnd() * 30 : 30 + rnd() * 40,
          roll: (rnd() - 0.5) * 2.2,
          width: 0.050 * scale,
          strands: 5,
          cardW: 0.062 * scale * (0.94 + rnd() * 0.12),
          bright: f.bright * (outer ? 1.0 : 0.92),
          startFrom: f.open + (outer ? 0 : 0.05) + rnd() * 0.035,
          span: 0.17,
          wait,
          spiral: (rnd() - 0.4) * 0.14,
        });
      }

      // ---- stamens ----
      const count = f.stamens;
      for (let i = 0; i < count; i++) {
        const az = azimuth + (i / count) * TAU + (rnd() - 0.5) * 0.3;
        addStamen(b, rnd, pick, {
          center: top,
          azimuth: az,
          len: 0.78 * scale * (0.74 + rnd() * 0.5),
          spread: 40 + rnd() * 34,
          tilt: 4 + rnd() * 14,
          roll: (rnd() - 0.5) * 1.4,
          cardW: 0.030 * scale * (0.9 + rnd() * 0.22),
          bright: f.bright,
          startFrom: f.open + 0.08 + rnd() * 0.05,
          span: 0.19,
          wait,
        });
      }

      // ---- a few grains of pollen drifting around the fountain ----
      const pollen = fi === 0 ? 18 : 6;
      for (let i = 0; i < pollen; i++) {
        const az = rnd() * TAU;
        const rr = (0.05 + rnd() * 0.38) * scale;
        const hh = (0.18 + rnd() * 0.5) * scale;
        const p = [top[0] + Math.cos(az) * rr, top[1] + hh, top[2] + Math.sin(az) * rr];
        b.add({
          p,
          q: randomQuat(rnd),
          sp: [top[0] + (p[0] - top[0]) * 0.15, top[1] + 0.03, top[2] + (p[2] - top[2]) * 0.15],
          sq: randomQuat(rnd),
          s: 0.006 + rnd() * 0.005,
          c: GOLD.clone().lerp(EMBER, rnd() * 0.4),
          shade: 1.1 + rnd() * 0.6,
          start: f.open + 0.2 + rnd() * 0.16,
          span: 0.2,
          seed: rnd(),
          arc: 0.01 + rnd() * 0.03,
          phrase: pick(),
        });
      }
    });

    return b.pack();
  },
};
