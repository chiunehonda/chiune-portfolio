import {
  AgXToneMapping, Box3, Color, DirectionalLight, DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

type Triple = [number, number, number];
export type ModelName = "subc" | "star" | "echo" | "solar" | "arm";
type StageName = ModelName | "hero";

const { clamp, lerp } = MathUtils;
const ramp = (value: number, from: number, to: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

// Finishes are illustrative: the exported CAD carries geometry only. [colour, metalness, roughness]
export const finish = {
  plate: ["#aeb6b5", 0.85, 0.42],
  steel: ["#6d7473", 0.95, 0.32],
  dark: ["#2b302f", 0.7, 0.45],
  bright: ["#d3d6d3", 1, 0.22],
  tan: ["#b7a188", 0.05, 0.62],
  board: ["#3f6a58", 0.2, 0.55],
  gold: ["#c79f52", 1, 0.3],
  print: ["#dedbd2", 0, 0.62],
  mark: ["#f4f4f4", 0.3, 0.4],
} as const;
type Finish = keyof typeof finish;

interface ModelSpec {
  file: string;
  /** Direction from the model to the camera. */
  dir: Triple;
  look: (index: number) => Finish;
  /** How far each solid travels, in model millimetres, when the assembly opens. */
  move: (index: number, centre: Vector3) => Triple;
}

export const models: Record<ModelName, ModelSpec> = {
  subc: {
    file: "subc-drivetrain-assembly",
    dir: [1.35, 0.75, 1.5],
    look: (i) => (i === 8 ? "mark" : [5, 6, 7].includes(i) ? "plate" : [2, 3].includes(i) ? "dark" : [4, 9, 15].includes(i) ? "bright" : "steel"),
    move(i, c) {
      if (i === 8) return [0, -95, 0];
      if (i === 5) return [-150, 0, 0];
      if (i === 6) return [150, 0, 0];
      if (i === 7) return [0, 0, -105];
      if (c.z > 95 && Math.abs(c.x) > 50) return [Math.sign(c.x) * 92, 0, 0];
      if (c.z > 90) return [c.x < -10 ? -42 : c.x > 10 ? 42 : 0, 0, 0];
      if (i === 3) return [0, 0, -14];
      if ([4, 15, 73].includes(i)) return [0, 0, -150];
      return [0, 0, c.z < 40 ? -62 : -6];
    },
  },
  star: {
    file: "star-nex10-sma-adapter",
    dir: [1.1, 0.42, 1.5],
    look: (i) => (["bright", "plate", "gold", "bright", "gold"] as const)[i] ?? "steel",
    move: (i) => [0, [11, 3.5, -1.5, -6, -13][i] ?? 0, 0],
  },
  echo: {
    file: "sonous-echo-node",
    dir: [1.05, 0.62, 1.55],
    look: (i) => ([0, 1, 3].includes(i) ? "tan" : i === 2 ? "dark" : [4, 6, 12].includes(i) ? "board" : i < 15 ? "steel" : "bright"),
    move(i, c) {
      if (i === 3) return [85, 0, 0];
      if (c.x > 95) return [125, 0, 0];
      if (i === 2) return [0, 0, 215];
      if (i === 1) return [0, 0, 150];
      if (i === 0) return [0, 0, -20];
      if (c.z > 30 && i > 14) return [0, 0, 250];
      return [0, 0, 28 + (c.z + 33) * 1.15];
    },
  },
  solar: {
    file: "solar-front-d1-twin-plates",
    dir: [0.75, 0.6, 1.6],
    look: (i) => ([0, 4].includes(i) ? "plate" : i >= 8 ? "dark" : "gold"),
    move: (i) => [0, 0, i === 0 ? 48 : i === 4 ? -48 : i < 4 ? 82 : i < 8 ? -82 : 0],
  },
  arm: {
    file: "so101-arm",
    dir: [1.5, 0.5, 0.75],
    look: (i) => (i === 0 ? "board" : i === 9 || i === 10 ? "dark" : i < 9 || i === 23 ? "print" : i < 17 ? "dark" : "steel"),
    // Groups from the base to the jaw: board, base, holders and links, then servos 1 to 6, then cables.
    move: (i) => ([[0, -38, -25], [0, -38, 0], [0, 0, 0], [0, 41, -11], [0, 82, -11], [0, -16, 0], [0, 8, 25], [0, 82, 22], [0, 82, 47], [0, 82, 82], [0, 105, 82], [30, -16, 0], [30, 8, 25], [30, 41, -25], [30, 82, 22], [33, 82, 47], [33, 82, 82], [0, 0, 0], [0, 41, -11], [0, 82, -11], [0, 82, 47], [0, 82, 47], [0, 82, 47], [0, -38, -14], [0, -16, 0]] as Triple[])[i] ?? [0, 0, 0],
  },
};

// Where each object sits in the frame: x and y as a fraction of the view, then size. Yaw runs start to end.
const frames: Record<StageName, { wide: Triple; tall: Triple; yaw: [number, number]; ground: string }> = {
  hero: { wide: [0.7, 0.4, 1.02], tall: [0.56, 0.4, 1.3], yaw: [0.38, 0.1], ground: "#0a0a0a" },
  subc: { wide: [0.4, 0.54, 0.9], tall: [0.53, 0.3, 0.72], yaw: [0.1, 0.5], ground: "#0a0a0a" },
  star: { wide: [0.55, 0.53, 0.66], tall: [0.62, 0.305, 0.45], yaw: [-0.5, 0.9], ground: "#0a0a0a" },
  echo: { wide: [0.36, 0.58, 0.92], tall: [0.5, 0.36, 0.95], yaw: [-0.15, 0.55], ground: "#0a0a0a" },
  arm: { wide: [0.4, 0.54, 0.9], tall: [0.5, 0.36, 0.9], yaw: [-0.2, 0.5], ground: "#0a0a0a" },
  solar: { wide: [0.35, 0.56, 0.84], tall: [0.5, 0.37, 1.05], yaw: [-0.5, 0.5], ground: "#0a0a0a" },
};

interface Part { object: Mesh; home: Vector3; travel: Vector3; centre: Vector3; tint?: Color }
export interface Loaded { holder: Group; parts: Part[]; closed: number; opened: number; openCentre: Vector3; dir: Vector3 }

const up = new Vector3(0, 1, 0);
const plain = new Color(finish.plate[0]);

/** The same kind of studio as the rendered films: a dark room with a few soft boxes for the metal to reflect. */
function studio() {
  const room = new Scene();
  room.background = new Color("#0b0c0d");
  const panel = (w: number, h: number, at: Triple, colour: string, power: number) => {
    const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(power), side: DoubleSide }));
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(5, 4, [4, 7, 4], "#fff1df", 9);
  panel(12, 3, [-1, 8, -7], "#ffffff", 9);
  panel(2, 9, [-9, 3, -1], "#dfe9ff", 9);
  panel(2, 9, [9, 2, -3], "#fff1df", 9);
  panel(7, 6, [-7, 3, 9], "#e8efff", 3.2);
  panel(6, 3, [5, 1, 10], "#fff6ea", 2.4);
  panel(20, 20, [0, -7, 0], "#ffffff", 0.05);
  return room;
}

