import * as THREE from 'three';
import { CardBuilder, quatFromBasis, randomQuat, mulberry32, CELL_W, CELL_H } from '../cards.js';

/**
 * Rose.
 *
 * Not a model: seven whorls of petals, each one a curved sheet generated from the
 * same petal function, with the text cards laid over that surface like weave.
 *
 * Two things make it read as a rose rather than a disc of text:
 *   - every petal has a spine that starts steep and bends over as it goes out, so the
 *     sheet has a silhouette you can trace, and its edges curl away from the light;
 *   - the whorls are offset from each other by half a petal, so each layer shows through
 *     the gaps in the one above it instead of stacking into one mass.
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
 * Seven whorls, outside in. A whorl is: how many petals, how far out their feet sit,
 * how steeply they leave the stem, how long and how wide they are, how hard they curl
 * over, and how finely they are covered in text.
 *
 * tilt is measured from straight up: 0 is a petal standing vertically, 90 is flat
 * outward, past 90 it hangs over and points down. curl is how much more it bends as it
 * goes out, so an outer petal leaves nearly upright and ends up rolled under itself.
 */
const WHORLS = [
  { n: 11, r: 0.235, tilt: 66, curl: 54, len: 0.255, w: 0.135, cup: 0.32, y: 0.010, cardW: 0.0255, tone: 0.04 },
  // n    r      tilt  curl   len     w      cup    y      cardW   tone
  { n: 9, r: 0.200, tilt: 55, curl: 62, len: 0.340, w: 0.205, cup: 0.34, y: 0.020, cardW: 0.0300, tone: 0.00 },
  { n: 8, r: 0.170, tilt: 45, curl: 52, len: 0.300, w: 0.198, cup: 0.36, y: 0.060, cardW: 0.0270, tone: 0.12 },
  { n: 8, r: 0.130, tilt: 35, curl: 34, len: 0.240, w: 0.180, cup: 0.38, y: 0.120, cardW: 0.0235, tone: 0.26 },
  { n: 7, r: 0.090, tilt: 26, curl: 14, len: 0.180, w: 0.162, cup: 0.40, y: 0.180, cardW: 0.0200, tone: 0.42 },
  { n: 6, r: 0.060, tilt: 18, curl: -10, len: 0.140, w: 0.142, cup: 0.42, y: 0.220, cardW: 0.0165, tone: 0.58 },
  { n: 5, r: 0.030, tilt: 12, curl: -45, len: 0.100, w: 0.120, cup: 0.44, y: 0.250, cardW: 0.0135, tone: 0.72 },
];

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * Everything below is written at a comfortable size, then scaled to fill the frame.
 * YS squashes the flower vertically: a rose bloom is much wider than it is tall, and a
 * tall one reads as a bowl you are looking into rather than a flower you are looking at.
 */
const SCALE = 1.55;
const YS = 0.52;

const STEM_TOP = -0.14;
const STEM_BOTTOM = -1.05;
const BUD_CENTER = new THREE.Vector3(0, 0.13, 0);
const BUD_RADIUS = 0.20;

const DEEP = new THREE.Color('#54061f');
const MID = new THREE.Color('#d41c4e');
const PALE = new THREE.Color('#ff77a4');
const WHITE = new THREE.Color('#fff2f7');
const STEM_DARK = new THREE.Color('#14512c');
const STEM_LIGHT = new THREE.Color('#6fd695');

const RAD = Math.PI / 180;

function smooth(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
const SPINE_STEPS = 24;

/** The petal's spine in its own frame: x out from the flower, y up. */
function spineOf(whorl) {
  const tilt = whorl.tilt * RAD;
  const curl = whorl.curl * RAD;
  const pts = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let i = 1; i <= SPINE_STEPS; i++) {
    const s = i / SPINE_STEPS;
    const a = tilt + curl * Math.pow(s, 1.7);
    x += (Math.sin(a) * whorl.len) / SPINE_STEPS;
    y += (Math.cos(a) * whorl.len) / SPINE_STEPS;
    pts.push([x, y]);
  }
  return pts;
}

/**
 * Half width of the sheet at s. A rose petal is not a leaf: it is narrow where it
 * grips the receptacle, broad through most of its length, and blunt at the tip, so the
 * rim reads as an arc rather than a point.
 */
