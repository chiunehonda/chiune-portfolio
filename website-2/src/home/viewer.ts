import { AgXToneMapping, MathUtils, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { discard, light, loadModel, pose, type Loaded, type ModelName } from "./stages";

const up = new Vector3(0, 1, 0);
/** How much of the frame each model fills. Tall ones need more room. */
const fill: Record<ModelName, number> = { subc: 1.4, star: 1.08, echo: 1.45, solar: 1.6, arm: 1.5 };

/** A model to turn by hand and take apart with the slider. Draws only when something changes. Returns a cleanup function. */
export function startViewer(box: HTMLElement, name: ModelName): () => void {
  const events = new AbortController(), on = { signal: events.signal };
  const range = box.querySelector<HTMLInputElement>("input")!, stage = box.querySelector<HTMLElement>(".turn")!;
  const fail = () => box.classList.add("failed");
  let gl: WebGLRenderer;
  try { gl = new WebGLRenderer({ antialias: true }); } catch { fail(); return () => {}; }
  stage.prepend(gl.domElement);
  gl.toneMapping = AgXToneMapping;
  gl.toneMappingExposure = 1.25;
  gl.setClearColor("#0a0a0a");
  // It only draws when something changes, so ordinary screens can afford finer edges too.
  gl.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2));
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.1, 10000);
  light(gl, scene);

  let loaded: Loaded | undefined, frame = 0, yaw = 0.2, pitch = 0;
  const view = new Vector3(), aim = new Vector3();
  const draw = () => {
    frame = 0;
    const { clientWidth: width, clientHeight: height } = stage;
    if (!loaded || !width || !height) return;
    const open = Number(range.value) / 100, radius = MathUtils.lerp(loaded.closed, loaded.opened, open);
    pose(loaded, open);
    const distance = radius / Math.sin((camera.fov * Math.PI) / 360) / (Math.min(1, (width / height) * 0.8) * fill[name]);
    camera.aspect = width / height;
    camera.near = radius * 0.05;
    camera.far = distance + radius * 6;
    camera.updateProjectionMatrix();
    view.copy(loaded.dir).applyAxisAngle(up, -yaw);
    view.y = MathUtils.clamp(view.y + pitch, -0.95, 0.95);
    aim.copy(loaded.openCentre).multiplyScalar(open);
    camera.position.copy(aim).addScaledVector(view.normalize(), distance);
    camera.lookAt(aim);
    gl.render(scene, camera);
  };
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };

  let last: [number, number] | null = null;
  stage.addEventListener("pointerdown", (event) => { if (event.button === 0) { last = [event.clientX, event.clientY]; stage.setPointerCapture(event.pointerId); } }, on);
  stage.addEventListener("pointermove", (event) => {
    if (!last) return;
    yaw += (event.clientX - last[0]) * 0.008;
    if (event.pointerType === "mouse") pitch = MathUtils.clamp(pitch + (event.clientY - last[1]) * 0.005, -1.2, 1.2);
    last = [event.clientX, event.clientY];
    ask();
  }, on);
  const release = () => { last = null; };
  stage.addEventListener("pointerup", release, on);
  stage.addEventListener("pointercancel", release, on);
  stage.addEventListener("keydown", (event) => {
    const turn = { ArrowLeft: -0.15, ArrowRight: 0.15 }[event.key];
    if (turn) { event.preventDefault(); yaw += turn; ask(); }
  }, on);
  range.addEventListener("input", ask, on);
  const size = new ResizeObserver(() => { gl.setSize(stage.clientWidth, stage.clientHeight, false); draw(); });
  size.observe(stage);

  loadModel(name).then((model) => {
    if (events.signal.aborted) { discard(model); return; }
    loaded = model;
    scene.add(model.holder);
    box.classList.add("ready");
    ask();
  }).catch(fail);

  return () => {
    events.abort();
    size.disconnect();
    cancelAnimationFrame(frame);
    if (loaded) discard(loaded);
    scene.environment?.dispose();
    gl.dispose();
    gl.forceContextLoss();
    gl.domElement.remove();
  };
}