export function light(gl: WebGLRenderer, scene: Scene) {
  const pmrem = new PMREMGenerator(gl), room = studio();
  scene.environment = pmrem.fromScene(room, 0.015).texture;
  room.traverse((object) => { if (object instanceof Mesh) { object.geometry.dispose(); (object.material as MeshBasicMaterial).dispose(); } });
  pmrem.dispose();
  const key = new DirectionalLight("#fff3e6", 1.6);
  key.position.set(3, 5, 4);
  scene.add(key);
}

/** Loads one CAD model, gives its solids a finish, and works out where each one travels when it opens. */
export async function loadModel(name: ModelName): Promise<Loaded> {
  const spec = models[name];
  const model = (await new GLTFLoader().loadAsync(`/media/models/${spec.file}.glb`)).scene;
  const box = new Box3().setFromObject(model);
  const middle = box.getCenter(new Vector3());
  const openBox = new Box3();
  const parts: Part[] = [];
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const index = parts.length;
    const bounds = new Box3().setFromObject(object);
    const centre = bounds.getCenter(new Vector3()).sub(middle);
    const travel = new Vector3(...spec.move(index, centre));
    const look = spec.look(index);
    const [color, metalness, roughness] = finish[look];
    object.material = new MeshStandardMaterial({ color, metalness, roughness });
    parts.push({ object, home: object.position.clone(), travel, centre, tint: look === "mark" ? new Color(color) : undefined });
    openBox.union(bounds.translate(travel));
  });
  const holder = new Group();
  model.position.copy(middle).negate();
  holder.add(model);
  return {
    holder, parts,
    closed: box.getSize(new Vector3()).length() / 2,
    opened: openBox.getSize(new Vector3()).length() / 2,
    openCentre: openBox.getCenter(new Vector3()).sub(middle),
    dir: new Vector3(...spec.dir).normalize(),
  };
}

