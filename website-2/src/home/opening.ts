import { projects } from "./projects";
import { work, away, filmUrl, touch } from "./work";

// Order matches the page. The window flips through them and lands on the first.
// film = rendered from the real CAD, clip = real footage, photo = photograph.
const every = [
  ["subc", "SUBC drivetrain", "Submarine gearbox", "50% 50%", "film"],
  ["star", "RF adapter", "Star Solutions internship", "50% 50%", "film"],
  ["echo", "Sonous Echo", "Drone sensing by sound", "30% 50%", "photo"],
  ["solar", "Suspension rocker", "UBC Solar", "50% 50%", "film"],
  ["arm", "Robot arm", "SO-101 build", "42% 50%", "clip"],
  ["sparky", "Sparky Scout", "Campus guide robot", "50% 50%", "clip"],
  ["maglev", "MagLev", "Levitating device", "31% 50%", "clip"],
  ["v6", "V6 engine", "CAD assembly", "50% 50%", "photo"],
  ["radiator", "Radiator", "Heat transfer study", "50% 50%", "photo"],
  ["hydro", "Hydro generator", "Turbine prototype", "50% 50%", "photo"],
  ["apsc", "APSC 101", "Study system", "50% 0%", "photo"],
] as const;
const shots = every.filter(([id]) => projects.some((p) => p.id === id));
// How long each project stays. The same for all of them.
const HOLD = 3200, WIPE = 700;
const FIRST = 0;
const OPEN_EASE = "cubic-bezier(.76,0,.24,1)";
const SETTLE = "cubic-bezier(.22,1,.36,1)";

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = $("#site"), open = $(".open"), scene = $("#scene"), ground = $("#ground"), shade = $(".shade"), h1 = $("#name"), foot = $(".foot"), contents = $("#contents"), pause = $("#pause"), mark = $(".mark");
const words = [...h1.querySelectorAll<HTMLElement>(".w")];
h1.setAttribute("aria-label", "Chiune Honda");

const plates = shots.map(([id, , , at, kind]) => {
  const el = document.createElement("div");
  el.className = id === "maglev" ? "shot bright" : id === "apsc" ? "shot framed" : "shot";
  if (id !== "apsc") el.style.backgroundImage = `url(/media/home/${id}${["v6", "radiator", "hydro", "apsc"].includes(id) ? "" : "-s"}.webp)`;
  el.style.backgroundPosition = at;
  const img = new Image();
  img.alt = ""; img.decoding = "async"; img.style.objectPosition = at;
  el.append(img); scene.append(el);
  let film: HTMLVideoElement | undefined;
  if (kind !== "photo" && !still) {
    film = document.createElement("video");
    film.muted = true; film.playsInline = true; film.setAttribute("muted", ""); film.preload = "auto"; film.loop = kind === "clip"; if (kind === "film" && id !== "subc") film.playbackRate = film.defaultPlaybackRate = 1.4; film.style.objectPosition = at;
    // Films start on their own first frame, so the still underneath never jumps.
    film.addEventListener("playing", () => { film!.style.opacity = "1"; if (waiting === film) { waiting = undefined; arm(); } });
    el.append(film);
  }
  return { el, img, film };
});
const full = (i: number) => { const { img } = plates[i]; if (!img.src) img.src = `/media/home/${shots[i][0]}${still && shots[i][4] === "film" ? "-end" : ""}.webp`; return img.decode().catch(() => {}); };
// Each film is fetched whole before it plays, so it never starts and then stalls.
const reels = new Map<number, Promise<void>>();
const load = (i: number) => {
  const { film } = plates[i];
  if (!film) return Promise.resolve();
  if (!reels.has(i)) reels.set(i, (async () => {
    film.src = await filmUrl(shots[i][0]);
    // An iPhone is only ready once it has been told to play, so nothing here may wait for it.
    if (!touch && film.readyState < 3) await new Promise<void>((done) => { setTimeout(done, 9000); film.addEventListener("canplay", () => done(), { once: true }); film.addEventListener("error", () => done(), { once: true }); });
  })());
  return reels.get(i)!;
};
const after = (i: number) => { for (let n = 1; n < shots.length; n++) { const k = (i + n) % shots.length; if (plates[k].film) { void load(k); return; } } };
let waiting: HTMLVideoElement | undefined, late = 0;
// Whatever happens to a film, the still picture is there and the cycle moves on.
const giveUp = (film: HTMLVideoElement) => { if (waiting === film) { waiting = undefined; arm(); } };
const roll = (i: number, again = true) => {
  plates.forEach(({ film }, k) => { if (k !== i) film?.pause(); });
  const { film, img } = plates[i];
  if (!film) { after(i); return push(img); }
  if (again) film.style.opacity = "0";
  // The gearbox film is the longest: real speed in the opening, quicker in the cycle so it closes in the same time as the rest.
  const pace = filming ? 1 : 1.7;
  if (film.paused || again) { waiting = film; clearTimeout(late); late = window.setTimeout(() => giveUp(film), 2000); }
  void load(i).then(() => {
    after(i);
    if (current !== i || stopped) return;
    if (again) { film.currentTime = 0; if (i === FIRST) film.playbackRate = pace; }
    film.play().catch(() => { if (waiting === film) push(img); giveUp(film); });
  });
};
const links = shots.map(([id, title, note], i) => {
  const a = document.createElement("a");
  a.href = `#projects/${id}`;
  a.className = "rise";
  const b = document.createElement("b"); b.textContent = title;
  const s = document.createElement("span"); s.textContent = note;
  a.append(b, s); contents.append(a);
  a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; show(i); } });
  a.addEventListener("pointerleave", () => { if (held) { held = false; arm(); } });
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) show(i); });
  return a;
});

