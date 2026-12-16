import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildAtlas, createField } from './cards.js';
import { FLOWERS, ORDER } from './flowers/index.js';

const $ = (id) => document.getElementById(id);
const canvas = $('stage');
const engine = createEngine(canvas);

const pivot = new THREE.Group();
engine.scene.add(pivot);

const state = {
  spec: null,
  data: null,
  atlas: null,
  mesh: null,
  elapsed: 0,
  running: false,
  ends: null,
  phraseEnds: null,
  lastCount: -1,
  lastLanguages: -1,
};

const pad = (n) => String(n).padStart(2, '0');
const clock = (s) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;

function upperBound(sorted, value) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] <= value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function disposeFlower() {
  if (!state.mesh) return;
  pivot.remove(state.mesh);
  state.mesh.geometry.dispose();
  state.mesh.material.dispose();
  state.atlas.texture.dispose();
  state.mesh = null;
}

function paintStages(spec) {
  const list = $('stages');
  list.innerHTML = '';
  spec.stages.forEach((stage) => {
    const li = document.createElement('li');
    li.textContent = stage.label;
    li.dataset.from = String(stage.from);
    li.dataset.to = String(stage.to);
    list.appendChild(li);
  });
  $('time-total').textContent = clock(spec.duration);
}

function paintSwitcher(activeId) {
  const nav = $('flower-list');
  nav.innerHTML = '';
  ORDER.forEach((id) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = FLOWERS[id].name;
    button.setAttribute('aria-current', String(id === activeId));
    button.addEventListener('click', () => {
      if (id === activeId) return;
      history.replaceState(null, '', `#${id}`);
      load(id);
    });
    nav.appendChild(button);
  });
}

async function load(id) {
  const key = FLOWERS[id] ? id : ORDER[0];
  const entry = FLOWERS[key];

  $('boot').classList.remove('is-gone');
  const module = await entry.load();
  const spec = module.default;

  disposeFlower();

  state.spec = spec;
  state.atlas = buildAtlas(spec.phrases);
  state.data = spec.build();
  state.mesh = createField(state.data, state.atlas, spec.field);
  pivot.add(state.mesh);

  state.ends = Array.from(state.data.start, (s, i) => s + state.data.span[i]).sort((a, b) => a - b);
  const perPhrase = new Array(spec.phrases.length).fill(Infinity);
  for (let i = 0; i < state.data.count; i++) {
    const k = state.data.phrase[i];
    const end = state.data.start[i] + state.data.span[i];
    if (end < perPhrase[k]) perPhrase[k] = end;
  }
  state.phraseEnds = perPhrase.filter(Number.isFinite).sort((a, b) => a - b);

  state.elapsed = 0;
  state.running = true;
  state.lastCount = -1;
  state.lastLanguages = -1;

  $('flower-name').textContent = spec.name;
  $('flower-sub').textContent = spec.subtitle || '';
  $('quote').textContent = spec.quote || '';
  $('quote').classList.remove('is-in');
  $('count-sentences-total').textContent = `/ ${state.data.count.toLocaleString('en-US')}`;
  $('count-languages-total').textContent = `/ ${spec.phrases.length}`;

  paintStages(spec);
  paintSwitcher(key);
  document.title = `${spec.name} — my little garden`;
  $('boot').classList.add('is-gone');
}

let previous = performance.now();

function frame(now) {
  requestAnimationFrame(frame);

  const dt = Math.min((now - previous) / 1000, 0.1);
  previous = now;

  if (state.spec) {
    if (state.running) state.elapsed += dt;

    const progress = Math.min(1, state.elapsed / state.spec.duration);
    const assemble = Math.min(1, state.elapsed / (state.spec.duration * state.spec.stages[0].to));

    const uniforms = state.mesh.material.uniforms;
    // fog tracks the camera, so a phone pulling back does not fog the flower out
    const shot = engine.camera.position.distanceTo(engine.controls.target);
    uniforms.uFogNear.value = shot * 0.55;
    uniforms.uFogFar.value = shot * 1.8;

    uniforms.uProgress.value = progress;
    uniforms.uAssemble.value = assemble;
    uniforms.uTime.value = state.elapsed;

    // counters, straight from the same numbers the shader is using
    const sentences = upperBound(state.ends, progress);
    if (sentences !== state.lastCount) {
      state.lastCount = sentences;
      $('count-sentences').textContent = sentences.toLocaleString('en-US');
    }
    const languages = upperBound(state.phraseEnds, progress);
    if (languages !== state.lastLanguages) {
      state.lastLanguages = languages;
      $('count-languages').textContent = languages.toLocaleString('en-US');
    }

    $('bar').style.width = `${(progress * 100).toFixed(2)}%`;
    $('time').textContent = clock(Math.min(state.elapsed, state.spec.duration));

    const stages = $('stages').children;
    for (let i = 0; i < stages.length; i++) {
      const li = stages[i];
      const on = progress >= Number(li.dataset.from) && progress < Number(li.dataset.to);
      li.classList.toggle('is-on', on || (progress >= 1 && i === stages.length - 1));
    }

    $('quote').classList.toggle('is-in', progress > state.spec.stages[3].from + 0.04);
  }

  pivot.rotation.y = state.elapsed * 0.055 + Math.sin(state.elapsed * 0.21) * 0.05;
  pivot.rotation.x = Math.sin(state.elapsed * 0.17) * 0.028;

  engine.controls.update();
  engine.composer.render();
}

$('replay').addEventListener('click', () => {
  state.elapsed = 0;
  state.running = true;
  $('quote').classList.remove('is-in');
});

const initial = (location.hash || '').replace('#', '') || ORDER[0];

// ?t=12 jumps straight to that second of the performance, handy for a link or a screenshot
const jump = Number(new URLSearchParams(location.search).get('t'));

load(initial).then(() => {
  if (Number.isFinite(jump) && jump > 0) state.elapsed = jump;
  if (new URLSearchParams(location.search).has('freeze')) state.running = false;
  requestAnimationFrame(frame);
}).catch((error) => {
  $('boot').innerHTML = '<p>could not grow this flower</p>';
  console.error(error);
});
