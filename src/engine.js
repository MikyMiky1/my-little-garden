import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const BACKGROUND = new THREE.Color('#05030a');

/**
 * Renderer, camera, orbit and bloom. Nothing here knows what a flower is.
 */
export function createEngine(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.72, 0.55, 0.48);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // how much of the world the shot has to hold, so a phone does not crop the flower
  const subject = { halfHeight: 0.9, halfWidth: 0.75 };
  let touched = false;
  controls.addEventListener('start', () => { touched = true; });

  function fit() {
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const distance = Math.max(
      subject.halfHeight / Math.tan(vFov / 2),
      subject.halfWidth / Math.tan(hFov / 2),
    );
    const direction = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(direction, distance);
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
  resize();

  return { renderer, scene, camera, controls, composer, bloom, resize };
}
