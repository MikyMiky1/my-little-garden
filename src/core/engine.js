import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const BACKGROUND = new THREE.Color('#06030c');

/**
 * Renderer, camera, orbit and bloom. Nothing here knows what a flower is; it
 * only knows how much of the world the current flower needs on screen.
 */
export function createEngine(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const cap = window.innerWidth < 700 ? 1.75 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  renderer.setClearColor(BACKGROUND, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  camera.position.set(0, 1.42, 2.05);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.22, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minDistance = 0.7;
  controls.maxDistance = 14;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.6;
  controls.autoRotate = false;
  if (reducedMotion) controls.enableDamping = false;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.62, 0.6, 0.5);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // how much of the world the shot has to hold, so a phone does not crop the flower
  const subject = { halfHeight: 0.9, halfWidth: 0.75 };
  let touched = false;
  controls.addEventListener('start', () => {
    touched = true;
  });

  function fit() {
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const direction = camera.position.clone().sub(controls.target).normalize();
    // The box has to be measured in the camera's own frame, not in world Y:
    // a rosette seen from above is framed by its width, and measuring its
    // height would leave it small and sitting low in the shot.
    const worldUp = new THREE.Vector3(0, 1, 0);
    let right = new THREE.Vector3().crossVectors(worldUp, direction);
    if (right.lengthSq() < 1e-8) right.set(1, 0, 0);
    right.normalize();
    const camUp = new THREE.Vector3().crossVectors(direction, right).normalize();
    // never closer than the plain box fit: measuring in the camera frame can
    // only pull back, so a pitched shot does not zoom in on a flat subject
    let distance = Math.max(
      subject.halfHeight / Math.tan(vFov / 2),
      subject.halfWidth / Math.tan(hFov / 2),
    );
    const corner = new THREE.Vector3();
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          corner.set(sx * subject.halfWidth, sy * subject.halfHeight, sz * subject.halfWidth);
          const along = corner.dot(direction);
          distance = Math.max(
            distance,
            Math.abs(corner.dot(camUp)) / Math.tan(vFov / 2) + along,
            Math.abs(corner.dot(right)) / Math.tan(hFov / 2) + along,
          );
        }
      }
    }
    distance = Math.max(0.9, distance);
    camera.position.copy(controls.target).addScaledVector(direction, distance);
  }

  /**
   * Where the camera looks from. A rosette seen from the side is a smear and
   * from above it is unmistakable, so a species may ask for its own elevation.
   */
  function setView({ pitch } = {}) {
    if (typeof pitch !== 'number') return;
    const p = (pitch * Math.PI) / 180;
    const distance = camera.position.distanceTo(controls.target) || 3;
    camera.position.copy(controls.target).add(
      new THREE.Vector3(0, Math.sin(p), Math.cos(p)).multiplyScalar(distance),
    );
    camera.lookAt(controls.target);
    controls.update();
  }

  /** A flower says how big it is; the camera backs off to hold all of it. */
  function setSubject(next = {}) {
    subject.halfHeight = next.halfHeight ?? 0.9;
    subject.halfWidth = next.halfWidth ?? 0.75;
    controls.target.set(0, next.centerY ?? 0.22, 0);
    touched = false;
    fit();
  }

  function setMood({ background, bloomStrength, bloomRadius, bloomThreshold, exposure } = {}) {
    if (background) renderer.setClearColor(new THREE.Color(background), 1);
    if (bloomStrength !== undefined) bloom.strength = bloomStrength;
    if (bloomRadius !== undefined) bloom.radius = bloomRadius;
    if (bloomThreshold !== undefined) bloom.threshold = bloomThreshold;
    if (exposure !== undefined) renderer.toneMappingExposure = exposure;
  }

  let quality = 1;
  function setQuality(q) {
    if (q === quality) return;
    quality = q;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap) * q);
    resize();
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!touched) fit();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();

  return {
    renderer, scene, camera, controls, composer, bloom, resize,
    setSubject, setView, setMood, setQuality,
  };
}
