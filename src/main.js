import { createEngine } from './core/engine.js';
import { createHud } from './core/hud.js';
import { createGarden } from './core/gallery.js';
import { FLOWERS, ORDER, REGISTRY } from './flowers/index.js';

/**
 * Boot: one canvas, one hud, one garden. This file wires them together and owns
 * the things that belong to the page rather than to a flower: the address bar,
 * the keyboard, a swipe, and the pause when the tab goes away.
 */

const canvas = document.getElementById('stage');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const engine = createEngine(canvas, { reducedMotion });

let garden;

const hud = createHud({
  flowers: FLOWERS,
  onSelect: (id) => garden.select(id),
  onPrev: () => garden.step(-1),
  onNext: () => garden.step(1),
  onTogglePlay: () => garden.togglePlay(),
  onReplay: () => garden.replay(),
  onStep: (dir) => garden.stepBy(dir),
  onBloom: () => garden.cycleBloom(1),
  onSpeed: (dir) => garden.nudgeSpeed(dir),
  onWords: (words) => garden.setWords(words),
  getWords: () => garden.getWords(),
});

// ?bloom=12 plays that performance of the pool, the same way ?t= starts
// mid-performance; without it the visit deals each flower its own
const bloomParam = new URLSearchParams(location.search).get('bloom');
const startBloom = bloomParam === null ? null : Math.max(0, Math.floor(Number(bloomParam)) || 0);

// ?words=hello%0Aworld&name=Sam&quote=... carries someone's own words in the
// link itself, so a garden can be sent to the person it is for
function wordsFromUrl() {
  const q = new URLSearchParams(location.search);
  // one sentence on the cards, one dedication under the quote. ?name= and
  // ?quote= are the older shape and still resolve, so old links keep working.
  const sentence = (q.get('words') || '').split('\n')[0].trim();
  const dedication = (q.get('dedication') || '').trim()
    || (q.get('name') ? `for ${q.get('name').trim()}` : '')
    || (q.get('quote') || '').trim();
  if (!sentence && !dedication) return null;
  return { sentence, dedication };
}

const linkedWords = wordsFromUrl();

garden = createGarden({ engine, hud, registry: REGISTRY, order: ORDER, reducedMotion, bloom: startBloom, words: linkedWords });

/* --------------------------------------------------------------- routing */

const params = new URLSearchParams(location.search);
const fromHash = (location.hash || '').replace('#', '');
// The garden opens on the spider lily. Miky asked for it by name - the third
// flower, the red lily - rather than the rose it used to open on.
const LANDING = 'spiderlily';
const initial = REGISTRY[fromHash] ? fromHash : (REGISTRY[LANDING] ? LANDING : ORDER[0]);

// ?t=12 jumps straight to that second of the performance, handy for a link or a screenshot
// ?panel=words opens the words editor straight away, so a link can invite
// someone to put their own words in rather than describe where to click
if (params.get('panel') === 'words') {
  requestAnimationFrame(() => hud.openWords());
}

// the link control: the address of what is on screen, copied to the clipboard
const shareButton = document.getElementById('share');
if (shareButton) {
  shareButton.addEventListener('click', async () => {
    const url = garden.shareLink();
    let done = false;
    try {
      await navigator.clipboard.writeText(url);
      done = true;
    } catch {
      // no clipboard permission: leave the link where a person can take it
      window.prompt('Copy this link', url);
      done = true;
    }
    if (!done) return;
    // the link is in their hands first; the ask goes under it, every time.
    // Not on a page someone opened from a gift link: there the visitor is the
    // one being given something, and a line about paying for it lands wrong.
    if (!linkedWords) hud.setTip('link');
    const was = shareButton.textContent;
    shareButton.textContent = 'copied';
    setTimeout(() => { shareButton.textContent = was; }, 1600);
  });
}

const jump = Number(params.get('t'));
const frozen = params.has('freeze');

window.addEventListener('hashchange', () => {
  const id = (location.hash || '').replace('#', '');
  if (id && REGISTRY[id] && id !== garden.id) garden.select(id);
});

/* -------------------------------------------------------------- controls */

/**
 * Whether a keypress is text going into a field. The words panel is a text
 * field, and its space bar is a space: without this, every space in a typed
 * sentence paused the flower instead of reaching the sentence, and a w, g, b
 * or r closed the panel or changed the bloom mid-word.
 */
const isTyping = (node) => {
  if (!node || !(node instanceof HTMLElement)) return false;
  const tag = node.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable;
};

window.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (isTyping(event.target)) {
    // escape still closes the panel the field is in, as it does everywhere else
    if (event.key === 'Escape') {
      hud.closeGarden();
      hud.closeWords();
    }
    return;
  }
  switch (event.key) {
    case 'ArrowRight':
      garden.step(1);
      break;
    case 'ArrowLeft':
      garden.step(-1);
      break;
    case ' ':
      event.preventDefault();
      garden.togglePlay();
      break;
    case 'r':
    case 'R':
      garden.replay();
      break;
    case 'b':
    case 'B':
      garden.cycleBloom(1);
      break;
    case ',':
      garden.stepBy(-1);
      break;
    case '.':
      garden.stepBy(1);
      break;
    case '[':
      garden.nudgeSpeed(-1);
      break;
    case ']':
      garden.nudgeSpeed(1);
      break;
    case 'g':
    case 'G':
      document.getElementById('garden-toggle').click();
      break;
    case 'w':
    case 'W':
      document.getElementById('words-toggle').click();
      break;
    case 'Escape':
      hud.closeGarden();
      hud.closeWords();
      break;
    default:
      return;
  }
});

// a fast sideways flick moves on; a slow drag is the camera, and stays the camera
let down = null;
canvas.addEventListener('pointerdown', (event) => {
  down = { x: event.clientX, y: event.clientY, t: performance.now() };
});
canvas.addEventListener('pointerup', (event) => {
  if (!down) return;
  const dx = event.clientX - down.x;
  const dy = event.clientY - down.y;
  const dt = performance.now() - down.t;
  down = null;
  if (dt < 320 && Math.abs(dx) > 64 && Math.abs(dy) < 48) garden.step(dx < 0 ? 1 : -1);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && garden.playing) garden.togglePlay();
});

/* ------------------------------------------------------------------ boot */

garden.plant(initial).then(() => {
  if (Number.isFinite(jump) && jump > 0) garden.seek(jump);
  if (frozen) garden.togglePlay();
  requestAnimationFrame(garden.frame);

  // the other flowers cost nothing until they are asked for, so warm the first
  // few in the background once this one is on screen
  const warm = () => {
    const i = ORDER.indexOf(garden.id);
    [1, -1, 2].forEach((offset) => {
      const id = ORDER[(i + offset + ORDER.length) % ORDER.length];
      if (REGISTRY[id]) REGISTRY[id].load().catch(() => {});
    });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 });
  else setTimeout(warm, 2500);
});
