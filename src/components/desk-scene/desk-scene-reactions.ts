import {
  AnimationAction, AnimationClip, AnimationMixer, Bone, Box3, BoxGeometry, Camera, Group, KeyframeTrack, LoopOnce, LoopRepeat,
  Matrix4, Mesh, MeshBasicMaterial, Object3D, Quaternion, Raycaster, SkinnedMesh, SphereGeometry, Vector2, Vector3,
} from 'three';

/** Where each part sits on the exported timeline, in seconds. Matches hi.py. */
const FPS = 24;
const LOOP = 19;
const SEATED = { start: 480 / FPS, length: 4.6, fadeIn: 0.4, fadeOut: 0.3, bubbleAt: 0.75, bubbleFor: 2.7 };
const STANDING = { start: 610 / FPS, length: 3.6, fadeIn: 0.55, fadeOut: 0.6, bubbleAt: 0.4, bubbleFor: 2.6 };
/** Parts of the loop where each greeting can start. Between them she is sitting down or getting up. */
const isSeated = (t: number) => t < 5.65 || t > 17.2;
const isStanding = (t: number) => t > 6.9 && t < 16;
/** While the pink note is in her hand it has to follow the hand. */
const holdsNote = (t: number) => t > 10.05 && t < 12.25;
const DOG_SECONDS = 5.2;

type Greeting = typeof SEATED;
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const plainName = (name: string) => name.replace(/_\d+$/, '');

export interface Reactions {
  update(delta: number): void;
  resize(): void;
  sayHi(): void;
  wakeDog(): void;
  hit(x: number, y: number): 'person' | 'dog' | null;
  dispose(): void;
}