function widthAt(whorl, s) {
  const foot = 0.28 + 0.72 * smooth(0.0, 0.30, s);
  const tip = 1 - Math.pow(smooth(0.88, 1.0, s), 1.05);
  const wave = 1 + 0.03 * Math.sin(s * Math.PI * 3.0);
  return whorl.w * foot * tip * wave;
}

/**
 * A point on the petal sheet. s runs foot to tip, t runs across the width (-1..1).
 * The sheet is cupped across t and the cup loosens toward the tip, so a petal is a
 * trough near its foot and a broad, slightly rolled sheet at its edge.
 */
function sheetPoint(whorl, spine, s, t, twist) {
  const i = Math.min(SPINE_STEPS - 1, Math.floor(s * SPINE_STEPS));
  const f = s * SPINE_STEPS - i;
  const sx = spine[i][0] + (spine[i + 1][0] - spine[i][0]) * f;
  const sy = spine[i][1] + (spine[i + 1][1] - spine[i][1]) * f;

  const a = whorl.tilt * RAD + whorl.curl * RAD * Math.pow(s, 1.7);
  const nx = Math.cos(a);
  const ny = -Math.sin(a);

  const w = widthAt(whorl, s);
  const cup = whorl.cup * (1 - 0.55 * s);
  const tw = twist * s;

  // across: the tangential direction, rolled about the spine by the twist
  const ax = nx * Math.sin(tw);
  const ay = ny * Math.sin(tw);
  const az = Math.cos(tw);

  // the cup pulls the edges back along the normal
  const dip = -cup * t * t * w;

  return [
    whorl.r + sx + ax * t * w + nx * dip,
    whorl.y + sy + ay * t * w + ny * dip,
    az * t * w,
  ];
}

/**
 * The card frame at a point on the sheet. Built from directions, not from differences
 * of nearby points: at the tip and the foot the width collapses to nothing, and a
 * difference quotient there is a zero vector, which turns into a NaN rotation.
 */
function frameAt(whorl, spine, s, t, twist) {
  const point = sheetPoint(whorl, spine, s, t, twist);

  const a = whorl.tilt * RAD + whorl.curl * RAD * Math.pow(s, 1.7);
  const nx = Math.cos(a);
  const ny = -Math.sin(a);
  const tw = twist * s;

  const across = norm([nx * Math.sin(tw), ny * Math.sin(tw), Math.cos(tw)]);

  const ds = 0.008;
  const s2 = Math.min(1, s + ds);
  const along = norm(sub(sheetPoint(whorl, spine, s2, t, twist), point));

  let n = norm(cross(across, along));
  let along2 = along;
  if (Math.hypot(n[0], n[1], n[2]) < 1e-4) {
    // s did not move the point (sitting exactly on the tip): fall back to the spine tangent
    along2 = norm([Math.sin(a), Math.cos(a), 0]);
    n = norm(cross(across, along2));
  }
  if (Math.hypot(n[0], n[1], n[2]) < 1e-4) n = [0, 1, 0];
  // re-square the frame so the rotation matrix is always orthonormal
  along2 = norm(cross(n, across));

  return { point, across, along: along2, n };
}

