// The Projects page: one full-screen picture per project. A case study opens as a full page.
const urls = new Map<string, Promise<string>>();
// The CAD films also come at 1440p for screens with more than 1920 real pixels across.
const SHARP = new Set(["subc", "star", "solar"]);
const sharp = Math.max(innerWidth, innerHeight * 16 / 9) * devicePixelRatio > 2000 && innerWidth > 900;
// iPhones and iPads load no video data until play() is called, so there a film streams from its own address. Phones get lighter copies of the two large ones.
export const touch = matchMedia("(pointer: coarse)").matches;
const LIGHT = new Set(["arm", "sparky"]), small = Math.min(innerWidth, innerHeight) <= 760;
export const filmUrl = (id: string) => {
  if (touch) return Promise.resolve(new URL(`/media/home/${id}${small && LIGHT.has(id) ? "-m" : ""}.mp4`, location.href).href);
  if (!urls.has(id)) urls.set(id, (async () => {
    const url = `/media/home/${id}${sharp && SHARP.has(id) ? "-1440" : ""}.mp4`;
    try { const res = await fetch(url); if (!res.ok) throw 0; return URL.createObjectURL(new Blob([await res.blob()], { type: "video/mp4" })); } catch { return url; }
  })());
  return urls.get(id)!;
};

import { cases, type Part, type Pic } from "./cases";
import { sizes } from "./sizes";
import { categories, count, leads, projects } from "./projects";
// Every project has a case study. The leads also get a full screen each on the Projects page.
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const make = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const page = $("#work"), home = $("#top"), gl = $("#gl"), root = $("#site"), title = $("#title"), media = $("#media"), index = $("#index"), track = $("#track"), brief = $("#brief"), full = $("#full"), drop = $("#drop"), tab = $<HTMLButtonElement>("#tab");
const groups: [string, string[], HTMLElement][] = [["Mechanical design", ["subc", "star", "solar", "v6"]], ["Robotics and electronics", ["echo", "arm", "sparky", "maglev"]], ["Energy and heat", ["radiator", "hydro"]], ["Software", ["apsc"]]].map(([name, ids]) => {
  const box = document.createElement("div"), head = document.createElement("h2");
  box.className = "group"; head.textContent = name as string; box.append(head); $("#picks").append(box);
  return [name as string, ids as string[], box];
});
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const away = () => home.hidden;

const SMOOTH = "cubic-bezier(.22,1,.36,1)";
// transitions.dev, learn more hover: the chevron opens into an arrow.
const ARROW = '<span class="t-learn-chevron" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="t-learn-arm t-learn-arm-top" d="M6 4L10 8"/><path class="t-learn-arm t-learn-arm-bot" d="M10 8L6 12"/></svg></span>';
// transitions.dev, texts reveal: 500ms, 12px, 3px blur, 40ms apart.
const reveal = (els: Element[], wait = 0) => { if (!still) els.forEach((el, n) => el.animate({ opacity: [0, 1], transform: ["translateY(12px)", "none"], filter: ["blur(3px)", "blur(0)"] }, { duration: 500, delay: wait + n * 40, easing: SMOOTH, fill: "backwards" })); };
export const DOWN = '<svg class="down" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5V13M3.5 8.5 8 13l4.5-4.5"/></svg>';
const src = (i: number) => `/media/home/${projects[i].id}${projects[i].film === "once" ? "-end" : ""}.webp`;
const go = (i: number) => { location.hash = `projects/${projects[i].id}`; };
const button = (cls: string, text: string, fn: () => void) => { const b = make("button", cls, text) as HTMLButtonElement; b.type = "button"; b.addEventListener("click", fn); return b; };

const views = leads.map((p, i) => {
  const layer = make("div", "layer"), img = new Image();
  img.alt = ""; img.dataset.id = p.id; img.style.objectPosition = p.at ?? ""; layer.append(img); media.append(layer);
  let film: HTMLVideoElement | undefined;
  if (p.film && !still) { film = movie(i); film.dataset.id = p.id; film.addEventListener("playing", () => { film!.style.opacity = "1"; }); layer.append(film); }
  title.append(make("span", "", p.name));
  const link = button("", p.name, () => jump(i)); index.append(link);
  const item = make("div", "item"); track.append(item);
  const say = make("div"), read = button("read solid", "Read the case study", () => go(i)); read.classList.add("t-learn"); read.insertAdjacentHTML("beforeend", ARROW); read.setAttribute("aria-label", `Read the ${p.name} case study`);
  say.append(make("p", "", p.line), read); brief.append(say);
  return { layer, img, film, item, link, say, read };
});
function movie(i: number) {
  const v = document.createElement("video"), p = projects[i];
  v.muted = true; v.setAttribute("muted", ""); v.playsInline = true; v.loop = p.film === "loop"; v.style.objectPosition = p.at ?? "";
  return v;
}
index.append(button("every", `All ${count} projects`, () => $("#all").scrollIntoView({ behavior: still ? "instant" : "smooth" })));

