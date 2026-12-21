/**
 * The page furniture: the words around the flower.
 *
 * The renderer knows nothing about this file and this file knows nothing about
 * the renderer. It is handed numbers and names, and it puts them on screen.
 */

const $ = (id) => document.getElementById(id);

const pad = (n) => String(n).padStart(2, '0');
export const clock = (s) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;

/**
 * What the garden says when it asks for money, in its own voice: lowercase,
 * one sentence, no exclamation. `stacked` puts the link on its own line under
 * the sentence.
 */
const TIP = {
  credits: { lead: 'if this was worth something to you, you can tip me on', stacked: false },
  link: { lead: 'the gift is free, and 10 EGP would make a difference.', stacked: true },
};

/** A count as a word, for the one line that names how many flowers there are. */
const SMALL = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function countWord(n) {
  if (n === 100) return 'a hundred';
  if (n < 21) return SMALL[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${SMALL[n % 10]}` : '');
  return String(n);
}

export function createHud({ flowers, onSelect, onPrev, onNext, onTogglePlay, onReplay, onStep, onBloom, onSpeed, onWords, getWords }) {
  const el = {
    name: $('flower-name'),
    sub: $('flower-sub'),
    index: $('flower-index'),
    total: $('flower-total'),
    kicker: $('kicker-count'),
    stages: $('stages'),
    bar: $('bar'),
    time: $('time'),
    timeTotal: $('time-total'),
    sentences: $('count-sentences'),
    sentencesTotal: $('count-sentences-total'),
    languages: $('count-languages'),
    languagesTotal: $('count-languages-total'),
    quote: $('quote'),
    dedication: $('dedication'),
    focusline: $('focusline'),
    tip: $('tip'),
    tipLead: $('tip-lead'),
    play: $('play'),
    garden: $('garden-panel'),
    gardenTitle: document.querySelector('.garden-panel__title'),
    gardenGrid: $('garden-grid'),
    gardenToggle: $('garden-toggle'),
    gardenClose: $('garden-close'),
    boot: $('boot'),
    prev: $('prev'),
    next: $('next'),
    stepBack: $('step-back'),
    stepFwd: $('step-fwd'),
    bloom: $('bloom'),
    slower: $('slower'),
    faster: $('faster'),
    speed: $('speed'),
    wordsToggle: $('words-toggle'),
    wordsPanel: $('words-panel'),
    wordsClose: $('words-close'),
    wordsSentence: $('words-sentence'),
    wordsDedication: $('words-dedication'),
    wordsApply: $('words-apply'),
    wordsReset: $('words-reset'),
  };

  el.total.textContent = pad(flowers.length);
  el.kicker.textContent = String(flowers.length);

  // the panel's own line counts the flowers, not the entries: the credits is an
  // entry in the deck and not something you can plant. It used to be written
  // into the page as "twenty-three" and stayed that way through the catalog.
  if (el.gardenTitle) {
    const planted = flowers.filter((flower) => flower.id !== 'credits').length;
    el.gardenTitle.textContent = `${countWord(planted)} ways to say it`;
  }

  /* ---------------------------------------------------------- garden panel */

  const tiles = new Map();
  const groupLabel = { garden: 'the first garden', catalog: 'the wild catalog' };
  let lastGroup = null;
  flowers.forEach((flower, i) => {
    const group = flower.group || 'garden';
    if (group !== lastGroup) {
      lastGroup = group;
      const head = document.createElement('p');
      head.className = 'garden-grid__group';
      head.textContent = groupLabel[group] || group;
      el.gardenGrid.appendChild(head);
    }
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.setAttribute('aria-current', 'false');
    tile.style.setProperty('--accent', flower.accent || '#ff6f9c');
    tile.innerHTML = `<span class="tile__n">${pad(i + 1)}</span><span class="tile__name"></span><span class="tile__note"></span>`;
    tile.querySelector('.tile__name').textContent = flower.name;
    tile.querySelector('.tile__note').textContent = flower.note || '';
    tile.addEventListener('click', () => {
      closeGarden();
      onSelect(flower.id);
    });
    el.gardenGrid.appendChild(tile);
    tiles.set(flower.id, tile);
  });

  /**
   * The panel is hidden with `inert`, which takes it out of the accessibility
   * tree and out of the tab order together. `aria-hidden` alone is not enough:
   * if focus is still inside when the panel closes, the browser refuses to hide
   * a focused subtree and warns, and a keyboard user is left tabbing into a
   * panel they cannot see. So focus moves out first, then the panel goes inert.
   */
  let gardenOpener = null;

  function openGarden() {
    gardenOpener = document.activeElement instanceof HTMLElement ? document.activeElement : el.gardenToggle;
    el.garden.removeAttribute('inert');
    el.garden.classList.add('is-open');
    el.garden.setAttribute('aria-hidden', 'false');
    el.gardenToggle.setAttribute('aria-expanded', 'true');
    const active = el.gardenGrid.querySelector('[aria-current="true"]');
    if (active) active.scrollIntoView({ block: 'center' });
    // the panel is a dialog: focus goes into it, on the flower being shown
    const first = active || el.gardenGrid.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  function closeGarden() {
    const inside = el.garden.contains(document.activeElement);
    el.garden.classList.remove('is-open');
    el.gardenToggle.setAttribute('aria-expanded', 'false');
    if (inside) {
      const back = gardenOpener && document.contains(gardenOpener) ? gardenOpener : el.gardenToggle;
      back.focus({ preventScroll: true });
    }
    el.garden.setAttribute('aria-hidden', 'true');
    el.garden.setAttribute('inert', '');
  }
  el.gardenToggle.addEventListener('click', () => {
    if (el.garden.classList.contains('is-open')) closeGarden();
    else openGarden();
  });
  el.gardenClose.addEventListener('click', closeGarden);
  el.garden.addEventListener('click', (e) => {
    if (e.target === el.garden) closeGarden();
  });

  /* ---------------------------------------------------------------- words */

  /**
   * The words panel behaves like the garden panel: inert while hidden, focus
   * moves in when it opens and back to the button when it closes. Typing
   * applies live, with no reload and no rebuild of the flower.
   */
  let wordsOpener = null;
  let wordsTimer = 0;

  function readWords() {
    return {
      sentence: el.wordsSentence.value,
      dedication: el.wordsDedication.value,
    };
  }

  function openWords() {
    wordsOpener = document.activeElement instanceof HTMLElement ? document.activeElement : el.wordsToggle;
    const held = (getWords && getWords()) || null;
    el.wordsSentence.value = (held && held.sentence) || '';
    el.wordsDedication.value = (held && held.dedication) || '';
    el.wordsPanel.removeAttribute('inert');
    el.wordsPanel.classList.add('is-open');
    el.wordsPanel.setAttribute('aria-hidden', 'false');
    el.wordsToggle.setAttribute('aria-expanded', 'true');
    el.wordsSentence.focus({ preventScroll: true });
  }

  function closeWords() {
    const inside = el.wordsPanel.contains(document.activeElement);
    el.wordsPanel.classList.remove('is-open');
    el.wordsToggle.setAttribute('aria-expanded', 'false');
    if (inside) {
      const back = wordsOpener && document.contains(wordsOpener) ? wordsOpener : el.wordsToggle;
      back.focus({ preventScroll: true });
    }
    el.wordsPanel.setAttribute('aria-hidden', 'true');
    el.wordsPanel.setAttribute('inert', '');
  }

  const isWordsOpen = () => el.wordsPanel.classList.contains('is-open');

  function applyWords() {
    if (onWords) onWords(readWords());
  }

  // typing shows up as you type, a beat behind the keyboard
  const typeAhead = () => {
    clearTimeout(wordsTimer);
    wordsTimer = setTimeout(applyWords, 180);
  };
  el.wordsSentence.addEventListener('input', typeAhead);
  el.wordsDedication.addEventListener('input', typeAhead);

  el.wordsToggle.addEventListener('click', () => {
    if (isWordsOpen()) closeWords();
    else openWords();
  });
  el.wordsClose.addEventListener('click', closeWords);
  el.wordsApply.addEventListener('click', () => {
    applyWords();
    closeWords();
  });
  el.wordsReset.addEventListener('click', () => {
    el.wordsSentence.value = '';
    el.wordsDedication.value = '';
    if (onWords) onWords(null);
  });
  el.wordsPanel.addEventListener('click', (e) => {
    if (e.target === el.wordsPanel) closeWords();
  });

  /* ------------------------------------------------------------- controls */

  el.prev.addEventListener('click', onPrev);
  el.next.addEventListener('click', onNext);
  el.play.addEventListener('click', onTogglePlay);
  el.stepBack.addEventListener('click', () => onStep && onStep(-1));
  el.stepFwd.addEventListener('click', () => onStep && onStep(1));
  el.bloom.addEventListener('click', () => onBloom && onBloom());
  el.slower.addEventListener('click', () => onSpeed && onSpeed(-1));
  el.faster.addEventListener('click', () => onSpeed && onSpeed(1));

  // the quote and the words-at-reading-distance share one line
  let quoteText = '';
  let quoteOn = false;
  let focusOn = false;
  let focusTimer = 0;

  let lastCount = -1;
  let lastLanguages = -1;

  return {
    closeGarden,
    closeWords,
    isGardenOpen: () => el.garden.classList.contains('is-open'),
    isWordsOpen,

    /** Everything that changes when a different flower is planted. */
    setFlower(spec, index) {
      el.name.textContent = spec.name;
      el.sub.textContent = spec.subtitle || '';
      el.index.textContent = pad(index + 1);
      quoteText = spec.quote || '';
      quoteOn = false;
      focusOn = false;
      clearTimeout(focusTimer);
      el.quote.classList.remove('is-in', 'is-focus', 'is-fading');
      el.quote.removeAttribute('dir');
      el.quote.textContent = quoteText;
      el.dedication.textContent = '';
      el.dedication.hidden = true;
      el.focusline.textContent = '';
      el.focusline.classList.remove('is-in', 'is-fading');
      document.documentElement.style.setProperty('--accent', spec.accent || '#ff6f9c');
      document.title = `${spec.name} — my little garden`;

      el.stages.innerHTML = '';
      // an entry that is not a flower has no bud, stem or bloom to name
      if (!spec.bare) spec.stages.forEach((stage) => {
        const li = document.createElement('li');
        li.textContent = stage.label;
        li.dataset.from = String(stage.from);
        li.dataset.to = String(stage.to);
        el.stages.appendChild(li);
      });
      el.timeTotal.textContent = clock(spec.duration);

      tiles.forEach((tile, id) => tile.setAttribute('aria-current', String(id === spec.id)));
      lastCount = -1;
      lastLanguages = -1;
    },

    setTotals(cards, languages) {
      el.sentencesTotal.textContent = `/ ${cards.toLocaleString('en-US')}`;
      el.languagesTotal.textContent = `/ ${languages}`;
    },

    setCounts(sentences, languages) {
      if (sentences !== lastCount) {
        lastCount = sentences;
        el.sentences.textContent = sentences.toLocaleString('en-US');
      }
      if (languages !== lastLanguages) {
        lastLanguages = languages;
        el.languages.textContent = languages.toLocaleString('en-US');
      }
    },

    setProgress(progress, elapsed, duration) {
      el.bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      el.time.textContent = clock(Math.min(elapsed, duration));
      const items = el.stages.children;
      for (let i = 0; i < items.length; i++) {
        const li = items[i];
        const on = progress >= Number(li.dataset.from) && progress < Number(li.dataset.to);
        li.classList.toggle('is-on', on || (progress >= 1 && i === items.length - 1));
      }
    },

    /**
     * The one line on the page that mentions money.
     *
     * Two moments ask for it and both are the visitor's own: the credits entry,
     * where the question "who made this" is the whole subject, and the second
     * after someone copies a gift link, which is the only point where a visitor
     * has just got something worth being glad about. It is a line of text and a
     * link, under the caption, never over the deck and never in a panel.
     */
    setTip(kind) {
      const copy = TIP[kind];
      if (!copy || !el.tip) {
        if (el.tip) {
          el.tip.classList.remove('is-in', 'tip--stacked');
          el.tip.hidden = true;
        }
        return;
      }
      el.tipLead.textContent = copy.lead;
      el.tip.classList.toggle('tip--stacked', !!copy.stacked);
      el.tip.hidden = false;
      requestAnimationFrame(() => el.tip.classList.add('is-in'));
    },

    setQuote(on) {
      quoteOn = on;
      el.quote.classList.toggle('is-in', on);
      el.dedication.classList.toggle('is-in', on && !el.dedication.hidden);
    },

    /** The visitor's own line under the quote. Empty means no line at all. */
    setDedication(text) {
      const clean = String(text || '').trim();
      el.dedication.textContent = clean;
      el.dedication.hidden = clean === '';
      el.dedication.classList.toggle('is-in', quoteOn && clean !== '');
    },

    /**
     * The sentence of the card nearest the middle of the screen, shown while
     * the camera is close enough to read one. It has a line of its own under
     * the quote: the flower's quote never changes, and this never takes its
     * place, so a card in any of the two hundred languages can be read without
     * the caption turning into that language.
     */
    setFocus(text, strength = 0, rtl = false) {
      if (!text) {
        if (!focusOn) return;
        focusOn = false;
        el.focusline.classList.remove('is-in', 'is-fading');
        el.focusline.removeAttribute('dir');
        return;
      }
      el.focusline.style.setProperty('--focus', String(Math.min(1, strength)));
      if (!focusOn) {
        focusOn = true;
        el.focusline.classList.add('is-in');
      }
      el.focusline.setAttribute('dir', rtl ? 'rtl' : 'ltr');
      if (el.focusline.textContent === text) return;
      // swap behind a short fade so a moving camera cannot strobe the line
      el.focusline.classList.add('is-fading');
      clearTimeout(focusTimer);
      focusTimer = setTimeout(() => {
        el.focusline.textContent = text;
        el.focusline.classList.remove('is-fading');
      }, 240);
    },

    /** Which performance of how many this flower is playing. */
    setBloom(name, index, total, label) {
      // the name is worth the room on a wide screen; on a phone the count is
      // what fits, and the aria-label carries the whole story either way
      el.bloom.innerHTML = `<span class="bloom__name">${name}</span>`
        + `<span class="bloom__count">${index + 1}/${total}</span>`;
      el.bloom.setAttribute('aria-label', `Bloom ${index + 1} of ${total}: ${label || name}. Play the next one.`);
    },

    /** An entry whose performance is written into it: nothing to walk through. */
    setOwnPerformance() {
      el.bloom.innerHTML = '<span class="bloom__name">one take</span>'
        + '<span class="bloom__count">1/1</span>';
      el.bloom.setAttribute('aria-label', 'This one has a single performance. Nothing to change.');
    },

    setSpeed(speed) {
      el.speed.textContent = `${speed % 1 === 0 ? speed : speed.toFixed(1)}\u00d7`;
    },

    setPlaying(playing) {
      el.play.dataset.state = playing ? 'playing' : 'paused';
      el.play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      el.play.textContent = playing ? 'pause' : 'play';
    },

    setReady(ready) {
      document.body.classList.toggle('is-ready', ready);
      el.boot.classList.toggle('is-gone', ready);
    },

    openWords,
    closeWords,
    isWordsOpen,

    setSwapping(on) {
      document.body.classList.toggle('is-swapping', on);
    },
  };
}