export function createReactions(options: {
  model: Group; clip: AnimationClip; camera: Camera; container: HTMLElement; screenRight: Vector3; light: boolean; canAnimate: () => boolean;
}): Reactions {
  const { model, clip, camera, container, screenRight, light, canAnimate } = options;
  model.updateMatrixWorld(true);

  // ---- find the parts
  const skinned = (name: string) => {
    let found: SkinnedMesh | undefined;
    model.traverse((o) => { if ((o as SkinnedMesh).isSkinnedMesh && plainName(o.name) === name) found = o as SkinnedMesh; });
    if (!found) throw new Error(`Desk scene: ${name} is missing`);
    return found;
  };
  const woman = skinned('Mesh_WomanRig');
  const dog = skinned('Mesh_DogRig');
  const bone = (mesh: SkinnedMesh, name: string): Bone => {
    const found = mesh.skeleton.bones.find((b) => plainName(b.name) === name);
    if (!found) throw new Error(`Desk scene: bone ${name} is missing`);
    return found;
  };
  const node = (name: string): Object3D => {
    const found = model.getObjectByName(name);
    if (!found) throw new Error(`Desk scene: ${name} is missing`);
    return found;
  };
  const head = bone(woman, 'head');
  const hips = bone(woman, 'hips');
  const hand = bone(woman, 'handR');
  const dogHead = bone(dog, 'head');
  const note = node('Mesh_Note');

  // ---- split the exported timeline: her loop, everything around her, and the two greetings
  const personNodes = new Set<string>(woman.skeleton.bones.map((b) => b.name));
  const clipNode = (track: KeyframeTrack) => track.name.slice(0, track.name.lastIndexOf('.'));
  const isBody = (track: KeyframeTrack) => personNodes.has(clipNode(track)) || /Woman/.test(clipNode(track));
  const isPerson = (track: KeyframeTrack) => isBody(track) || /CTRL_|Note/.test(clipNode(track));
  const sample = (track: KeyframeTrack, time: number): number[] =>
    Array.from((track as unknown as { createInterpolant(): { evaluate(t: number): ArrayLike<number> } }).createInterpolant().evaluate(time));
  const make = (track: KeyframeTrack, times: number[], values: number[]): KeyframeTrack => {
    const Track = track.constructor as new (n: string, t: number[], v: number[]) => KeyframeTrack;
    return new Track(track.name, times, values);
  };
  const cut = (track: KeyframeTrack, start: number, length: number) => {
    const interpolant = (track as unknown as { createInterpolant(): { evaluate(t: number): ArrayLike<number> } }).createInterpolant();
    const times: number[] = [];
    const values: number[] = [];
    const count = Math.round(length * FPS);
    for (let i = 0; i <= count; i += 1) {
      times.push(i / FPS);
      values.push(...Array.from(interpolant.evaluate(start + i / FPS)));
    }
    return make(track, times, values);
  };
  const loopPart = (track: KeyframeTrack) => {
    const size = track.getValueSize();
    const times: number[] = [];
    const values: number[] = [];
    track.times.forEach((time, i) => {
      if (time >= LOOP - 1e-4) return;
      times.push(time);
      values.push(...Array.from(track.values.slice(i * size, (i + 1) * size)));
    });
    times.push(LOOP);
    values.push(...sample(track, LOOP));
    return make(track, times, values);
  };
  const personTracks = clip.tracks.filter(isPerson);
  const lifeTracks = personTracks.map(loopPart);
  const seatedTracks = personTracks.map((t) => cut(t, SEATED.start, SEATED.length));
  const standingTracks = personTracks.map((t) => (isBody(t) ? cut(t, STANDING.start, STANDING.length) : t));

  const mixer = new AnimationMixer(model);
  const around = mixer.clipAction(new AnimationClip('around', LOOP, clip.tracks.filter((t) => !isPerson(t)).map(loopPart)));
  const life = mixer.clipAction(new AnimationClip('life', LOOP, lifeTracks));
  around.setLoop(LoopRepeat, Infinity).play();
  life.setLoop(LoopRepeat, Infinity).play();
  mixer.setTime(0);

  // ---- greeting
  let pending = false;
  let greeting: { kind: Greeting; action: AnimationAction; clip: AnimationClip; clock: number } | null = null;
  let noteInHand: Matrix4 | null = null;

  const startGreeting = (kind: Greeting) => {
    const now = life.time;
    model.updateMatrixWorld(true);
    // She stays where she is: keep her place on the floor, and hold everything the greeting does not move.
    const place = hips.getWorldPosition(new Vector3());
    const tracks = (kind === SEATED ? seatedTracks : standingTracks).map((track, i) => {
      const moves = kind === SEATED ? !/Note/.test(track.name) : isBody(track);
      if (!moves) return make(track, [0], sample(lifeTracks[i], now));
      if (kind === STANDING && clipNode(track) === hips.name && track.name.endsWith('.position')) {
        const start = new Vector3().fromArray(track.values, 0).applyMatrix4(hips.parent!.matrixWorld);
        const local = hips.parent!.worldToLocal(new Vector3(place.x, start.y, place.z));
        return make(track, [0], local.toArray());
      }
      return track;
    });
    const greetClip = new AnimationClip('greet', kind.length, tracks);
    const action = mixer.clipAction(greetClip);
    action.setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.setEffectiveWeight(0).play();
    noteInHand = kind === STANDING && holdsNote(now)
      ? hand.matrixWorld.clone().invert().multiply(note.matrixWorld) : null;
    life.paused = true;
    greeting = { kind, action, clip: greetClip, clock: 0 };
    pending = false;
  };

  const endGreeting = () => {
    if (!greeting) return;
    greeting.action.stop();
    mixer.uncacheAction(greeting.clip);
    mixer.uncacheClip(greeting.clip);
    greeting = null;
    noteInHand = null;
    life.paused = false;
    life.setEffectiveWeight(1);
  };

  // ---- overlay for the bubble and the zzz
  const layer = document.createElement('div');
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  const madeRelative = getComputedStyle(container).position === 'static';
  if (madeRelative) container.style.position = 'relative';
  container.appendChild(layer);

  const bubble = document.createElement('div');
  bubble.setAttribute('role', 'status');
  bubble.style.cssText =
    'position:absolute;left:0;top:0;opacity:0;transform-origin:14% 118%;transition:opacity .18s ease,scale .32s cubic-bezier(.3,1.6,.5,1);' +
    'scale:.4;padding:.5em .85em;border-radius:1.1em;font-weight:600;line-height:1.2;white-space:nowrap;' +
    `background:${light ? '#5b34a8' : '#fff'};color:${light ? '#fff' : '#1b1140'};box-shadow:${light ? '0 4px 20px rgba(122,63,92,.28)' : '0 6px 18px rgba(2,6,28,.35)'};`;
  const words = document.createElement('span');
  const tail = document.createElement('span');
  tail.style.cssText = 'position:absolute;left:1em;bottom:-.42em;width:.95em;height:.95em;background:inherit;border-radius:0 0 .25em 0;transform:skewX(28deg) rotate(45deg);z-index:-1;';
  bubble.append(words, tail);
  bubble.style.isolation = 'isolate';
  layer.appendChild(bubble);

  const timers = new Set<number>();
  const later = (run: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.delete(id); run(); }, ms);
    timers.add(id);
  };
  let bubbleLeft = 0;
  const toScreen = (world: Vector3) => {
    const p = world.project(camera);
    return { x: ((p.x + 1) / 2) * container.clientWidth, y: ((1 - p.y) / 2) * container.clientHeight };
  };
  const unit = () => Math.min(container.clientWidth, container.clientHeight);
  const placeBubble = () => {
    const at = head.getWorldPosition(new Vector3());
    at.y += 0.36;
    at.addScaledVector(screenRight, 0.1);
    const p = toScreen(at);
    const x = Math.max(4, Math.min(container.clientWidth - bubble.offsetWidth - 4, p.x));
    const y = Math.max(4, p.y - bubble.offsetHeight);
    bubble.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  };
  const showBubble = (seconds: number) => {
    words.textContent = 'Hi! 👋';
    bubbleLeft = seconds;
    placeBubble();
    bubble.style.opacity = '1';
    bubble.style.scale = '1';
  };
  const hideBubble = () => {
    bubbleLeft = 0;
    bubble.style.opacity = '0';
    bubble.style.scale = '.4';
    // Empty the words only after the bubble has faded out.
    later(() => { if (bubbleLeft <= 0) words.textContent = ''; }, 350);
  };
  const sizeText = () => { bubble.style.fontSize = `${Math.max(15, Math.min(24, unit() * 0.036)).toFixed(1)}px`; };
  sizeText();

  const letterZ = (index: number, still: boolean) => {
    const z = document.createElement('span');
    z.textContent = 'z';
    z.setAttribute('aria-hidden', 'true');
    const size = Math.max(19, unit() * 0.042) * (0.8 + (index % 3) * 0.25);
    const at = dogHead.getWorldPosition(new Vector3());
    at.y += 0.13;
    const p = toScreen(at);
    z.style.cssText = `position:absolute;left:${p.x.toFixed(1)}px;top:${(p.y - size).toFixed(1)}px;font-size:${size.toFixed(1)}px;font-weight:700;line-height:1;color:${light ? '#6b3fb5' : '#ffd9c7'};text-shadow:${light ? 'none' : '0 2px 8px rgba(2,6,28,.6)'};opacity:0;`;
    layer.appendChild(z);
    const rise = unit() * 0.2;
    if (still) {
      z.style.opacity = '1';
      z.style.transform = `translate(${index * size * 0.7}px,${-index * size * 0.7}px)`;
      later(() => z.remove(), 3000);
      return;
    }
    const sway = unit() * 0.022;
    const frames = [0, 0.2, 0.45, 0.7, 1].map((k) => ({
      offset: k,
      opacity: k === 0 || k === 1 ? 0 : 1,
      transform: `translate(${(rise * 0.42 * k + sway * Math.sin(k * 9)).toFixed(1)}px,${(-rise * k).toFixed(1)}px) rotate(${(12 * Math.sin(k * 7)).toFixed(0)}deg) scale(${(0.6 + 0.6 * k).toFixed(2)})`,
    }));
    z.animate(frames, { duration: 2200, easing: 'linear', fill: 'both' }).onfinish = () => z.remove();
  };

  // ---- the dog keeps sleeping: the head lifts a little and sinks again
  let dogClock = -1;
  let dogLetters = 0;
  const dogRest = new Quaternion();
  let dogMoved = false;
  const nodDog = (delta: number) => {
    if (dogClock < 0) return;
    dogClock += delta;
    while (dogLetters < 9 && dogClock > 0.1 + dogLetters * 0.36) { letterZ(dogLetters, false); dogLetters += 1; }
    if (dogClock >= DOG_SECONDS) { dogClock = -1; return; }
    const strength = smooth(dogClock / 0.5) * smooth((DOG_SECONDS - dogClock) / 0.6);
    const angle = -0.2 * strength * (0.5 - 0.5 * Math.cos((dogClock * Math.PI * 2) / 1.7));
    dogRest.copy(dogHead.quaternion);
    dogMoved = true;
    const parent = dogHead.parent!.getWorldQuaternion(new Quaternion());
    const turn = new Quaternion().setFromAxisAngle(screenRight, angle);
    const roll = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.06 * strength * Math.sin((dogClock * Math.PI * 2) / 3.4));
    dogHead.quaternion.premultiply(parent.clone().invert().multiply(roll.multiply(turn)).multiply(parent));
  };

  // ---- simple shapes for clicks, so a touch does not have to be exact
  const invisible = new MeshBasicMaterial();
  const targets: Mesh[] = [];
  const addTarget = (parent: Object3D, kind: 'person' | 'dog', geometry: SphereGeometry | BoxGeometry, local: Vector3) => {
    const mesh = new Mesh(geometry, invisible);
    mesh.visible = false;
    mesh.position.copy(local);
    mesh.userData.kind = kind;
    parent.add(mesh);
    targets.push(mesh);
  };
  const along = (y: number) => new Vector3(0, y, 0);
  const ball = (radius: number) => new SphereGeometry(radius, 12, 8);
  addTarget(head, 'person', ball(0.22), along(0.12));
  addTarget(bone(woman, 'chest'), 'person', ball(0.2), along(0.02));
  addTarget(hips, 'person', ball(0.19), along(0.02));
  for (const side of ['L', 'R']) {
    addTarget(bone(woman, `thigh${side}`), 'person', ball(0.13), along(0.12));
    addTarget(bone(woman, `thigh${side}`), 'person', ball(0.13), along(0.32));
    addTarget(bone(woman, `shin${side}`), 'person', ball(0.12), along(0.18));
    addTarget(bone(woman, `foot${side}`), 'person', ball(0.12), along(0.06));
    addTarget(bone(woman, `forearm${side}`), 'person', ball(0.09), along(0.12));
  }
  const chair = node('CTRL_Chair');
  const chairAt = chair.getWorldPosition(new Vector3());
  addTarget(chair, 'person', ball(0.34), chair.worldToLocal(chairAt.clone().setY(0.6)));
  addTarget(chair, 'person', ball(0.24), chair.worldToLocal(chairAt.clone().setY(0.18)));
  dog.computeBoundingBox();
  const dogBox = new Box3().copy(dog.boundingBox!).applyMatrix4(dog.matrixWorld);
  const dogSize = dogBox.getSize(new Vector3());
  addTarget(model, 'dog', new BoxGeometry(dogSize.x, dogSize.y, dogSize.z), model.worldToLocal(dogBox.getCenter(new Vector3())));

  const raycaster = new Raycaster();
  const pointer = new Vector2();

  return {
    update(delta) {
      if (dogMoved) { dogHead.quaternion.copy(dogRest); dogMoved = false; }
      if (pending) {
        if (isSeated(life.time)) startGreeting(SEATED);
        else if (isStanding(life.time)) startGreeting(STANDING);
      }
      // If she is halfway into the chair, let her finish a little faster first.
      life.timeScale = pending ? 1.5 : 1;
      if (greeting) {
        const { kind, action } = greeting;
        const before = greeting.clock;
        greeting.clock += delta;
        const weight = smooth(greeting.clock / kind.fadeIn) * smooth((kind.length - greeting.clock) / kind.fadeOut);
        action.setEffectiveWeight(weight);
        life.setEffectiveWeight(1 - weight);
        if (before < kind.bubbleAt && greeting.clock >= kind.bubbleAt) showBubble(kind.bubbleFor);
        if (greeting.clock >= kind.length) endGreeting();
      }
      mixer.update(delta);
      model.updateMatrixWorld(true);
      if (noteInHand) {
        const local = note.parent!.matrixWorld.clone().invert().multiply(hand.matrixWorld).multiply(noteInHand);
        local.decompose(note.position, note.quaternion, note.scale);
      }
      nodDog(delta);
      if (bubbleLeft > 0) {
        bubbleLeft -= delta;
        if (bubbleLeft <= 0) hideBubble(); else placeBubble();
      }
    },
    resize() {
      sizeText();
      if (bubbleLeft > 0) placeBubble();
    },
    sayHi() {
      if (!canAnimate()) {
        if (bubbleLeft > 0) return;
        showBubble(3);
        later(hideBubble, 3000);
      } else if (!greeting) {
        pending = true;
      }
    },
    wakeDog() {
      if (!canAnimate()) {
        if (!layer.querySelector('[aria-hidden]')) for (let i = 0; i < 3; i += 1) letterZ(i, true);
      } else if (dogClock < 0) {
        dogClock = 0;
        dogLetters = 0;
      }
    },
    hit(x, y) {
      pointer.set((x / container.clientWidth) * 2 - 1, 1 - (y / container.clientHeight) * 2);
      raycaster.setFromCamera(pointer, camera);
      const [first] = raycaster.intersectObjects(targets, false);
      return first ? (first.object.userData.kind as 'person' | 'dog') : null;
    },
    dispose() {
      timers.forEach((id) => window.clearTimeout(id));
      layer.remove();
      if (madeRelative) container.style.position = '';
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      invisible.dispose();
    },
  };
}