let current = -1;
const fetchPicture = (i: number) => { const v = views[i]; if (v && !v.img.src) v.img.src = still ? src(i) : `/media/home/${projects[i].id}.webp`; };
function set(i: number) {
  if (i === current) return;
  current = i;
  fetchPicture(i); fetchPicture(i + 1); fetchPicture(i - 1);
  views.forEach((v, k) => {
    v.layer.classList.toggle("on", k === i); v.say.classList.toggle("on", k === i); v.say.inert = k !== i; (title.children[k] as HTMLElement).setAttribute("aria-hidden", String(k !== i));
    if (k === i) v.link.setAttribute("aria-current", "true"); else { v.link.removeAttribute("aria-current"); v.film?.pause(); }
  });
  $("#down-to").textContent = leads[i + 1]?.name ?? "All projects";
  const { film } = views[i];
  if (!film) return;
  film.style.opacity = "0";
  void filmUrl(projects[i].id).then((url) => {
    if (current !== i || page.hidden) return;
    if (film.src !== url) film.src = url;
    film.currentTime = 0; film.play().catch(() => {});
    if (leads[i + 1]?.film) void filmUrl(leads[i + 1].id);
  });
}
const watch = () => { if (page.hidden) return; let i = 0; views.forEach((v, k) => { if (v.item.getBoundingClientRect().top < innerHeight * 0.5) i = k; }); set(i); page.classList.toggle("past", $("#all").getBoundingClientRect().top < innerHeight * 0.5); };
const place = (i: number) => i * views[0].item.offsetHeight;
function jump(i: number) { scrollTo({ top: place(i), behavior: still || Math.abs(i - current) > 1 ? "instant" : "smooth" }); watch(); }

const down = $("#down"); down.insertAdjacentHTML("beforeend", DOWN);
down.addEventListener("click", () => { if (current < leads.length - 1) jump(current + 1); else $("#all").scrollIntoView({ behavior: still ? "instant" : "smooth" }); });
// The facts list, the text of a part, and one picture.
const facts = (id: string) => { const c = cases[id], dl = make("dl", "facts"); [["With", c.from], ["When", c.when], ["Tools", c.tools]].forEach(([k, v]) => { const d = make("div"); d.append(make("dt", "", k), make("dd", "", v)); dl.append(d); }); return dl; };
const words = (part: Part) => {
  const out: HTMLElement[] = [];
  if (part.big) { const b = make("div", "big"); b.append(make("b", "", part.big[0]), make("span", "", part.big[1])); out.push(b); }
  out.push(...part.p.map((t) => make("p", "", t)));
  if (part.links) { const d = make("div", "outs"); part.links.forEach(([k, href]) => { const a = make("a", "out", k) as HTMLAnchorElement; a.href = href; if (/^http|\.(pdf|html)$/.test(href)) { a.target = "_blank"; a.rel = "noreferrer"; } if (href.endsWith(".sldprt")) a.download = ""; d.append(a); }); out.push(d); }
  if (part.steps) { const ol = make("ol", "chain"); part.steps.forEach(([k, v]) => { const li = make("li"); li.append(make("b", "", k), make("span", "", v)); ol.append(li); }); out.splice(part.big ? 2 : 1, 0, ol); }
  return out;
};
const file = (i: number, name: string) => name === "@end" ? src(i) : name === "@film" ? `/media/home/${projects[i].id}.webp` : `/media/case/${name}.webp`;
// Test footage: silent, plays while it is on screen, with controls to stop it.
const clip = (name: string, caption: string) => {
  const v = document.createElement("video");
  v.muted = v.loop = v.playsInline = v.controls = true; v.preload = "none"; v.poster = `/media/case/${name}.webp`; v.src = `/media/case/${name}.mp4`; v.setAttribute("aria-label", caption);
  let own = false, mine = false;
  v.addEventListener("pause", () => { if (!mine) own = true; mine = false; });
  v.addEventListener("play", () => { own = false; });
  if (!still) new IntersectionObserver(([seen]) => {
    if (seen.isIntersecting) { if (!own) v.play().catch(() => {}); } else if (!v.paused) { mine = true; v.pause(); }
  }, { threshold: 0.35 }).observe(v);
  return v;
};
const picture = (i: number, [name, caption, , at]: Pic, lazy = false) => {
  if (name === "@film" && !still) { const v = movie(i); v.poster = file(i, name); v.setAttribute("aria-label", caption); void filmUrl(projects[i].id).then((u) => { v.src = u; v.play().catch(() => {}); }); return v; }
  if (name.startsWith("@clip:")) return clip(name.slice(6), caption);
  const im = new Image(); if (lazy) im.loading = "lazy"; im.src = file(i, name); im.alt = caption; if (at) im.style.objectPosition = at; return im;
};

