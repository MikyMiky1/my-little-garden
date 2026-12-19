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
});

garden = createGarden({ engine, hud, registry: REGISTRY, order: ORDER, reducedMotion });

/* --------------------------------------------------------------- routing */

const params = new URLSearchParams(location.search);
const fromHash = (location.hash || '').replace('#', '');
const initial = REGISTRY[fromHash] ? fromHash : ORDER[0];

// ?t=12 jumps straight to that second of the performance, handy for a link or a screenshot
const jump = Number(params.get('t'));
const frozen = params.has('freeze');

window.addEventListener('hashchange', () => {
  const id = (location.hash || '').replace('#', '');
  if (id && REGISTRY[id] && id !== garden.id) garden.select(id);
});

/* -------------------------------------------------------------- controls */

window.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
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
    case 'g':
    case 'G':
      document.getElementById('garden-toggle').click();
      break;
    case 'Escape':
      hud.closeGarden();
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
  if (params.has('debug')) {
    const m = engine.scene.children.find((c) => c.type === 'Group')?.children[0];
    const g = m && m.geometry;
    const scale = g && g.getAttribute('aScale');
    const quads = m && m.children[0] ? m.children[0].children.filter((q) => q.visible).length : -1;
    const info = {
      cards: g ? g.instanceCount : -1,
      scale0: scale ? scale.array[0] : null,
      scaleSum: scale ? Array.from(scale.array.slice(0, 500)).reduce((a, b) => a + b, 0) : null,
      quads,
      aspect: m ? m.material.uniforms.uCardAspect.value : null,
      progress: m ? m.material.uniforms.uProgress.value : null,
      assemble: m ? m.material.uniforms.uAssemble.value : null,
      cam: engine.camera.position.toArray().map((v) => +v.toFixed(2)),
      atlasCells: garden.spec ? garden.spec.phrases.length : null,
      nanPos: g ? Array.from(g.getAttribute('aPos').array).filter((v) => Number.isNaN(v)).length : -1,
      nanQuat: g ? Array.from(g.getAttribute('aQuat').array).filter((v) => Number.isNaN(v)).length : -1,
      quatLen: g ? Math.hypot(...Array.from(g.getAttribute('aQuat').array.slice(0, 4))).toFixed(3) : null,
      startRange: g ? [Math.min(...Array.from(g.getAttribute('aStart').array.slice(0, 2000))).toFixed(2), Math.max(...Array.from(g.getAttribute('aStart').array.slice(0, 2000))).toFixed(2)] : null,
      posRange: g ? [Math.min(...Array.from(g.getAttribute('aPos').array.slice(0, 6000))).toFixed(2), Math.max(...Array.from(g.getAttribute('aPos').array.slice(0, 6000))).toFixed(2)] : null,
    };
    const box = document.createElement('pre');
    box.id = 'debug-box';
    box.textContent = JSON.stringify(info);
    document.body.appendChild(box);
  }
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
