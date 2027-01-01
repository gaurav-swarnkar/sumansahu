import {
  AmbientLight, Color, DirectionalLight, Group, HemisphereLight, LinearSRGBColorSpace, Material, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene,
  ShadowMaterial, SpotLight, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import modelUrl from './desk-scene.glb?url';
import { createReactions, type Reactions } from './desk-scene-reactions';

/** CSS colours for the parts of the scene that match the page. */
export interface SceneTones {
  /** Pins, pen, and the picture and bar on the laptop screen. */
  accent: string;
  /** The pink sticky note. */
  note: string;
  blouse: string;
  /** Chair, table legs and lamp. */
  dark: string;
}

export interface DeskSceneOptions {
  /** The page background the scene sits on. Default: dark. */
  theme?: 'dark' | 'light';
  /** Bright theme only: colours that follow the page palette. Left out, the scene keeps its own. */
  tones?: SceneTones;
  /** Called after the first frame is drawn. Hide the fallback image here. */
  onReady?: () => void;
  /** Called if WebGL or the model is unavailable. Keep the fallback image. */
  onError?: (error: unknown) => void;
}

/** Call it to stop the scene. The two actions are also available for buttons. */
export interface DeskScene {
  (): void;
  /** Same as clicking the character or the chair. */
  sayHi(): void;
  /** Same as clicking the dog. */
  petDog(): void;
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
export function mountDeskScene(container: HTMLElement, options: DeskSceneOptions = {}): DeskScene {
  const light = options.theme === 'light';
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (error) {
    options.onError?.(error);
    return Object.assign(() => {}, { sayHi() {}, petDog() {} });
  }

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  // Listens for clicks and taps only, so touch and wheel scrolling work as usual.
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent;';
  // Hidden until the first picture is drawn, so an empty canvas never flashes.
  canvas.style.visibility = 'hidden';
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

  addLights(scene, light);

  const floor = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial(light ? { opacity: 0.2, color: 0x5a4a44 } : { opacity: 0.38, color: 0x02061c }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reactions: Reactions | undefined;
  let model: Group | undefined;
  let frame = 0;
  let last = 0;
  let onScreen = true;
  let disposed = false;

  const draw = () => renderer.render(scene, camera);

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // Clamp long gaps so the motion never jumps after a stall, and never step back:
    // the first frame's timestamp can be a little older than `last`.
    const delta = Math.min(Math.max((now - last) / 1000, 0), 0.1);
    last = now;
    reactions?.update(delta);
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
    reactions?.resize();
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

  const hitAt = (event: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    return reactions?.hit(event.clientX - box.left, event.clientY - box.top) ?? null;
  };
  const onClick = (event: MouseEvent) => {
    const target = hitAt(event);
    if (target === 'person') reactions?.sayHi();
    if (target === 'dog') reactions?.wakeDog();
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') canvas.style.cursor = hitAt(event) ? 'pointer' : '';
  };
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onMove);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.loadAsync(modelUrl).then(
    (gltf) => {
      if (disposed) {
        disposeTree(gltf.scene);
        return;
      }
      model = gltf.scene;
      if (light) toneDownBlues(model, options.tones);
      prepareMaterials(model);
      scene.add(model);
      reactions = createReactions({ scribble: options.tones?.accent ?? "#c23f3c",
        model,
        clip: gltf.animations[0],
        camera,
        container,
        screenRight: new Vector3(Math.cos(AZIMUTH), 0, Math.sin(AZIMUTH)),
        light,
        canAnimate: () => !reducedMotion.matches,
      });
      resize();
      draw();
      canvas.style.visibility = '';
      updatePlayback();
      options.onReady?.();
    },
  ).catch((error) => {
    if (!disposed) options.onError?.(error);
  });

  const stop = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    frame = 0;
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', updatePlayback);
    reducedMotion.removeEventListener('change', onMotionChange);
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('pointermove', onMove);
    reactions?.dispose();
    disposeTree(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
  return Object.assign(stop, {
    sayHi: () => reactions?.sayHi(),
    petDog: () => reactions?.wakeDog(),
  });
}

function addLights(scene: Scene, light: boolean) {
  // On a bright page the fill is cleaner and stronger, and the violet edge light is softer.
  scene.add(new AmbientLight(light ? 0xfff1ea : 0xe2c8e6, light ? 1.32 : 1.25));
  scene.add(new HemisphereLight(0xfff0ee, light ? 0xd8bdb0 : 0x9a6a9c, light ? 0.92 : 0.85));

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

  directional(light ? 0xfff4ec : 0xead6ff, 0.75, at(-3, -1.2, 1.8), fromBlender(0, 0.3, 0.7));
  directional(light ? 0xfff0e6 : 0xa487ff, light ? 0.8 : 1.3, at(-1.2, 2.6, 2.8), fromBlender(-0.2, 0.3, 0.8));

  // Warm pool of light under the lamp on the board.
  const lamp = new SpotLight(0xffa050, light ? 0.8 : 1.9, 1.9, 0.95, 1, 1.6);
  lamp.position.copy(fromBlender(0.86, 0.5, 1.78));
  lamp.target.position.copy(fromBlender(1.12, 0.5, 1.25));
  scene.add(lamp, lamp.target);
}

/** Bright theme: the board and the laptop screen get light colours of their own. */
const BRIGHT = ([
  [0x9a78b4, 0xe4e4e3], // board
  [0xdcc9e4, 0xffffff], // paper on the board
  [0x8b6bb8, 0x77757a], // drawing on the paper
  [0x5a48b0, 0xfbf8f5], // laptop screen
  [0xc3aeeb, 0xd9d3cd], // screen: card and text lines
  [0x8d74d6, 0xef8478], // screen: top bar and picture
] as const).map(([from, to]) => [new Color(from), new Color(to)] as const);

/** The model's own colours that the page palette replaces. */
const toneSwaps = ({ accent, note, blouse, dark }: SceneTones) =>
  ([
    [0x8d75d6, accent], // screen: top bar and picture
    [0xf0586e, accent], // pins
    [0xe24f4b, accent], // pen
    [0x8e2a2a, accent],
    [0xff7fa6, note],
    [0xdbb9bc, blouse],
    [0x7549be, dark], // chair
    [0x6a40b0, dark],
    [0x5c4086, dark], // table legs, lamp
    [0x6a49a0, dark],
  ] as const).map(([from, to]) => [new Color(from), new Color(to)] as const);

/**
 * Bright theme: purples become neutral greys and the jeans become a muted denim.
 * Colours are stored per vertex, so they are changed once, when the model loads.
 */
function toneDownBlues(root: Group, tones?: SceneTones) {
  const swaps = [...(tones ? toneSwaps(tones) : []), ...BRIGHT];
  const color = new Color();
  const hsl = { h: 0, s: 0, l: 0 };
  const done = new Set<unknown>();
  root.traverse((object) => {
    const mesh = object as Mesh;
    const colors = mesh.isMesh ? mesh.geometry.getAttribute('color') : undefined;
    if (!colors || done.has(colors)) return;
    done.add(colors);
    for (let i = 0; i < colors.count; i += 1) {
      color.setRGB(colors.getX(i), colors.getY(i), colors.getZ(i), LinearSRGBColorSpace);
      const swap = swaps.find(([from]) => Math.abs(from.r - color.r) + Math.abs(from.g - color.g) + Math.abs(from.b - color.b) < 0.012);
      if (swap) {
        colors.setXYZ(i, swap[1].r, swap[1].g, swap[1].b);
        continue;
      }
      color.getHSL(hsl, SRGBColorSpace);
      const hue = hsl.h * 360;
      if (hue < 200 || hue > 318 || hsl.s < 0.06) continue;
      const denim = hue < 236 && /Woman/.test(mesh.name);
      if (denim) {
        color.setHSL(215 / 360, hsl.s * 0.3, hsl.l * 0.72, SRGBColorSpace);
      } else {
        // Mid purples go to dark grey; the pale lavenders stay light.
        const pale = Math.min(1, Math.max(0, (hsl.l - 0.55) / 0.25));
        color.setHSL(240 / 360, 0.035, hsl.l * (0.56 + 0.44 * pale), SRGBColorSpace);
      }
      colors.setXYZ(i, color.r, color.g, color.b);
    }
    colors.needsUpdate = true;
  });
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