// The case study page. It starts on the same picture, and the story slides up over it.
let paged = -1;
const watcher = still ? undefined : new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { watcher!.unobserve(s.target); reveal([...s.target.children]); } }));
const size = (name: string) => sizes[name.replace("@clip:", "")] ?? [16, 9];
const figure = (i: number, pic: Pic) => {
  const f = make("figure", pic[2] === "fit" ? "fit" : ""), [w, h] = size(pic[0]), im = picture(i, pic, true);
  f.style.setProperty("--a", String(w / h)); f.append(im, make("figcaption", "", pic[1])); return f;
};
// Pictures side by side at one height, each keeping its own shape.
const row = (i: number, pics: Pic[]) => { const r = make("div", pics.length > 3 ? "row many" : "row"); r.style.setProperty("--sum", String(pics.reduce((n, p) => n + size(p[0])[0] / size(p[0])[1], 0))); r.append(...pics.map((p) => figure(i, p))); return r; };
// The CAD model: drag to turn it, slide to take it apart. Loads when it is about to be seen.
let shut = () => {};
const viewer = ([name, label]: NonNullable<Part["model"]>) => {
  const box = make("div", "cad"), stage = make("div", "turn"), hint = make("p", "hint", "Drag to turn it"), slide = make("label", "explode"), range = document.createElement("input");
  stage.tabIndex = 0; stage.setAttribute("role", "img"); stage.setAttribute("aria-label", `3D model: ${label}. Use the left and right arrow keys to turn it.`);
  range.type = "range"; range.min = "0"; range.max = "100"; range.value = "0"; range.setAttribute("aria-label", `Take apart: ${label}`);
  slide.append(make("span", "", "Assembled"), range, make("span", "", "Exploded")); box.append(stage, hint, slide);
  let stop = () => {}, gone = false;
  const near = new IntersectionObserver(([seen]) => {
    if (!seen.isIntersecting) return;
    near.disconnect();
    import("./viewer").then(({ startViewer }) => { if (!gone) stop = startViewer(box, name); }).catch(() => box.classList.add("failed"));
  }, { rootMargin: "600px" });
  near.observe(box);
  shut = () => { gone = true; near.disconnect(); stop(); shut = () => {}; };
  return box;
};
function openFull(i: number, from?: HTMLVideoElement) {
  shut(); watcher?.disconnect();
  const p = projects[i], c = cases[p.id], hero = make("div", "hero-pic"), story = make("div", "story"), h = make("h1", "", p.name);
  const back = new Image(); back.alt = ""; back.src = from || still ? src(i) : `/media/home/${p.id}.webp`; back.style.objectPosition = p.at ?? ""; back.dataset.id = p.id; hero.append(back);
  if (p.film && !still) {
    const v = movie(i), at = from?.currentTime ?? 0, ended = from?.ended;
    if (from && from.readyState > 1) { const cv = document.createElement("canvas"); cv.width = from.videoWidth; cv.height = from.videoHeight; cv.getContext("2d")!.drawImage(from, 0, 0); cv.style.objectPosition = p.at ?? ""; cv.dataset.id = p.id; hero.append(cv); }
    v.dataset.id = p.id; v.style.opacity = "0"; hero.append(v);
    if (!ended) void filmUrl(p.id).then((u) => { v.src = u; v.currentTime = at; v.addEventListener("playing", () => { v.style.opacity = "1"; }, { once: true }); v.play().catch(() => {}); });
  }
  h.tabIndex = -1; h.id = "full-name";
  const intro = make("section", "intro"), lead = make("p", "lead", c.lead); intro.append(lead, facts(p.id)); story.append(intro);
  const on = button("cue", "Read on", () => scrollTo({ top: innerHeight - 62, behavior: still ? "instant" : "smooth" })); on.insertAdjacentHTML("beforeend", DOWN);
  const copy = make("div", "cover"), side = make("div"); side.append(h, make("p", "", p.line)); copy.append(side, on);
  c.parts.forEach((q) => {
    const el = make("section", `part size-${q.size ?? "mid"} lay-${q.lay ?? "plain"}`), text = make("div", "text"), pics = q.pics ?? [];
    text.append(make("h2", "", q.h), ...words(q)); el.append(text);
    if (q.lay === "beside" && pics[0]) { el.append(figure(i, pics[0])); if (pics[1]) el.append(row(i, pics.slice(1))); }
    else if (q.lay === "full") { const f = figure(i, pics[0]); f.classList.add("edge"); el.append(f); if (pics[1]) el.append(row(i, pics.slice(1))); }
    else if (q.lay === "compare") { const g = make("div", "versus"); g.append(...pics.map((x) => figure(i, x))); el.append(g); }
    else if (pics.length) el.append(row(i, pics));
    if (q.model) el.append(viewer(q.model));
    watcher?.observe(text);
    story.append(el);
  });
  const n = (i + 1) % projects.length, next = button("next-page", "", () => go(n)), im = new Image(), t = make("span"), to = make("i", "solid", "Open case study");
  im.alt = ""; im.loading = "lazy"; im.src = src(n); im.style.objectPosition = projects[n].at ?? ""; im.dataset.id = projects[n].id; to.classList.add("t-learn"); to.insertAdjacentHTML("beforeend", ARROW); t.append(make("small", "", "Next project"), make("b", "", projects[n].name), to); next.append(im, t); next.setAttribute("aria-label", `Next project: ${projects[n].name}. Open case study`);
  const tail = button("to-all", `See all ${count} projects`, () => { location.hash = "projects/all"; });
  const body = make("div", "over"); body.append(story, next, tail);
  $("#full-body").replaceChildren(hero, copy, body);
  scrollTo({ top: 0, behavior: "instant" }); h.focus({ preventScroll: true }); paged = i;
  reveal([h, side.lastElementChild!, on], 80);
}
$("#leave").addEventListener("click", () => { location.hash = "projects"; });


