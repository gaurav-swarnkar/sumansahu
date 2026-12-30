import {
  AmbientLight, AnimationMixer, Color, DirectionalLight, Group, HemisphereLight, LinearSRGBColorSpace, Material, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene,
  ShadowMaterial, SpotLight, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import modelUrl from './desk-scene.glb?url';

export interface DeskSceneOptions {
  /** Called after the first frame is drawn. Hide the fallback image here. */
  onReady?: () => void;
  /** Called if WebGL or the model is unavailable. Keep the fallback image. */
  onError?: (error: unknown) => void;
}

/** The model is authored in Blender (Z up); the scene is Y up. */
const fromBlender = (x: number, y: number, z: number) => new Vector3(x, z, -y);

const VIEW_SIZE = 2.86; // width of the square, in metres, that must always stay visible
const DISTANCE = 5.6;
const TARGET = fromBlender(-0.145, 0.278, 0.85);
const AZIMUTH = (42 * Math.PI) / 180;
const ELEVATION = (10.5 * Math.PI) / 180;

/**
 * Draws the animated desk scene into `container` on a transparent canvas.
 * Returns a function that stops it and frees everything it created.
 */
export function mountDeskScene(container: HTMLElement, options: DeskSceneOptions = {}): () => void {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (error) {
    options.onError?.(error);
    return () => {};
  }

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  // Never captures touches or the wheel, so the page scrolls as usual.
  canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none;';
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 14);
  const view = fromBlender(
    Math.sin(AZIMUTH) * Math.cos(ELEVATION),
    Math.cos(AZIMUTH) * Math.cos(ELEVATION),
    -Math.sin(ELEVATION),
  );
  camera.position.copy(TARGET).addScaledVector(view, -DISTANCE);
  camera.lookAt(TARGET);

  addLights(scene);

  const floor = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial({ opacity: 0.38, color: 0x02061c }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let mixer: AnimationMixer | undefined;
  let model: Group | undefined;
  let frame = 0;
  let last = 0;
  let onScreen = true;
  let disposed = false;

  const draw = () => renderer.render(scene, camera);

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // Clamp long gaps so the motion never jumps after a stall.
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    mixer?.update(delta);
    draw();
  };

  const updatePlayback = () => {
    const shouldRun = !!model && !disposed && onScreen && !document.hidden && !reducedMotion.matches;
    if (shouldRun && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const onMotionChange = () => {
    if (reducedMotion.matches && mixer) {
      mixer.setTime(0);
      draw();
    }
    updatePlayback();
  };

  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the square composition inside any container shape.
    const visibleHeight = VIEW_SIZE / Math.min(1, camera.aspect);
    camera.fov = (2 * Math.atan(visibleHeight / 2 / DISTANCE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    if (model) draw();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updatePlayback();
  });
  visibilityObserver.observe(container);
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', onMotionChange);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.loadAsync(modelUrl).then(
    (gltf) => {
      if (disposed) {
        disposeTree(gltf.scene);
        return;
      }
      model = gltf.scene;
      prepareMaterials(model);
      scene.add(model);
      mixer = new AnimationMixer(model);
      gltf.animations.forEach((clip) => mixer!.clipAction(clip).play());
      mixer.setTime(0);
      resize();
      draw();
      updatePlayback();
      options.onReady?.();
    },
  ).catch((error) => {
    if (!disposed) options.onError?.(error);
  });

  return () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    frame = 0;
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', updatePlayback);
    reducedMotion.removeEventListener('change', onMotionChange);
    if (mixer && model) {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    }
    disposeTree(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}

function addLights(scene: Scene) {
  scene.add(new AmbientLight(0xe2c8e6, 1.25));
  scene.add(new HemisphereLight(0xfff0ee, 0x9a6a9c, 0.85));

  const right = new Vector3(Math.cos(AZIMUTH), 0, Math.sin(AZIMUTH));
  const away = new Vector3(Math.sin(AZIMUTH), 0, -Math.cos(AZIMUTH));
  const at = (r: number, a: number, y: number) =>
    new Vector3().addScaledVector(right, r).addScaledVector(away, a).setY(y);

  const directional = (color: number, intensity: number, position: Vector3, target: Vector3) => {
    const light = new DirectionalLight(color, intensity);
    light.position.copy(position);
    light.target.position.copy(target);
    scene.add(light, light.target);
    return light;
  };

  const key = directional(0xffe4c8, 2.55, at(1.4, -2.6, 3.2), fromBlender(0, 0.1, 0.6));
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: 0.5, far: 8 });
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0004;

  directional(0xead6ff, 0.75, at(-3, -1.2, 1.8), fromBlender(0, 0.3, 0.7));
  directional(0xa487ff, 1.3, at(-1.2, 2.6, 2.8), fromBlender(-0.2, 0.3, 0.8));

  // Warm pool of light under the lamp on the board.
  const lamp = new SpotLight(0xffa050, 1.9, 1.9, 0.95, 1, 1.6);
  lamp.position.copy(fromBlender(0.86, 0.5, 1.78));
  lamp.target.position.copy(fromBlender(1.12, 0.5, 1.25));
  scene.add(lamp, lamp.target);
}

/** Colours are stored per vertex, so each part needs only one small material. */
function prepareMaterials(root: Group) {
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    const source = mesh.material as MeshStandardMaterial;
    const glowing = /Glow|Screen/.test(source.name);
    if (glowing) {
      const color = /Glow/.test(source.name) ? new Color().setRGB(1.25, 1.2, 1.1, LinearSRGBColorSpace) : new Color(0xffffff);
      mesh.material = new MeshBasicMaterial({ vertexColors: true, color });
      source.dispose();
    } else {
      source.roughness = 0.62;
      source.metalness = 0;
    }
    const face = /Blink|Think/.test(source.name);
    mesh.castShadow = !glowing && !face;
    mesh.receiveShadow = !glowing && !face;
    // Skinned meshes move away from their rest bounds.
    mesh.frustumCulled = false;
  });
}

function disposeTree(root: Scene | Group) {
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (mesh.isMesh) {
      mesh.geometry.dispose();
      ([] as Material[]).concat(mesh.material).forEach((material) => material.dispose());
    }
    const light = object as unknown as { isLight?: boolean; dispose?: () => void };
    if (light.isLight) light.dispose?.();
    const skinned = object as unknown as { isSkinnedMesh?: boolean; skeleton?: { dispose(): void } };
    if (skinned.isSkinnedMesh) skinned.skeleton?.dispose();
  });
}
