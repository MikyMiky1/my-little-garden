import * as THREE from 'three';
import { buildAtlas, createField } from './cards.js';
import { TYPEFACES, loadTypeface } from './fonts.js';
import { applyBloom, dealPerformances, BLOOM_VARIANTS } from './bloom.js';
import { mulberry32 } from './math.js';
import { frameFor } from './framing.js';

/**
 * The garden itself: which flower is planted, how far through its performance
 * it is, and the swap from one to the next.
 *
 * A flower is a module with a default export describing it (see flowers/index.js
 * and _template.js). This file owns the lifecycle around that module: build it,
 * drive its timeline, count its cards, throw it away.
 */

const upperBound = (sorted, value) => {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] <= value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
};

const WORDS_KEY = 'my-little-garden.words.v1';
const VISIT_KEY = 'my-little-garden.visit';

/** What the person wrote, kept on this device. Never sent anywhere. */
function loadWords() {
  try {
    const raw = localStorage.getItem(WORDS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') return null;
    // one sentence on the cards, one dedication under the quote. Older visits
    // stored a list of lines and a name; the first line becomes the sentence
    // and the name becomes the dedication, so nothing anyone typed is lost.
    const sentence = typeof parsed.sentence === 'string'
      ? parsed.sentence.trim()
      : (Array.isArray(parsed.lines) ? (parsed.lines.find((l) => typeof l === 'string' && l.trim()) || '').trim() : '');
    const dedication = typeof parsed.dedication === 'string'
      ? parsed.dedication.trim()
      : (typeof parsed.name === 'string' && parsed.name.trim() ? `for ${parsed.name.trim()}` : (typeof parsed.quote === 'string' ? parsed.quote.trim() : ''));
    return sentence || dedication ? { sentence, dedication } : null;
  } catch {
    return null;
  }
}

function saveWords(words) {
  try {
    if (!words) localStorage.removeItem(WORDS_KEY);
    else localStorage.setItem(WORDS_KEY, JSON.stringify(words));
  } catch {
    /* a private window with no storage still gets the words for this visit */
  }
}

/** Every cell carries the one sentence the person wrote. */
function wordsIntoPhrases(words, count) {
  const sentence = (words && words.sentence) || '';
  if (!sentence) return null;
  return Array.from({ length: count }, () => ({ lang: 'yours', text: sentence }));
}

/** A number that is the same all visit and different next visit: it lets a
 *  flower perform a different bloom each time you come back, while a replay or
 *  a step back stays the same performance. */
function visitNonce() {
  try {
    const held = sessionStorage.getItem(VISIT_KEY);
    if (held) return Number(held) || 0;
    const fresh = String(Math.floor(Math.random() * 100000));
    sessionStorage.setItem(VISIT_KEY, fresh);
    return Number(fresh);
  } catch {
    return 0;
  }
}

export function createGarden({ engine, hud, registry, order, reducedMotion = false, bloom = 0, words = null }) {
  const pivot = new THREE.Group();
  engine.scene.add(pivot);

  const state = {
    id: null,
    spec: null,
    atlas: null,
    mesh: null,
    elapsed: 0,
    running: true,
    ends: null,
    phraseEnds: null,
    loading: false,
    token: 0,
    // how fast the performance runs, and which performance of the pool is
    // playing: null until the visit deals this flower one, or a fixed index
    // when a link has to land on the same performance it was shared from
    speed: 1,
    bloom: bloom == null ? null : Math.abs(bloom | 0),
    performance: 0,
    dealt: null,
    words: words || loadWords(),
    phrases: null,
    cards: 0,
  };

  /** How much detail a device can carry. Phones get fewer cards, not worse ones. */
  const quality = {
    small: window.innerWidth < 700,
    ratio: window.innerWidth < 700 ? 0.62 : 1,
    // fewer, slightly larger cards on a phone: same picture, a third of the work
    cardScale: window.innerWidth < 700 ? 1.35 : 1,
  };

  function dispose() {
    if (!state.mesh) return;
    pivot.remove(state.mesh);
    state.mesh.geometry.dispose();
    state.mesh.material.dispose();
    state.atlas.texture.dispose();
    state.mesh = null;
    state.atlas = null;
  }

  function indexOf(id) {
    return Math.max(0, order.indexOf(id));
  }

  async function plant(id, { immediate = false } = {}) {
    const key = registry[id] ? id : order[0];
    const entry = registry[key];
    const token = ++state.token;

    state.loading = true;
    if (!immediate) hud.setSwapping(true);

    let spec;
    try {
      const module = await entry.load();
      // a flower may name its own accent; otherwise the registry's colour is used
      spec = { ...module.default, accent: module.default.accent || entry.accent };
    } catch (error) {
      console.error(`could not grow ${key}`, error);
      hud.setSwapping(false);
      state.loading = false;
      return;
    }
    if (token !== state.token) return; // another flower was picked while this one loaded

    const phrases = spec.phrases;
    // one typeface per species: the face is the species' voice, so the atlas
    // is not drawn until it is on the machine (or has had a moment to arrive)
    const typeface = spec.typeface || TYPEFACES[indexOf(key) % TYPEFACES.length];
    // an entry may ask for more than one face (the credits sets a face per
    // letter), and all of them have to be on the machine before it draws
    await Promise.all([typeface, ...(spec.typefaces || [])].map((f) => loadTypeface(f)));
    const atlas = buildAtlas(phrases, { family: typeface });
    state.phrases = phrases;
    if (state.words) {
      const own = wordsIntoPhrases(state.words, phrases.length);
      if (own) {
        own.forEach((phrase, i) => atlas.redraw(i, phrase.text));
        state.phrases = own;
      }
    }
    const data = spec.build({
      atlas,
      rng: mulberry32(spec.seed ?? 1),
      quality,
      phrases,
    });

    // the visit deals every flower its own performance, so no two species
    // repeat one; ?bloom= overrides it, so a link lands on the same one. An
    // entry with `own` (the credits) keeps the timing it was written with.
    let performance = null;
    if (!spec.own) {
      if (!state.dealt) state.dealt = dealPerformances(order, visitNonce());
      const performanceIndex = state.bloom == null
        ? state.dealt.get(key) ?? 0
        : state.bloom % BLOOM_VARIANTS.length;
      performance = BLOOM_VARIANTS[performanceIndex];
      applyBloom(data, performance);
      state.performance = performanceIndex;
      spec.bloom = performance.name;
    } else {
      state.performance = -1;
    }

    dispose();
    state.id = key;
    state.spec = spec;
    state.atlas = atlas;
    state.mesh = createField(data, atlas, {
      ...(spec.field || {}),
      // close enough to read: the nearest card's sentence takes the caption
      onFocus: (text, strength, rtl) => hud.setFocus && hud.setFocus(text, strength, rtl),
    });
    pivot.add(state.mesh);

    state.ends = Array.from(data.start, (s, i) => s + data.span[i]).sort((a, b) => a - b);
    const perPhrase = new Array(phrases.length).fill(Infinity);
    for (let i = 0; i < data.count; i++) {
      const k = data.phrase[i];
      if (k >= phrases.length) continue;
      const end = data.start[i] + data.span[i];
      if (end < perPhrase[k]) perPhrase[k] = end;
    }
    state.phraseEnds = perPhrase.filter(Number.isFinite).sort((a, b) => a - b);

    state.elapsed = reducedMotion ? spec.duration * 0.82 : 0;
    state.running = !reducedMotion;
    pivot.rotation.set(0, 0, 0);

    // frame the bloom, not the stem it sits on (see core/framing.js)
    const framed = frameFor(data);
    engine.setSubject({ ...framed, ...(spec.subject || {}) });
    engine.setView(spec.view || {});
    engine.setMood(spec.mood || {});

    hud.setFlower(spec, indexOf(key));
    // the credits is the one entry whose subject is who made this, so it is the
    // one entry that carries the tip line
    if (hud.setTip) hud.setTip(spec.id === 'credits' ? 'credits' : null);
    if (hud.setDedication) hud.setDedication(state.words ? state.words.dedication : '');
    if (performance) hud.setBloom ? hud.setBloom(performance.name, state.performance, BLOOM_VARIANTS.length, performance.label) : null;
    else if (hud.setOwnPerformance) hud.setOwnPerformance();
    hud.setSpeed ? hud.setSpeed(state.speed) : null;
    state.cards = data.count;
    // the right-hand number is the cells the flower carries, which is what the
    // left-hand one counts as they land: two languages can share one phrase, and
    // counting distinct text there left the total short of the cells
    hud.setTotals(state.cards, state.phrases.length);
    hud.setCounts(0, 0);
    hud.setPlaying(state.running);
    hud.setReady(true);

    // let the browser paint the swap before the fade back in
    requestAnimationFrame(() => requestAnimationFrame(() => hud.setSwapping(false)));
    state.loading = false;
    history.replaceState(null, '', `#${key}`);
  }

  function select(id) {
    if (id === state.id) {
      replay();
      return;
    }
    plant(id);
  }

  function step(delta) {
    const i = indexOf(state.id);
    const next = (i + delta + order.length) % order.length;
    select(order[next]);
  }

  function replay() {
    state.elapsed = 0;
    state.running = true;
    hud.setPlaying(true);
    hud.setQuote(false);
  }

  function togglePlay() {
    state.running = !state.running;
    hud.setPlaying(state.running);
  }

  let previous = performance.now();
  let slow = 0;

  function frame(now) {
    requestAnimationFrame(frame);

    const dt = Math.min((now - previous) / 1000, 0.1);
    previous = now;

    if (state.spec && state.mesh) {
      if (state.running) state.elapsed += dt * state.speed;

      const spec = state.spec;
      const progress = Math.min(1, state.elapsed / spec.duration);
      const assemble = Math.min(1, state.elapsed / (spec.duration * spec.stages[0].to));

      const uniforms = state.mesh.material.uniforms;
      // fog tracks the camera, so a phone pulling back does not fog the flower out
      const shot = engine.camera.position.distanceTo(engine.controls.target);
      uniforms.uFogNear.value = shot * 0.55;
      uniforms.uFogFar.value = shot * 1.85;
      uniforms.uProgress.value = progress;
      uniforms.uAssemble.value = assemble;
      uniforms.uTime.value = state.elapsed;

      hud.setCounts(upperBound(state.ends, progress), upperBound(state.phraseEnds, progress));
      hud.setProgress(progress, state.elapsed, spec.duration);
      hud.setQuote(progress > spec.stages[3].from + 0.04);

      if (!reducedMotion) {
        pivot.rotation.y = state.elapsed * 0.055 + Math.sin(state.elapsed * 0.21) * 0.05;
        pivot.rotation.x = Math.sin(state.elapsed * 0.17) * 0.028;
      }
    }

    engine.controls.update();
    engine.composer.render();

    // one quiet quality step, only if the device is plainly struggling
    if (dt > 0.045) slow += 1;
    else slow = Math.max(0, slow - 1);
    if (slow > 90) {
      slow = 0;
      engine.setQuality(0.75);
    }
  }

  /** Walk to the next (or previous) performance of the same flower. */
  function cycleBloom(dir = 1) {
    // the credits has one performance, written into it: there is nothing to walk to
    if (state.spec && state.spec.own) return;
    state.bloom = (state.performance + dir + BLOOM_VARIANTS.length) % BLOOM_VARIANTS.length;
    const id = state.id;
    state.id = null; // force a rebuild rather than a replay
    plant(id);
  }

  /** Move through the performance by hand. */
  function stepBy(part = 1) {
    if (!state.spec) return;
    state.running = false;
    state.elapsed = Math.max(0, Math.min(state.spec.duration, state.elapsed + part * state.spec.duration * 0.08));
    hud.setPlaying(false);
  }

  const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3];

  /** Slower or faster, in steps of the list above. */
  function nudgeSpeed(dir) {
    const at = SPEEDS.indexOf(state.speed);
    const next = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, (at < 0 ? 3 : at) + dir))];
    state.speed = next;
    hud.setSpeed ? hud.setSpeed(next) : null;
    return next;
  }

  /**
   * The person's own words, applied to the flower on screen without a reload.
   *
   * Every card already points at one of the phrase cells, so new text is a
   * redraw of those cells: no rebuild, no new texture, and the flower's shape
   * does not change.
   */
  function setWords(next) {
    // one sentence, one line: the field is a text area so a long sentence can
    // be read back, but a newline in it would be dropped from a share link, so
    // every run of space becomes a single space here
    const flat = (value) => String(value || '').replace(/\s+/g, ' ').trim();
    const clean = next && (flat(next.sentence) || flat(next.dedication))
      ? { sentence: flat(next.sentence), dedication: flat(next.dedication) }
      : null;

    state.words = clean;
    saveWords(clean);
    if (hud.setDedication) hud.setDedication(clean ? clean.dedication : '');

    if (!state.atlas || !state.spec) return clean; // the next build picks it up
    const cells = state.spec.phrases.length;
    const list = clean ? wordsIntoPhrases(clean, cells) || state.spec.phrases : state.spec.phrases;
    list.forEach((phrase, i) => state.atlas.redraw(i, phrase.text));
    state.phrases = list;
    hud.setTotals(state.cards, list.length);
    return clean;
  }

  const getWords = () => state.words || loadWords();

  return {
    setWords,
    getWords,
    cycleBloom,
    stepBy,
    nudgeSpeed,
    plant,
    select,
    step,
    replay,
    togglePlay,
    seek(seconds) {
      if (!state.spec) return;
      state.elapsed = Math.max(0, Math.min(seconds, state.spec.duration));
    },
    frame,
    /**
     * The link that reproduces what is on screen: the flower, which
     * performance of the pool is playing, how far into the performance it is,
     * and the words the sender put in it. The sentence count comes with the
     * flower, so it needs no parameter of its own, and the performance is an
     * index into the pool rather than an offset, so the link lands on the same
     * one in someone else's browser.
     *
     * The words travel with the link because that is what the link is for, a
     * garden sent to one person: without them the recipient opens someone
     * else's flower with nobody's sentence on it.
     */
    shareLink() {
      const q = new URLSearchParams();
      if (state.performance >= 0) q.set('bloom', String(state.performance));
      q.set('t', (state.elapsed || 0).toFixed(1));
      const words = state.words || loadWords();
      if (words && words.sentence) q.set('words', words.sentence);
      if (words && words.dedication) q.set('dedication', words.dedication);
      return `${location.origin}${location.pathname}?${q.toString()}#${state.id || ''}`;
    },
    get id() {
      return state.id;
    },
    get spec() {
      return state.spec;
    },
    get playing() {
      return state.running;
    },
  };
}