groups.forEach(([, ids, box]) => ids.forEach((id) => { const p = projects.find((q) => q.id === id); if (p) box.append(button("", p.name, () => { close(); work.read(p.id); })); }));
// The Projects tab drops a short list over the page, wherever you are.
let timer = 0;
const show = () => { clearTimeout(timer); drop.inert = false; root.classList.add("dropped"); tab.setAttribute("aria-expanded", "true"); };
const close = () => { clearTimeout(timer); drop.inert = true; root.classList.remove("dropped"); tab.setAttribute("aria-expanded", "false"); };
const later = () => { clearTimeout(timer); timer = window.setTimeout(close, 260); };
let byHover = 0;
tab.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { if (!root.classList.contains("dropped")) byHover = performance.now(); show(); } });
tab.addEventListener("click", () => { if (root.classList.contains("dropped") && performance.now() - byHover > 500) close(); else show(); });
[tab, drop].forEach((el) => el.addEventListener("pointerleave", (e) => { if ((e as PointerEvent).pointerType === "mouse") later(); }));
drop.addEventListener("pointerenter", () => clearTimeout(timer));
$("#veil").addEventListener("click", close);
addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("dropped")) { close(); tab.focus(); } else if (e.key === "Escape" && paged >= 0) location.hash = "projects"; });
drop.addEventListener("focusout", (e) => { const to = e.relatedTarget as Node | null; if (to && !drop.contains(to) && to !== tab) close(); });
$("#pick-all").addEventListener("click", () => { close(); location.hash = "projects/all"; if (!page.hidden) $("#all").scrollIntoView({ behavior: "instant" }); });
close();