/** Moves the solids between assembled (0) and exploded (1). */
export function pose(loaded: Loaded, open: number) {
  for (const part of loaded.parts) {
    part.object.position.copy(part.home).addScaledVector(part.travel, open);
    if (part.tint) (part.object.material as MeshStandardMaterial).color.lerpColors(plain, part.tint, ramp(open, 0.05, 0.6));
  }
}

export function discard(loaded: Loaded) {
  for (const { object } of loaded.parts) {
    object.geometry.dispose();
    (object.material as MeshStandardMaterial).dispose();
  }
}

/** Drives every `[data-stage]` section under `root` from one fixed canvas. Returns a cleanup function. */
export function startStages(root: HTMLElement, host: HTMLElement): () => void {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const events = new AbortController();
  const on = { signal: events.signal };
  // Same condition as the stacked layout in site.css.
  const narrow = matchMedia("(max-width:760px),(max-width:1100px) and (orientation:portrait)");
  let dirty = true;
  let frame = 0;

  let gl: WebGLRenderer | undefined;
  try {
    gl = new WebGLRenderer({ antialias: true });
    host.appendChild(gl.domElement);
  } catch {
    root.classList.add("no-gl");
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 10000);
  if (gl) {
    gl.toneMapping = AgXToneMapping;
    gl.toneMappingExposure = 1.25;
    gl.setScissorTest(true);
    gl.autoClear = false;
    light(gl, scene);
  }

  const ready: Partial<Record<ModelName, Loaded>> = {};
  const requested = new Set<ModelName>();
  const load = async (name: ModelName) => {
    if (!gl || requested.has(name)) return;
    requested.add(name);
    try {
      const loaded = await loadModel(name);
      if (events.signal.aborted) return;
      loaded.holder.visible = false;
      scene.add(loaded.holder);
      ready[name] = loaded;
      dirty = true;
    } catch {
      // The section's text, photos, and case study link still stand on their own.
      root.querySelectorAll(`[data-model="${name}"]`).forEach((stage) => stage.classList.add("no-model"));
    }
  };

  const stages = [...root.querySelectorAll<HTMLElement>("[data-stage]")].map((element) => {
    const stage = {
      element,
      key: element.dataset.stage as StageName,
      model: element.dataset.model as ModelName,
      pin: element.querySelector<HTMLElement>(".pin")!,
      range: element.querySelector<HTMLInputElement>("input[type=range]"),
      panel: element.querySelector<HTMLElement>(".panel"),
      tag: element.querySelector<HTMLElement>(".tag"),
      photo: element.querySelector<HTMLElement>(".bleed"),
      open: 0, yaw: 0, pitch: 0,
      hand: null as { value: number; y: number } | null,
    };
    const { pin, range } = stage;
    range?.addEventListener("input", () => {
      stage.hand = { value: Number(range.value) / 100, y: scrollY };
      dirty = true;
    }, on);
    let last: [number, number] | null = null;
    pin.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target as Element).closest(".panel,.explode")) return;
      last = [event.clientX, event.clientY];
      pin.setPointerCapture(event.pointerId);
      pin.classList.add("held");
    }, on);
    pin.addEventListener("pointermove", (event) => {
      if (!last) return;
      stage.yaw += (event.clientX - last[0]) * 0.008;
      if (event.pointerType === "mouse") stage.pitch = clamp(stage.pitch + (event.clientY - last[1]) * 0.005, -0.7, 0.7);
      last = [event.clientX, event.clientY];
      dirty = true;
    }, on);
    const release = () => { last = null; pin.classList.remove("held"); };
    pin.addEventListener("pointerup", release, on);
    pin.addEventListener("pointercancel", release, on);
    return stage;
  });

  const view = new Vector3();
  const aim = new Vector3();
  const point = new Vector3();

  const draw = () => {
    const W = innerWidth;
    const H = innerHeight;
    const tall = narrow.matches;
    let moving = false;
    if (gl) {
      gl.setScissor(0, 0, W, H);
      gl.setClearColor(frames.hero.ground);
      gl.clear();
    }
    for (const stage of stages) {
      const rect = stage.element.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= H * 1.6) continue;
      void load(stage.model);
      if (rect.top >= H) continue;

      const progress = clamp(-rect.top / Math.max(1, rect.height - H), 0, 1);
      const photo = stage.photo;
      if (stage.hand && !still && Math.abs(scrollY - stage.hand.y) > 60) stage.hand = null;
      const goal = stage.hand ? stage.hand.value
        : still || stage.key === "hero" ? 0
        : ramp(progress, stage.key === "subc" ? 0.36 : 0.12, stage.key === "subc" ? 0.8 : 0.72);
      const gap = goal - stage.open;
      stage.open = still || Math.abs(gap) < 0.0008 ? goal : stage.open + gap * 0.14;
      if (stage.open !== goal) moving = true;
      if (stage.range && !stage.hand) stage.range.value = String(stage.open * 100);
      stage.panel?.classList.toggle("is-shown", still || rect.top < H * 0.45);

      const loaded = ready[stage.model];
      if (photo) {
        // Keep the photograph until there is a model to reveal behind it.
        const gone = !loaded ? 0 : stage.hand ? 1 : still ? 0 : ramp(progress, 0.16, 0.4);
        photo.style.opacity = String(1 - gone);
        stage.element.classList.toggle("cad", gone > 0.5);
      }

      const pin = stage.pin.getBoundingClientRect();
      const from = Math.max(0, pin.top);
      const to = Math.min(H, pin.bottom);
      if (!gl || to <= from) continue;
      const { width, height } = pin;
      const spec = frames[stage.key];
      gl.setViewport(0, H - pin.bottom, width, height);
      gl.setScissor(0, H - to, width, to - from);
      gl.setClearColor(spec.ground);
      gl.clear();
      if (!loaded) continue;

      pose(loaded, stage.open);
      const [x, y, size] = tall ? spec.tall : spec.wide;
      const radius = lerp(loaded.closed, loaded.opened, stage.open);
      const span = Math.min(1, (width / height) * (tall ? 1 : 0.72));
      const distance = radius / Math.sin((camera.fov * Math.PI) / 360) / (size * span * 1.28);
      camera.aspect = width / height;
      camera.near = radius * 0.05;
      camera.far = distance + radius * 6;
      camera.setViewOffset(width, height, (0.5 - x) * width, (0.5 - y) * height, width, height);
      view.copy(loaded.dir).applyAxisAngle(up, -(lerp(...spec.yaw, still ? 0.5 : progress) + stage.yaw));
      view.y = clamp(view.y + stage.pitch, -0.95, 0.95);
      view.normalize();
      aim.copy(loaded.openCentre).multiplyScalar(stage.open);
      camera.position.copy(aim).addScaledVector(view, distance);
      camera.lookAt(aim);
      camera.updateMatrixWorld();
      loaded.holder.visible = true;
      gl.render(scene, camera);
      loaded.holder.visible = false;

      const tagged = stage.tag && loaded.parts[Number(stage.tag.dataset.part)];
      if (stage.tag && tagged) {
        point.copy(tagged.centre).addScaledVector(tagged.travel, stage.open);
        point.x += 40; point.y -= 8; point.z += 90;
        point.project(camera);
        stage.tag.style.opacity = String(ramp(stage.open, 0.55, 0.9));
        stage.tag.style.transform = `translate(${((point.x + 1) / 2) * width}px, ${((1 - point.y) / 2) * height}px)`;
      }
    }
    return moving;
  };

  const resize = () => {
    gl?.setPixelRatio(Math.min(devicePixelRatio, innerWidth <= 760 ? 1.75 : 2));
    gl?.setSize(innerWidth, innerHeight, false);
    dirty = true;
  };
  addEventListener("resize", resize, on);
  addEventListener("scroll", () => { dirty = true; }, { ...on, passive: true });
  resize();
  const tick = () => {
    if (dirty) dirty = draw();
    frame = requestAnimationFrame(tick);
  };
  tick();

  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    Object.values(ready).forEach(discard);
    scene.environment?.dispose();
    gl?.dispose();
    gl?.forceContextLoss();
    gl?.domElement.remove();
  };
}