let current = -1, stack = 1, held = false, stopped = still, timer = 0, playing = false, filming = false, depth = 0;
let take = 0;
const running: Animation[] = [];

function show(i: number, cut = false) {
  if (i === current) return;
  const from = plates[current], to = plates[i], right = i > current;
  current = i;
  links.forEach((a, k) => { a.classList.toggle("was", !cut && !!from && a.classList.contains("on") && k !== i); a.classList.toggle("on", k === i); if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  to.el.style.zIndex = String(++stack);
  to.el.style.visibility = "visible";
  if (!cut) {
    waiting = undefined;
    void full(i);
    if (!still && from) {
      to.el.animate({ clipPath: [right ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", "inset(0)"] }, { duration: WIPE, easing: OPEN_EASE });
      from.el.animate({ transform: ["none", `translateX(${right ? -5 : 5}%)`] }, { duration: WIPE, easing: OPEN_EASE });
    }
    roll(i);
  }
  say(i);
  arm();
}
// The main button always opens the project on screen.
const see = $("#see"), seeName = $("#see-name");
function say(i: number) {
  const name = shots[i][1];
  if (still || seeName.textContent === "") seeName.textContent = name; else swap(name, seeName);
}
see.addEventListener("click", () => work.read(shots[Math.max(0, current)][0]));
const push = (img: HTMLElement) => { if (!still) { img.getAnimations().forEach((a) => a.cancel()); img.animate({ transform: ["scale(1.07)", "scale(1)"] }, { duration: 7000, easing: "cubic-bezier(.2,.6,.3,1)" }); } };
function arm() {
  clearTimeout(timer);
  const go = !away() && !stopped && !held && !playing && depth < 0.08 && !document.hidden;
  contents.classList.remove("run");
  const film = plates[current]?.film;
  contents.classList.toggle("wait", !!film && film === waiting && !stopped);
  if (!go || (film && film === waiting && !film.error)) return;
  void contents.offsetWidth;
  contents.style.setProperty("--hold", `${HOLD}ms`);
  contents.classList.add("run");
  timer = window.setTimeout(() => show((current + 1) % shots.length), HOLD);
}
// transitions.dev, text states swap.
const swap = (next: string, el = pause.firstElementChild as HTMLElement) => {
  if (still) { el.textContent = next; return; }
  el.classList.add("is-exit");
  setTimeout(() => { el.textContent = next; el.classList.remove("is-exit"); el.classList.add("is-enter-start"); void el.offsetHeight; el.classList.remove("is-enter-start"); }, 150);
};
if (still) pause.hidden = true;
pause.addEventListener("click", () => { stopped = !stopped; swap(stopped ? "Play" : "Pause"); if (stopped) plates[current].film?.pause(); else roll(current, false); arm(); });
// Phones pause films when the browser is put away.
document.addEventListener("visibilitychange", () => { const film = plates[current]?.film; if (!document.hidden && !playing && !stopped && !away() && film?.paused && !film.ended && !waiting) roll(current, false); arm(); });

const fit = () => {
  h1.style.setProperty("--fs", "100px");
  const room = document.documentElement.clientWidth - 2 * h1.offsetLeft;
  h1.style.setProperty("--fs", `${Math.min((room / (h1.offsetWidth + 2)) * 100, innerHeight * 0.36)}px`);
};
const ROLL = "cubic-bezier(.6,0,.3,1)";
// Light and dark pictures take turns, so every change reads.
const rolls = ["maglev", "v6", "hydro", "star", "radiator", "echo", "apsc", "solar", "arm", "sparky", "subc"].flatMap((id) => shots.filter((s) => s[0] === id).map((s) => [id, s[1]]));
// The reel's position over time, 0 to 1. Speed rises, holds, then dies away slowly.
const TURN = (() => {
  const N = 110, speed = (x: number) => x < 0.26 ? x / 0.26 : x < 0.5 ? 1 : ((1 - x) / 0.5) ** 1.7, sum = [0];
  for (let i = 1; i <= N; i++) sum.push(sum[i - 1] + speed((i - 0.5) / N));
  const steps = rolls.length - 1;
  return sum.map((v) => { const q = (v / sum[N]) * steps, whole = Math.min(steps, Math.floor(q + 1e-9)), f = Math.max(0, q - whole), soft = f * f * (3 - 2 * f); return (whole + 0.45 * f + 0.55 * soft) / steps; });
})();
const reel = $("#reel"), caption = $("#caption");
// The name stands behind the reel, lit only by the pictures turning in front of it.
const ghost = $("#ghost"), spill = $("#spill");
spill.style.backgroundImage = "url(/media/home/light.webp)";
const shadows = [...ghost.querySelectorAll<HTMLElement>("b")].map((w) => { const all = [...w.textContent!].map((c) => { const l = document.createElement("span"); l.className = "l"; l.textContent = c; return l; }); w.replaceChildren(...all); return { w, all }; });
const rollSrc = (id: string) => `/media/home/${id}${["subc", "v6", "radiator", "hydro", "apsc"].includes(id) ? "" : "-r"}.webp`;
rolls.forEach(([id, name]) => {
  const cell = document.createElement("div"), pic = document.createElement("i"), label = document.createElement("span");
  pic.style.backgroundImage = `url(${rollSrc(id)})`; if (id === "apsc") cell.className = "framed"; cell.append(pic); reel.append(cell);
  label.textContent = name; caption.append(label);
});
const ramp = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const glide = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2; };

const more = $("#more");
// Scroll hands the name to the menu, and the photograph to the 3D part behind it.
function hand() {
  if (away()) return;
  const was = depth;
  depth = Math.min(1, scrollY / innerHeight);
  if (playing && scrollY > 4) finish();
  const p = still ? (depth > 0.5 ? 1 : 0) : ramp(depth, 0, 0.62);
  const m = mark.getBoundingClientRect(), fs = parseFloat(getComputedStyle(h1).fontSize);
  const k = 1 + (m.width / h1.offsetWidth - 1) * p;
  h1.style.transform = p ? `translate(${(m.left - h1.offsetLeft) * p}px,${(m.top + m.height / 2 - (fs * m.width / h1.offsetWidth) / 2 - h1.offsetTop) * p}px) scale(${k})` : "";
  h1.style.opacity = String(1 - ramp(depth, 0.58, 0.64));
  root.style.setProperty("--mark", String(ramp(depth, 0.58, 0.64)));
  foot.style.opacity = String(1 - ramp(depth, 0.02, 0.26));
  const veil = 1 - ramp(depth, 0.26, 0.6);
  scene.style.opacity = shade.style.opacity = String(veil);
  ground.style.opacity = String(1 - ramp(depth, 0.6, 0.86));
  root.style.setProperty("--late", String(ramp(depth, 0.8, 1)));
  open.classList.toggle("gone", depth > 0.84);
  root.classList.toggle("beyond", more.getBoundingClientRect().top < innerHeight - 20);
  if ((was < 0.08) !== (depth < 0.08)) arm();
}
$("#stage-read").addEventListener("click", () => work.read("subc"));
$("#onward").addEventListener("click", () => { location.hash = "projects/all"; });

mark.addEventListener("click", (e) => { e.preventDefault(); work.close(); scrollTo({ top: 0, behavior: still ? "instant" : "smooth" }); });

function finish() {
  if (!playing) return;
  playing = false;
  running.splice(0).forEach((a) => a.finish());
  reel.hidden = caption.hidden = ghost.hidden = true;
  show(FIRST, true);
  void full(current);
  if (!filming) roll(current);
  filming = false;
  root.classList.remove("intro");
  arm();
}

async function intro() {
  running.splice(0).forEach((a) => a.cancel());
  const mineTake = ++take;
  scrollTo({ top: 0, behavior: "instant" });
  playing = true; clearTimeout(timer); contents.classList.remove("run");
  hand();
  const last = rolls.length - 1;
  const W = document.documentElement.clientWidth, H = innerHeight, small = W < 760;
  const s = small ? 0.24 : 0.2;
  const base = words.map((w) => w.getBoundingClientRect());
  // The name fills the screen on two lines behind the window, then the same name shrinks into its place at the top.
  const k = Math.min(...base.map((b) => (W * (small ? 0.92 : 0.9)) / b.width), (H * 0.53) / base[0].height);
  const mid = H / 2 - (small ? H * 0.18 * s : 0), size = parseFloat(getComputedStyle(h1).fontSize) * k;
  const apart = Math.max(size * 0.41, ((small ? 0.64 : 1) * H * s) / 2 + size * (small ? 0.8 : 0.2));
  const from = base.map((b, i) => ({ x: W / 2 - (b.width * k) / 2, y: mid + (i ? 1 : -1) * apart }));
  ghost.hidden = false;
  ghost.style.setProperty("--y", `${mid}px`);
  shadows.forEach(({ w }, i) => { w.style.fontSize = `${size}px`; w.style.left = `${from[i].x}px`; w.style.top = `${from[i].y - size / 2}px`; });
  const long = 1150;
  // One continuous turn: it gathers speed, slows a little at every picture, and glides onto the gearbox.
  const holdFirst = 380, turn = 3000, opens = holdFirst + turn + 60;
  const play = (el: Element, frames: Keyframe[] | PropertyIndexedKeyframes, o: KeyframeAnimationOptions) => running.push(el.animate(frames, { fill: "backwards", ...o }));
  filming = false;
  const land = plates[FIRST].film;
  if (land) { land.pause(); land.currentTime = 0; land.style.opacity = "0"; }
  show(FIRST, true);
  words.forEach((w, i) => {
    const { w: shadow, all } = shadows[i], b = base[i];
    const dx = b.left - from[i].x, dy = b.top + b.height / 2 - from[i].y;
    // Sideways and size first, height after for the second word, so the two never cross.
    const path = Array.from({ length: 41 }, (_, n) => { const t = n / 40, side = glide(t / (i ? 0.72 : 0.86)), up = glide(i ? (t - 0.34) / 0.66 : t / 0.8); return { x: side, y: up }; });
    play(w, { transform: path.map((p) => `translate(${dx * (p.x - 1)}px,${dy * (p.y - 1)}px) scale(${k + (1 - k) * p.x})`) }, { delay: opens, duration: long });
    play(w, { opacity: [0, 1] }, { delay: opens + 180, duration: 620, easing: "ease-in-out" });
    play(shadow, { transform: path.map((p) => `translate(${dx * p.x}px,${dy * p.y}px) scale(${1 + (1 / k - 1) * p.x})`) }, { delay: opens, duration: long, fill: "forwards" });
    // The letters come out of the dark from the window outwards.
    all.forEach((l, n) => play(l, { opacity: [0, 1], filter: ["blur(14px)", "blur(0)"] }, { delay: 120 + Math.abs(n - (all.length - 1) / 2) * 90, duration: 900, easing: "ease-in-out" }));
  });
  play(scene, { transform: [`scale(${s})`, "none"] }, { delay: opens, duration: long, easing: OPEN_EASE });
  play(scene, { clipPath: ["inset(50% 0 50% 0)", "inset(0)"] }, { duration: 480, easing: SETTLE });
  play(shade, { opacity: [0, 1] }, { delay: opens + 250, duration: long - 250, easing: "ease-in-out" });
  play($(".top"), { opacity: [0, 1] }, { delay: opens + long - 250, duration: 450 });
  document.querySelectorAll(".rise").forEach((el, i) => play(el, { opacity: [0, 1], transform: ["translateY(12px)", "none"], filter: ["blur(3px)", "blur(0)"] }, { delay: opens + long - 380 + i * 40, duration: 500, easing: SETTLE }));
  reel.hidden = caption.hidden = false;
  caption.style.top = `${H / 2 + (small ? H * 0.14 : H / 2) * s + (small ? 14 : 18)}px`;
  const cells = [...reel.children] as HTMLElement[], names = [...caption.children] as HTMLElement[];
  cells.forEach((cell, i) => {
    [[cell, 1], [cell.firstElementChild!, -0.35], [names[i], 1]].forEach(([el, k]) => {
      const node = el as HTMLElement, n = k as number;
      node.getAnimations().forEach((x) => x.cancel());
      play(node, { transform: TURN.map((p) => `translateY(${(100 * n * Math.max(-1, Math.min(1, i - p * last))).toFixed(2)}%)`) }, { delay: holdFirst, duration: turn, fill: "both" });
    });
  });
  // The light on the letters travels with the pictures.
  play(spill, { transform: TURN.map((p) => `translateY(${(-100 * p * last / rolls.length).toFixed(2)}%)`) }, { delay: holdFirst, duration: turn, fill: "both" });
  play(caption, { opacity: [0, 1] }, { delay: 260, duration: 400 });
  play(caption, { opacity: [1, 0] }, { delay: opens - 40, duration: 260, fill: "forwards" });
  // On a slow connection the window keeps rolling through projects until the film has arrived.
  // Timed by the animations themselves, so the film can never get ahead of the reel.
  const signal = caption.animate([], { duration: opens - 60 });
  running.push(signal);
  void signal.finished.then(async () => {
    const mine = () => playing && take === mineTake;
    if (!mine()) return;
    let ready = false;
    const got = Promise.race([load(FIRST), new Promise((r) => setTimeout(r, 2500))]).then(() => { ready = true; });
    await Promise.race([got, new Promise((r) => setTimeout(r, 30))]);
    if (!ready && mine()) {
      const held = running.filter((a) => a.playState === "running");
      held.forEach((a) => a.pause());
      let on = last;
      const step = (to: number) => Promise.all([[cells, 1], [cells.map((c) => c.firstElementChild as HTMLElement), -0.35], [names, 1]].flatMap(([set, k]) => {
        const els = set as HTMLElement[], n = k as number, o: KeyframeAnimationOptions = { duration: 420, easing: ROLL, fill: "forwards" };
        const pair = [els[on].animate({ transform: ["translateY(0%)", `translateY(${-100 * n}%)`] }, o), els[to].animate({ transform: [`translateY(${100 * n}%)`, "translateY(0%)"] }, o)];
        running.push(...pair);
        return pair.map((a) => a.finished);
      })).then(() => { on = to; }).catch(() => {});
      while (!ready && mine()) { await step((on + 1) % cells.length); await new Promise((r) => setTimeout(r, 260)); }
      if (mine() && on !== last) await step(last);
      if (!mine()) return;
      held.forEach((a) => a.play());
    }
    if (mine()) {
      filming = true; roll(FIRST);
      // The last picture is the film's own first frame, so the reel can go once the film is moving.
      const film = plates[FIRST].film;
      if (film) film.addEventListener("playing", () => { reel.hidden = true; }, { once: true });
    }
  }).catch(() => {});
  void full(FIRST);
  // The text comes in last, so the opening is over only when all of it has settled.
  const mine = [...running];
  Promise.all(mine.map((a) => a.finished)).then(() => { if (running.includes(mine[0])) finish(); }).catch(() => {});
}

fit();
let wide = innerWidth;
addEventListener("resize", () => { if (playing && innerWidth === wide) return; wide = innerWidth; if (playing) finish(); fit(); hand(); });
addEventListener("scroll", hand, { passive: true });
addEventListener("pointerdown", () => finish());
addEventListener("keydown", () => finish());

void load(FIRST);
document.fonts.ready.then(async () => {
  fit();
  const thumbs = Promise.all(rolls.map(([id]) => { const t = new Image(); t.src = rollSrc(id); return t.decode().catch(() => {}); }));
  await Promise.race([thumbs, new Promise((r) => setTimeout(r, 1800))]);
  root.style.visibility = "visible";
  if (still || away() || scrollY > 4) { reel.hidden = caption.hidden = ghost.hidden = true; show(FIRST, true); void full(current); roll(current); hand(); arm(); } else {
    // Opened in a background tab: wait until someone is looking.
    if (document.hidden) await new Promise<void>((go) => { const seen = () => { if (!document.hidden) { document.removeEventListener("visibilitychange", seen); go(); } }; document.addEventListener("visibilitychange", seen); });
    if (!away()) void intro();
  }
  // The rest wait until the opening has what it needs.
  setTimeout(() => shots.forEach((_, i) => void full(i)), 2500);
});
// The 3D gearbox is only needed after a scroll, so the opening film goes first.
void load(FIRST).then(() => import("./stages")).then(({ startStages }) => { startStages(root, $("#gl")); }).catch(() => root.classList.add("no-gl"));
work.start({ still, leave: () => { finish(); clearTimeout(timer); plates.forEach(({ film }) => film?.pause()); }, back: () => { fit(); hand(); if (!stopped) roll(current, false); arm(); } });