let hooks = { still, leave: () => {}, back: () => {} }, want = 0;
let homeY = 0;
const pageTitle = document.title;
// Links shared before the redesign looked like #/project/<record>.
const old = () => { const p = projects.find((x) => location.hash === `#/project/${x.record}`); if (p) history.replaceState(null, "", `#projects/${p.id}`); };
function route() {
  old();
  const [top, id = ""] = location.hash.slice(1).split("/"), open = top.startsWith("projects"), i = projects.findIndex((p) => p.id === id);
  const isFull = open && i >= 0, isWork = open && !isFull, wasHome = !home.hidden, wasPage = !page.hidden, wasFull = !$("#full").hidden, last = paged;
  if (open && wasHome) hooks.leave();
  document.title = isFull ? `${projects[i].name} | Chiune Honda` : isWork ? "Projects | Chiune Honda" : pageTitle;
  const live = wasPage && isFull && current === i ? views[i].film : undefined;
  if (isFull) { full.hidden = false; }
  if (isFull) openFull(i, live);
  if (!isWork) views.forEach((v) => v.film?.pause());
  page.hidden = !isWork; full.hidden = !isFull; home.hidden = gl.hidden = open; root.classList.toggle("at-work", open); $("#leave").hidden = !isFull;
  if (!isFull) { shut(); paged = -1; $("#full-body").replaceChildren(); }
  if (isFull) scrollTo({ top: 0, behavior: "instant" });
  if (isWork) {
    const to = wasFull ? last : wasPage ? -1 : want;
    want = 0;
    if (!wasPage) current = -1;
    if (id === "all" || to >= leads.length) $("#all").scrollIntoView({ behavior: "instant" });
    else if (to >= 0) { scrollTo({ top: place(to), behavior: "instant" }); set(to); }
    watch(); if (!wasPage) title.focus({ preventScroll: true });
  }
  if (!open && !wasHome) {
    // Back to where the visitor left the home page, unless the link names a section.
    const to = top && top !== "top" && home.querySelector(`#${CSS.escape(top)}`);
    if (to) to.scrollIntoView({ behavior: "instant" }); else scrollTo({ top: top ? 0 : homeY, behavior: "instant" });
    hooks.back();
  }
  if (!still && ((isWork && !wasPage) || (!open && !wasHome) || (isFull && wasHome))) (isWork ? page : isFull ? full : home).animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
}
export const work = {
  open(id: string) { const i = Math.max(0, projects.findIndex((p) => p.id === id)); if (page.hidden) { want = i; if (paged >= 0) go(i); else location.hash = "projects"; } else jump(i); },
  close() { close(); if (home.hidden) location.hash = "top"; },
  read(id: string) { go(Math.max(0, projects.findIndex((p) => p.id === id))); },
  start(h: typeof hooks) { hooks = h; addEventListener("hashchange", route); addEventListener("scroll", watch, { passive: true }); addEventListener("resize", watch); addEventListener("scroll", () => { if (!home.hidden) homeY = scrollY; }, { passive: true }); route(); const at = location.hash.slice(1); if (!home.hidden && at && at !== "top") document.getElementById(at)?.scrollIntoView({ behavior: "instant" }); },
};

const box = $("#tiles");
// The grid leads with Sonous Echo, and the gearbox takes its place; everything else keeps the usual order.
const grid = [...projects], [one, two] = ["subc", "echo"].map((id) => grid.findIndex((p) => p.id === id));
if (one >= 0 && two >= 0) [grid[one], grid[two]] = [grid[two], grid[one]];
const inCategory = (cat: string) => grid.filter((p) => cat === "all" || p.skills.includes(cat));
const draw = (cat: string) => {
  box.replaceChildren(...inCategory(cat).map((p, i) => {
    const a = make("a", i ? "tile" : "tile wide-tile") as HTMLAnchorElement, im = new Image();
    a.href = `#projects/${p.id}`; im.alt = ""; im.loading = "lazy"; im.src = src(projects.indexOf(p)); im.style.objectPosition = p.tileAt ?? p.at ?? "";
    a.append(im, make("b", "", p.name), make("span", "", p.note));
    return a;
  }));
};
categories.forEach(([id, name]) => {
  const b = make("button", "", name) as HTMLButtonElement; b.type = "button"; b.setAttribute("aria-pressed", String(id === "all"));
  b.append(make("span", "", String(inCategory(id).length)));
  b.addEventListener("click", () => { [...$("#cats").children].forEach((c) => c.setAttribute("aria-pressed", String(c === b))); draw(id); });
  $("#cats").append(b);
});
draw("all");