/** quatFromBasis wants Vector3s; the frame maths here works in plain arrays. */
function basisQuat(x, y, z) {
  return quatFromBasis(new THREE.Vector3(x[0], x[1], x[2]), new THREE.Vector3(y[0], y[1], y[2]), new THREE.Vector3(z[0], z[1], z[2]));
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** Spins a point or direction about the stem by the petal's azimuth. */
function spin(azimuth, v) {
  const ca = Math.cos(azimuth);
  const sa = Math.sin(azimuth);
  return [v[0] * ca + v[2] * sa, v[1], -v[0] * sa + v[2] * ca];
}

/** Where a card waits during the bud stage: a tight ball on top of the stem. */
function budStart(point, rnd) {
  const d = norm([point[0] - BUD_CENTER.x, point[1] - BUD_CENTER.y, point[2] - BUD_CENTER.z]);
  const j = norm([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
  const u = norm([d[0] * 0.7 + j[0] * 0.3, d[1] * 0.7 + j[1] * 0.3, d[2] * 0.7 + j[2] * 0.3]);
  const radius = BUD_RADIUS * (0.5 + 0.55 * rnd());
  return [
    BUD_CENTER.x + u[0] * radius,
    BUD_CENTER.y + u[1] * radius * 1.1,
    BUD_CENTER.z + u[2] * radius,
  ];
}

function stemPoint(h) {
  return [0.05 * h * h, STEM_BOTTOM + (STEM_TOP - STEM_BOTTOM) * h, 0.03 * h];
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

    // ---- the body ----
    // A rose is not a shell of sheets: under the petals there is a solid mass. Without
    // it every gap between two petals shows the background and the flower reads hollow.
    // So the flower is built twice: a dark dome of cards first, then the petals laid on
    // top of it. Gaps now read as recesses instead of holes.
    {
      const BODY_R = 0.44;
      const SKIRT_R = 0.421;
      const BODY_H = 0.34;
      const bodyCards = 17000;

      // a Fibonacci disc, not rings: even coverage with no hole at the centre and no
      // concentric banding to give away that it is generated
      for (let i = 0; i < bodyCards; i++) {
        const u = (i + 0.5) / bodyCards;
        const rho = SKIRT_R * Math.sqrt(u);
        const phi = i * GOLDEN;
        // dome out to BODY_R, then a skirt that turns down: without the skirt the stem
        // shows through the gaps between the petals' feet
        const onDome = rho <= BODY_R;
        const y = onDome
          ? BODY_H * Math.pow(1 - Math.pow(rho / BODY_R, 2), 0.72)
          : -0.02 * Math.pow((rho - BODY_R) / Math.max(1e-4, SKIRT_R - BODY_R), 1.3);
        const up = onDome ? Math.pow(1 - rho / BODY_R, 0.5) : 0;
        const ca = Math.cos(phi);
        const sa = Math.sin(phi);
        const rr = rho * (0.985 + rnd() * 0.03);

        const point = [rr * ca * SCALE, (y + (rnd() - 0.5) * 0.004) * SCALE * YS, rr * sa * SCALE];
        const normal = norm([ca * (1 - up) * 0.9, up * 1.6 + 0.15 - (onDome ? 0 : 1.2), sa * (1 - up) * 0.9]);
        const across = norm([-sa, 0, ca]);
        const along = norm(cross(normal, across));

        const color = new THREE.Color('#2b0512')
          .lerp(new THREE.Color('#7d1435'), 0.25 + 0.55 * rnd())
          .lerp(new THREE.Color('#c02a55'), 0.55 * smooth(0.55, 1.0, up));

        b.add({
          p: point,
          q: quatFromBasis(new THREE.Vector3(...across), new THREE.Vector3(...along), new THREE.Vector3(...normal)),
          sp: budStart(point, rnd),
          sq: randomQuat(rnd),
          s: 0.024 * SCALE * (0.9 + rnd() * 0.25),
          c: color,
          shade: 0.55 + 0.65 * smooth(-0.2, 0.9, normal[1]) + 0.1 * rnd(),
          start: bloomFrom + (1 - up) * 0.12,
          span: 0.16,
          seed: rnd(),
          arc: 0.01 + rnd() * 0.05,
          phrase: pick(),
        });
      }
    }

    // ---- petals ----
    const whorls = WHORLS.length;
    WHORLS.forEach((whorl, wi) => {
      const out = wi / (whorls - 1);          // 0 outer, 1 centre
      const step = (Math.PI * 2) / whorl.n;
      // half a petal of offset per whorl, plus a golden drift so it never lines up
      const base = wi * step * 0.5 + wi * GOLDEN * 0.18 + 0.35;

      for (let p = 0; p < whorl.n; p++) {
        const azimuth = base + p * step + (rnd() - 0.5) * 0.07 * step;
        const twist = (rnd() - 0.5) * 0.5 + (wi % 2 ? 0.18 : -0.18);
        // no two petals the same size, or the outline becomes a polygon
        const own = { ...whorl };
        own.len = whorl.len * (0.82 + rnd() * 0.30);
        own.w = whorl.w * (0.85 + rnd() * 0.28);
        own.tilt = whorl.tilt * (0.94 + rnd() * 0.12);
        own.curl = whorl.curl * (0.90 + rnd() * 0.20);
        own.r = whorl.r * (0.92 + rnd() * 0.16);
        const spine = spineOf(own);

        const cardH = own.cardW / 4;
        const rows = Math.max(6, Math.round(whorl.len / (cardH * 0.70)));
        const aspect = CELL_W / CELL_H;

        for (let iy = 0; iy < rows; iy++) {
          const s = Math.min(0.995, 0.010 + ((iy + 0.5 + (rnd() - 0.5) * 0.42) / rows) * 0.99);
          const half = widthAt(own, s);
          const cols = Math.max(2, Math.round((2 * half) / (own.cardW * 0.80)));

          for (let ix = 0; ix < cols; ix++) {
            const t = Math.max(-0.98, Math.min(0.98, ((ix + 0.5 + (rnd() - 0.5) * 0.42) / cols) * 2 - 1));

            const frame = frameAt(own, spine, s, t, twist);
            const point = spin(azimuth, frame.point).map((v, i) => v * SCALE * (i === 1 ? YS : 1));
            const qa = spin(azimuth, frame.across);
            const qb = spin(azimuth, frame.along);
            const qn = spin(azimuth, frame.n);

            // colour: deep at the foot, mid over the body, pale toward the rim,
            // and paler still in the middle of the flower where the light lands
            const color = DEEP.clone()
              .lerp(MID, Math.min(1, 0.30 + 0.95 * smooth(0.0, 0.6, s)))
              .lerp(PALE, 0.22 * whorl.tone + 0.30 * rnd() + 0.16 * Math.abs(t))
              .lerp(WHITE, 0.30 * whorl.tone * smooth(0.3, 0.95, s) + (rnd() < 0.012 ? 0.7 : 0));
            color.multiplyScalar(0.95 + 0.38 * rnd() + 0.22 * whorl.tone);

            // baked light: the foot of every petal sits in its own shadow, the rim
            // catches a line of light, and the cup darkens the further in you look
            // one bright thing per petal: a dark foot, a body in mid light, and a rim
            // that catches the key light. Without this every card is equally loud and
            // the petal stops being a shape.
            let shade = 0.34 + 0.46 * smooth(0.04, 0.62, s) + 0.55 * smooth(0.58, 1.0, s);
            // a thin bright line on the rim, and a darker band just inside it, so two
            // touching petals are separated by a crease instead of blending together
            const edge = Math.abs(t);
            shade *= 1 - 0.26 * smooth(0.45, 0.88, edge) * (1 - smooth(0.93, 1.0, edge));
            shade += 0.45 * smooth(0.90, 1.0, edge) * smooth(0.35, 0.95, s);
            shade += 0.50 * smooth(0.88, 0.985, s) * (1 - smooth(0.985, 1.0, s));
            shade *= 1.18 - 0.34 * out;
            shade *= 0.92 + 0.16 * rnd();

            b.add({
              p: point,
              q: basisQuat(qa, qb, qn),
              sp: budStart(point, rnd),
              sq: randomQuat(rnd),
              s: own.cardW * SCALE * (0.9 + rnd() * 0.22),
              c: color,
              shade,
              start: bloomFrom + (1 - out) * 0.17 + rnd() * 0.025,
              span: 0.18,
              seed: rnd(),
              arc: 0.02 + rnd() * 0.06,
              phrase: pick(),
            });
          }
        }
      }
    });

    // ---- the knot in the middle ----
    // The inner petals converge on the axis but their tips are narrow, so without this
    // you look straight down a throat. A small furled ball of cards caps it and gives
    // the flower the one bright element it needs.
    {
      const centre = new THREE.Vector3(0, 0.355 * SCALE * YS, 0);
      const radius = 0.092 * SCALE;
      const knot = 1500;
      for (let i = 0; i < knot; i++) {
        // even coverage of the upper part of the ball
        const t = Math.pow(rnd(), 0.55);
        const phi = i * GOLDEN + rnd() * 0.1;
        const theta = Math.acos(1 - 0.92 * t);
        const dir = new THREE.Vector3(
          Math.sin(theta) * Math.cos(phi),
          Math.cos(theta) * 0.9 + 0.12,
          Math.sin(theta) * Math.sin(phi),
        ).normalize();

        const point = centre.clone().addScaledVector(dir, radius * (0.86 + rnd() * 0.2));
        const up = new THREE.Vector3(0, 1, 0);
        let across = new THREE.Vector3().crossVectors(up, dir);
        if (across.lengthSq() < 1e-4) across.set(1, 0, 0);
        across.normalize();
        const along = new THREE.Vector3().crossVectors(dir, across).normalize();

        const color = DEEP.clone()
          .lerp(MID, 0.55 + 0.35 * rnd())
          .lerp(PALE, 0.45 + 0.35 * rnd())
          .lerp(WHITE, 0.35 * smooth(0.1, 0.9, dir.y) + (rnd() < 0.02 ? 0.6 : 0));

        b.add({
          p: [point.x, point.y, point.z],
          q: quatFromBasis(across, along, dir),
          sp: budStart([point.x, point.y, point.z], rnd),
          sq: randomQuat(rnd),
          s: 0.0125 * SCALE * (0.9 + rnd() * 0.25),
          c: color,
          shade: 0.5 + 0.75 * smooth(-0.1, 0.95, dir.y),
          start: bloomFrom + 0.16 + rnd() * 0.03,
          span: 0.14,
          seed: rnd(),
          arc: 0.01 + rnd() * 0.04,
          phrase: pick(),
        });
      }
    }

    // ---- stem ----
    const base = stemPoint(0);
    const stemCards = 1100;
    for (let i = 0; i < stemCards; i++) {
      const h = Math.pow(rnd(), 0.8);
      const angle = rnd() * Math.PI * 2;
      const radius = 0.05 * (1.2 - 0.55 * h);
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
        s: 0.038 * (0.82 + rnd() * 0.4),
        c: STEM_DARK.clone().lerp(STEM_LIGHT, 0.15 + rnd() * 0.7),
        shade: 0.8 + rnd() * 0.3,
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
      { h: 0.28, azimuth: 0.5, tilt: 76, len: 0.30, w: 0.11 },
      { h: 0.48, azimuth: 2.7, tilt: 72, len: 0.26, w: 0.10 },
      { h: 0.68, azimuth: 4.6, tilt: 68, len: 0.22, w: 0.09 },
    ];

    LEAVES.forEach((leaf, li) => {
      const foot = stemPoint(leaf.h);
      const whorl = { r: 0, tilt: leaf.tilt, curl: 14, len: leaf.len, w: leaf.w, cup: 0.30, y: 0, cardW: 0.026 };
      const spine = spineOf(whorl);
      const rows = Math.round(leaf.len / ((whorl.cardW / 4) * 1.05));
      const twist = 0;

      for (let iy = 0; iy < rows; iy++) {
        const s = Math.min(0.99, 0.02 + ((iy + 0.5 + (rnd() - 0.5) * 0.6) / rows) * 0.97);
        const half = widthAt(whorl, s);
        const cols = Math.max(2, Math.round((2 * half) / (whorl.cardW * 0.80)));

        for (let ix = 0; ix < cols; ix++) {
          const t = Math.max(-0.95, Math.min(0.95, ((ix + 0.5 + (rnd() - 0.5) * 0.5) / cols) * 2 - 1));
          const frame = frameAt(whorl, spine, s, t, twist);
          const p = spin(leaf.azimuth, frame.point);
          const qa = spin(leaf.azimuth, frame.across);
          const qb = spin(leaf.azimuth, frame.along);
          const qn = spin(leaf.azimuth, frame.n);

          b.add({
            p: [p[0] + foot[0], p[1] + foot[1], p[2] + foot[2]],
            q: basisQuat(qa, qb, qn),
            sp: foot,
            sq: basisQuat(qa, qb, qn),
            s: whorl.cardW * (0.88 + rnd() * 0.24),
            c: STEM_DARK.clone().lerp(STEM_LIGHT, 0.18 + rnd() * 0.62),
            shade: 0.55 + 0.5 * smooth(0, 0.7, s) + 0.12 * rnd(),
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
