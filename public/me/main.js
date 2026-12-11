/* 朱璽 Kaine Zhu 作品集：分區捲動、作品細節與媒體檢視。 */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGsap = typeof gsap !== "undefined";
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const S = window.SITE;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ===== 圖示（線條，與 kainnne.com 卡片圖示同筆畫） ===== */
const ICONS = {
  concert: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  album: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9"/>',
  design: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  game: '<path d="M4 5h11a5 5 0 0 1 5 5v9H9a5 5 0 0 1-5-5z"/><path d="M8 10h7M8 14h5"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  arch: '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-2h12v2"/>',
  text: '<path d="M4 6h16M4 12h10M4 18h7"/><path d="m15 17 2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ""}</svg>`;
$$("[data-icon]").forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
const PLAY = '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg></span>';

/* ===== 色彩 ===== */
const SHADER = {
  rose: ["#fffafc", "#ffd8e7", "#f6c8ff", "#cddcff", "#c9fff0", "#ffb7ce", "#ffffff"], // kainnne.com dream
  blue: ["#fafcff", "#d8e6ff", "#e8d8ff", "#cddcff", "#d6f4ff", "#ffd3e3", "#ffffff"],
  lilac: ["#fcfaff", "#ead8ff", "#f6c8ff", "#dcd6ff", "#ffd8ec", "#e6c8ff", "#ffffff"],
  mint: ["#f8fffd", "#d2f6ee", "#e0f0ff", "#ffd8e7", "#c9fff0", "#d6f7ea", "#ffffff"],
  peach: ["#fffaf7", "#ffdfd1", "#ffe8d8", "#f2d9ea", "#ffe6c9", "#ffcbb7", "#ffffff"],
  dusk: ["#160b19", "#3c1733", "#56284c", "#273450", "#21463f", "#742d58", "#1a0c1a"], // kainnne.com dusk
};
let shader = null, tint = "rose";
const mood = () => (root.dataset.mood === "dusk" ? "dusk" : "dream");
const colorsNow = () => (mood() === "dusk" ? SHADER.dusk : SHADER[tint] || SHADER.rose);
(function initShader() {
  const el = $("#bgShader"), P = window.PaperShaders;
  if (!el || !P) return;
  try {
    shader = new P.ShaderMount(el, P.meshGradientFragmentShader, {
      u_colors: colorsNow().map(P.getShaderColorFromString), u_colorsCount: 7,
      u_distortion: 0.82, u_swirl: 0.42, u_grainMixer: 0.06, u_grainOverlay: 0.03,
      u_fit: 0, u_scale: 1, u_rotation: 0, u_offsetX: 0, u_offsetY: 0, u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0,
    }, undefined, reduce ? 0 : 0.1, 0, 1, 1280 * 720); // 背景只需要柔和漸層，降解析度與速度，減輕毛玻璃疊在動態背景上的負擔
    document.addEventListener("visibilitychange", () => syncShader());
  } catch (e) { el.remove(); shader = null; }
})();
// 影片播放時暫停背景動畫：毛玻璃疊在會動的背景上，每一幀都要重算，會搶走影片解碼的資源
function syncShader() {
  if (!shader) return;
  const playing = $$("video").some((v) => !v.paused && !v.ended);
  shader.setSpeed(document.hidden || reduce || playing ? 0 : 0.1);
}
["play", "pause", "ended", "emptied"].forEach((t) => document.addEventListener(t, (e) => { if (e.target.tagName === "VIDEO") syncShader(); }, true));
// 不提供影片另存：選單沒有下載，右鍵選單也關掉
document.addEventListener("contextmenu", (e) => { if (e.target.tagName === "VIDEO") e.preventDefault(); });
function paint() {
  $('meta[name="theme-color"]').content = mood() === "dusk" ? "#1a0c1a" : "#FFF7FA";
  if (shader) shader.setUniforms({ u_colors: colorsNow().map(window.PaperShaders.getShaderColorFromString) });
}
function setMood(m) { if (mood() !== m) { root.dataset.mood = m; paint(); } }
function setTint(t) { if (tint !== t) { tint = t; paint(); } }

/* ===== 互動回饋：滑鼠指向＝觸控按住，放開才是點擊 ===== */
$$(".panel").forEach((p) => p.classList.add("ix"));
const ixOf = (t) => (t && t.closest ? t.closest(".ix") : null);
function spot(el, e) {
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", e.clientX - r.left + "px");
  el.style.setProperty("--my", e.clientY - r.top + "px");
}
// 指標光暈與光點：每一幀最多更新一次，變數只寫在背景層與指向中的元素上（寫在 <html> 會讓整頁重算樣式）
const bgPointer = $(".bg__pointer");
let lastMove = null, moveQueued = false;
document.addEventListener("pointermove", (e) => {
  lastMove = e;
  if (moveQueued) return;
  moveQueued = true;
  requestAnimationFrame(() => {
    moveQueued = false;
    const ev = lastMove;
    bgPointer.style.setProperty("--px", ev.clientX + "px");
    bgPointer.style.setProperty("--py", ev.clientY + "px");
    let el = ixOf(ev.target);
    while (el) { spot(el, ev); el = ixOf(el.parentElement); } // 巢狀（卡片裡的按鈕）都更新光點
  });
}, { passive: true });
document.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  let el = ixOf(e.target);
  while (el) { el.classList.add("is-hover"); el = ixOf(el.parentElement); }
});
document.addEventListener("pointerout", (e) => {
  let el = ixOf(e.target);
  while (el) { if (!el.contains(e.relatedTarget)) el.classList.remove("is-hover"); el = ixOf(el.parentElement); }
});
let pressed = [], holdTimer = 0;
document.addEventListener("pointerdown", (e) => {
  const el = ixOf(e.target);
  if (!el) return;
  pressed = [];
  let x = el;
  while (x) { pressed.push(x); x = ixOf(x.parentElement); }
  pressed.forEach((p) => { spot(p, e); if (e.pointerType !== "mouse") p.classList.add("is-hover"); }); // 觸控按住＝滑鼠指向
  el.classList.add("is-press");
  clearTimeout(holdTimer);
  if (e.pointerType !== "mouse") holdTimer = setTimeout(() => el.classList.remove("is-press"), 220);
}, { passive: true });
const release = () => {
  clearTimeout(holdTimer);
  const list = pressed; pressed = [];
  list.forEach((el) => {
    el.classList.remove("is-press");
    setTimeout(() => { if (!finePointer.matches || !el.matches(":hover")) el.classList.remove("is-hover"); }, 280);
  });
};
document.addEventListener("pointerup", release, { passive: true });
document.addEventListener("pointercancel", release, { passive: true });
document.addEventListener("contextmenu", (e) => { if (ixOf(e.target) && !e.target.closest("a")) e.preventDefault(); }); // 長按不跳系統選單
document.addEventListener("keydown", (e) => {
  const el = ixOf(document.activeElement);
  if (el && (e.key === "Enter" || e.key === " ")) { el.classList.add("is-press"); setTimeout(() => el.classList.remove("is-press"), 140); }
});
$$(".contact-popover > a, .contact-copy").forEach((el) => el.classList.add("ix"));

/* ===== 平滑捲動 ===== */
let lenis = null;
const hasScrollTrigger = hasGsap && typeof ScrollTrigger !== "undefined";
if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);
if (!reduce && typeof Lenis !== "undefined" && hasGsap) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  if (hasScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(500, 33);
}
const hdr = $("#hdr");
function scrollToY(y) {
  if (lenis) { lenis.resize(); lenis.scrollTo(y, { duration: 1.1, force: true }); } // 展開細節後頁面變高，先更新 Lenis 的捲動範圍
  else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}
const topOf = (el) => el.getBoundingClientRect().top + scrollY;
const HDR_SPACE = () => hdr.offsetHeight + 20;
$("#brand").addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  scrollToY(0);
});
const updateHeader = () => hdr.classList.toggle("is-solid", scrollY > 8);
addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

/* ===== Contact：收合面板，打開整頁轉暗（kainnne.com） ===== */
const cBtn = $("#contactBtn"), cPop = $("#contactPop");
let contactOpen = false;
function openContact() {
  contactOpen = true;
  cPop.hidden = false;
  cBtn.setAttribute("aria-expanded", "true");
  if (hasGsap && !reduce) gsap.killTweensOf(cPop);
  setMood("dusk");
  if (hasGsap && !reduce) {
    gsap.fromTo(cPop, { autoAlpha: 0, y: -12, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" });
    gsap.fromTo($$("a", cPop), { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.05, ease: "expo.out", delay: 0.06 });
  }
}
function closeContact(focus) {
  if (!contactOpen) return;
  contactOpen = false;
  cBtn.setAttribute("aria-expanded", "false");
  setMood("dream");
  const done = () => { cPop.hidden = true; };
  if (hasGsap && !reduce) gsap.to(cPop, { overwrite: true, autoAlpha: 0, y: -8, scale: 0.98, duration: 0.2, ease: "power2.in", onComplete: done }); else done();
  if (focus) cBtn.focus();
}
cBtn.addEventListener("click", (e) => { e.stopPropagation(); contactOpen ? closeContact() : openContact(); });
$("#contactClose").addEventListener("click", () => closeContact(true));
$$("a", cPop).forEach((a) => a.addEventListener("click", () => closeContact()));
$$(".contact-copy").forEach((b) => b.addEventListener("click", async () => {
  const t = b.dataset.copy;
  try { await navigator.clipboard.writeText(t); }
  catch (e) { const ta = document.createElement("textarea"); ta.value = t; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
  b.classList.add("is-copied");
  setTimeout(() => b.classList.remove("is-copied"), 1600);
}));
document.addEventListener("pointerdown", (e) => { if (contactOpen && !e.target.closest(".contact-control")) closeContact(); });

/* ===== 放大檢視：圖片與影片共用 ===== */
const LB = (function lightbox() {
  const box = $("#lightbox"), stage = $("#lbStage"), now = $("#lbNow"), all = $("#lbAll"), title = $("#lbTitle");
  let list = [], i = 0, opener = null, sx = null;
  const draw = (dir) => {
    const it = list[i];
    stage.querySelector("video")?.pause();
    stage.innerHTML = it.video
      ? `<video src="${it.video}" poster="${it.poster || ""}" controls controlslist="nodownload" playsinline autoplay width="${it.w}" height="${it.h}" aria-label="${esc(it.alt)}"></video>`
      : `<img src="${it.src}" alt="${esc(it.alt)}" width="${it.w}" height="${it.h}">`;
    now.textContent = i + 1;
    all.textContent = "/ " + list.length;
    title.textContent = it.video ? it.alt : "";
    const m = stage.firstElementChild;
    if (hasGsap && !reduce) gsap.fromTo(m, { autoAlpha: 0, x: 40 * (dir || 0), scale: dir ? 1 : 0.94 }, { autoAlpha: 1, x: 0, scale: 1, duration: 0.55, ease: "expo.out" });
  };
  const open = (items, k, from) => {
    list = items; i = k; opener = from;
    box.classList.toggle("is-one", list.length < 2);
    box.hidden = false;
    draw(0);
    if (lenis) lenis.stop();
    if (hasGsap && !reduce) gsap.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    $(".lightbox__close", box).focus();
  };
  const close = () => {
    const done = () => {
      stage.querySelector("video")?.pause();
      stage.innerHTML = ""; syncShader();
      box.hidden = true;
      if (lenis) lenis.start();
      if (opener) opener.focus({ preventScroll: true });
    };
    if (hasGsap && !reduce) gsap.to(box, { autoAlpha: 0, duration: 0.25, onComplete: done }); else done();
  };
  const step = (d) => { if (list.length < 2) return; i = (i + d + list.length) % list.length; draw(d); };
  $(".lightbox__close", box).addEventListener("click", close);
  $(".lightbox__prev", box).addEventListener("click", () => step(-1));
  $(".lightbox__next", box).addEventListener("click", () => step(1));
  box.addEventListener("click", (e) => { if (e.target === box || e.target === stage) close(); });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "Tab") { // 焦點留在檢視裡
      const f = $$("button,video", box).filter((x) => x.offsetParent);
      const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  stage.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  stage.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) step(e.clientX < sx ? 1 : -1); sx = null; });
  return { open };
})();

function imgFrame(m, k, ratio = true) {
  const ar = ratio ? ` style="--ar:${m.w}/${m.h}"` : "";
  return `<button type="button" class="frame ix" data-k="${k}"${ar} aria-label="放大：${esc(m.alt)}"><img src="${m.src}" alt="${esc(m.alt)}" loading="lazy" width="${m.w}" height="${m.h}"></button>`;
}
function vidFrame(v, k) {
  const tall = v.h > v.w;
  return `<button type="button" class="frame frame--video ix${tall ? " is-tall" : ""}" data-k="${k}" style="--ar:${tall ? "9/16" : "16/9"}" aria-label="播放：${esc(v.title)}"><img src="${v.poster}" alt="${esc(v.title)}" loading="lazy" width="${v.w}" height="${v.h}">${PLAY}${v.len ? `<span class="len">${v.len}</span>` : ""}</button>`;
}
function bindGroup(host, items) {
  $$("[data-k]", host).forEach((b) => b.addEventListener("click", () => { LB.open(items, Number(b.dataset.k), b); }));
}
const asVid = (v) => ({ video: v.src, poster: v.poster, w: v.w, h: v.h, alt: v.title });
const WORK = (id) => S.WORKS.find((x) => x.id === id);
const vnItems = () => (S.VN_VIDEO.src ? [asVid(S.VN_VIDEO)] : []).concat(WORK("vn").detail.media.map((m) => ({ ...m })));

/* ===== 頭銜展開 ===== */
const profileCard = $(".profile-card");
const roleBtns = $$(".role"), roleDetail = $("#roleDetail"), roleClose = $("#roleClose");
let roleOpen = null;
function openRole(btn) {
  if (roleOpen) return;
  roleOpen = btn;
  const li = btn.parentElement, others = $$("#roles > li").filter((x) => x !== li);
  const r = S.ROLES[btn.dataset.role];
  roleDetail.innerHTML = `<p>${esc(r.lead)}</p><ol class="feature-list">${r.items.map((t, k) => `<li><span>${String(k + 1).padStart(2, "0")}</span>${esc(t)}</li>`).join("")}</ol>`;
  btn.setAttribute("aria-expanded", "true");
  roleClose.hidden = false;
  if (hasGsap && !reduce) gsap.killTweensOf(others);
  profileCard.classList.add("is-role");
  const done = () => { others.forEach((o) => { o.hidden = true; }); roleDetail.hidden = false; refreshReveals(); };
  if (!hasGsap || reduce) { done(); roleClose.focus(); return; }
  // FLIP：只動 transform 與 opacity（不動 height），避免每一格都重排整張卡片造成卡頓
  const first = li.getBoundingClientRect().top;
  gsap.to(others, { autoAlpha: 0, y: -8, duration: 0.18, ease: "power2.in", onComplete: () => {
    done();
    gsap.set(others, { clearProps: "opacity,visibility,transform" });
    const last = li.getBoundingClientRect().top;
    gsap.fromTo(li, { y: first - last }, { y: 0, duration: 0.55, ease: "expo.out", clearProps: "transform" });
    gsap.fromTo([roleDetail.firstElementChild, ...$$(".feature-list li", roleDetail)], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.05, ease: "expo.out", delay: 0.08, clearProps: "transform" });
  } });
  gsap.fromTo(roleClose, { autoAlpha: 0, scale: 0.6, rotate: -90 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.5, ease: "back.out(2)" });
  roleClose.focus({ preventScroll: true });
}
function closeRole() {
  if (!roleOpen) return;
  const btn = roleOpen;
  roleOpen = null;
  btn.setAttribute("aria-expanded", "false");
  roleClose.hidden = true;
  const li = btn.parentElement, first = li.getBoundingClientRect().top;
  profileCard.classList.remove("is-role");
  roleDetail.hidden = true;
  roleDetail.innerHTML = "";
  const others = $$("#roles > li").filter((x) => x !== li);
  if (hasGsap && !reduce) gsap.killTweensOf(others);
  others.forEach((o) => { o.hidden = false; });
  refreshReveals();
  if (hasGsap && !reduce) { // FLIP：被選的那列滑回原位，其餘淡入
    const last = li.getBoundingClientRect().top;
    gsap.fromTo(li, { y: first - last }, { y: 0, duration: 0.55, ease: "expo.out", clearProps: "transform" });
    gsap.fromTo(others, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "expo.out", stagger: 0.05, delay: 0.05, clearProps: "opacity,visibility,transform" });
  }
  btn.focus({ preventScroll: true });
}
roleBtns.forEach((b) => b.addEventListener("click", () => openRole(b)));
roleClose.addEventListener("click", () => closeRole());

/* ===== 作品字卡：兩區各自編號 ===== */
const isCJK = (t) => /[㐀-鿿]/.test(t);
const number = (n) => String(n + 1).padStart(2, "0");
function cardHTML(w, n) {
  // 只標「非 AI」；AI 協作的作品不加標籤（Kaine 2026-12-11）。
  const head = `<div class="card__head"><span class="num">${number(n)}</span><span class="icon-tile">${icon(w.icon)}</span>${w.ai ? "<span></span>" : '<span class="badge badge--hand">非 AI</span>'}</div>`;
  const title = `<p class="card__type">${esc(w.type)}</p><h3 class="card__title${isCJK(w.title) ? " is-cjk" : ""}">${esc(w.title)}</h3>`;
  const features = `<ol class="feature-list">${w.ways.map((x, k) => `<li><span>${number(k)}</span>${esc(x)}</li>`).join("")}</ol>`;
  const actions = `<div class="actions"${!w.open ? ' style="grid-template-columns:1fr"' : ""}>
    ${w.open ? `<a class="act act--main ix" href="${esc(w.open)}" target="_blank" rel="noopener">${esc(w.openLabel || "Open")}</a>` : ""}
    <button class="act ix${w.main || w.open ? "" : " act--main"}" type="button" data-details aria-expanded="false" aria-controls="drawer">Details</button>
  </div>`;
  const attrs = `data-id="${w.id}" id="work-${w.id}"`, spot = '<span class="card__spot" aria-hidden="true"></span>';
  if (w.wide) {
    // 音樂履歷：整排寬卡，左邊文字，右邊是原本 /me 那條一直往前跑的演出照片。
    const shots = w.detail.media;
    const loop = (copy) => `<div class="rail__loop"${copy ? ' aria-hidden="true"' : ""}>${shots.map((m, k) =>
      `<button type="button" class="rail__shot" data-k="${k}" style="--ar:${m.w}/${m.h}"${copy ? ' tabindex="-1"' : ` aria-label="放大：${esc(m.alt)}"`}><img src="${m.src}" alt="" loading="lazy" decoding="async" width="${m.w}" height="${m.h}"></button>`).join("")}</div>`;
    return `<article class="project-card wide-card ix tone-${w.tone}" ${attrs}>
      ${spot}<div class="wide-card__copy">${head}<div class="card__copy">${title}<p class="main-card__sub">${esc(w.sub)}</p></div>${features}${actions}</div>
      <div class="rail" role="group" aria-label="演出照片"><div class="rail__track">${loop(false)}${loop(true)}</div></div>
    </article>`;
  }
  if (!w.main) return `<article class="project-card ix tone-${w.tone}" ${attrs}>
    ${spot}${head}<div class="card__copy">${title}</div>${features}${actions}
  </article>`;
  const { src, alt, w: width, h: height } = w.cover;
  return `<article class="main-card glass ix tone-${w.tone}" ${attrs}>
    ${spot}<figure class="main-card__media"><img src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}"
      loading="${n === 0 ? "eager" : "lazy"}"${n === 0 ? ' fetchpriority="high"' : ""} decoding="async"></figure>
    <div class="main-card__body">${head}${title}<p class="main-card__sub">${esc(w.sub)}</p>
      ${features}${actions}
    </div>
  </article>`;
}
$("#mainGrid").innerHTML = S.WORKS.filter((w) => w.main).map(cardHTML).join("");
$("#grid").innerHTML = S.WORKS.filter((w) => !w.main).map(cardHTML).join("");
const cards = $$(".main-card, .project-card");
$$(".wide-card").forEach((c) => {
  const items = WORK(c.dataset.id).detail.media;
  $$(".rail__shot", c).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); LB.open(items, +b.dataset.k, b); }));
});
cards.forEach((c) => {
  $("[data-details]", c).addEventListener("click", (e) => { e.stopPropagation(); toggle(c); });
  c.addEventListener("click", (e) => { if (!e.target.closest("a, button")) toggle(c); });
});

/* ===== 展開細節：插在該列下方 ===== */
const drawer = document.createElement("div");
drawer.className = "drawer";
drawer.id = "drawer";
drawer.setAttribute("role", "region");
drawer.hidden = true;
let openCard = null, audio = null;
function placeDrawer() {
  if (!openCard) return;
  const grid = openCard.parentElement, cards = $$(":scope > [data-id]", grid);
  const i = cards.indexOf(openCard), c = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  let cell = 0;
  const rows = cards.map((card) => {
    const span = card.classList.contains("wide-card") ? c : 1;
    if ((cell % c) + span > c) cell += c - (cell % c);
    const row = Math.floor(cell / c);
    cell += span;
    return row;
  });
  const end = rows.lastIndexOf(rows[i]);
  if (cards[end].nextElementSibling !== drawer) cards[end].after(drawer);
}
addEventListener("resize", placeDrawer);
function fmt(t) { if (!isFinite(t)) return "0:00"; const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ":" + String(s).padStart(2, "0"); }
function detailHTML(w) {
  const d = w.detail || {};
  const info = [`<h3 class="drawer__title">${esc(w.title)}</h3>`];
  if (d.track) info.push(`<div class="player"><button type="button" class="player__btn ix" aria-label="播放：${esc(S.TRACKS[d.track].title)}"><svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg></button><div class="player__bar" role="slider" tabindex="0" aria-label="播放位置" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><span class="player__t">0:00</span></div>`);
  if (d.facts) info.push(`<dl class="facts">${d.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`);
  if (d.links) info.push(`<ul class="links">${d.links.map((l) => `<li><a class="act ix" href="${l.href}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>`);
  let media = "", group = [];
  if (d.videos) {
    group = S.VIDEOS.map(asVid);
    media = `<div class="drawer__media is-wide">${S.VIDEOS.map((v, k) => vidFrame(v, k)).join("")}</div>`;
  } else if (d.vnVideo) {
    group = vnItems();
    const off = S.VN_VIDEO.src ? 1 : 0;
    media = `<div class="drawer__media is-wide">${off ? `<div class="drawer__video">${vidFrame(S.VN_VIDEO, 0)}</div>` : ""}${d.media.map((m, k) => imgFrame(m, k + off)).join("")}</div>`;
  } else if (d.pieces) {
    group = d.pieces.map((m) => ({ src: m.src, w: m.w, h: m.h, alt: m.type + " " + m.title }));
    media = `<div class="pieces">${d.pieces.map((m, k) => `<button type="button" class="piece ix tone-${m.tone}" data-k="${k}" aria-label="放大：${esc(m.type + " " + m.title)}"><span class="piece__head"><span class="num">${String(k + 1).padStart(2, "0")}</span><span class="piece__type">${esc(m.type)}</span></span><span class="piece__img"><img src="${m.src}" alt="${esc(m.type + " " + m.title)}" loading="lazy" width="${m.w}" height="${m.h}"></span><b>${esc(m.title)}</b></button>`).join("")}</div>`;
  } else if (d.media) {
    group = d.media;
    // 全是橫幅圖（例如 Aurelodia 的遊戲畫面）：第一張整排，其餘兩張一排，不擠成小縮圖。
    const land = d.media.every((m) => m.w > m.h);
    const cls = d.masonry ? " is-masonry" : d.media.length === 1 && land ? " is-wide" : land ? " is-land" : "";
    media = `<div class="drawer__media${cls}">${d.media.map((m, k) => imgFrame(m, k)).join("")}</div>`;
  }
  const fold = d.fold ? `<details class="fold"><summary class="ix">${esc(d.fold.label)}<i class="plus" aria-hidden="true"></i></summary><table class="roles-t"><thead><tr>${d.fold.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${d.fold.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table></details>` : "";
  return { html: `<span class="card__spot" aria-hidden="true"></span><button type="button" class="drawer__close ix" aria-label="收合"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="drawer__in${media && !d.pieces ? "" : " is-single"}"><div class="drawer__info">${info.join("")}</div>${media}${fold}</div>`, group };
}
function bindPlayer(w) {
  const p = $(".player", drawer);
  if (!p) return;
  const t = S.TRACKS[w.detail.track];
  const playerAudio = audio = new Audio(t.src);
  playerAudio.preload = "metadata";
  const btn = $(".player__btn", p), bar = $(".player__bar", p), bi = $("i", bar), time = $(".player__t", p);
  const PLAYI = '<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7z"/></svg>', PAUSEI = '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  const sync = () => {
    const r = playerAudio.duration ? playerAudio.currentTime / playerAudio.duration : 0;
    bi.style.width = r * 100 + "%";
    bar.setAttribute("aria-valuenow", Math.round(r * 100));
    time.textContent = fmt(playerAudio.currentTime) + " / " + fmt(playerAudio.duration);
  };
  playerAudio.addEventListener("timeupdate", sync);
  playerAudio.addEventListener("loadedmetadata", sync);
  playerAudio.addEventListener("play", () => { btn.innerHTML = PAUSEI; btn.setAttribute("aria-label", "暫停"); });
  playerAudio.addEventListener("pause", () => { btn.innerHTML = PLAYI; btn.setAttribute("aria-label", "播放：" + t.title); });
  btn.addEventListener("click", () => (playerAudio.paused ? playerAudio.play() : playerAudio.pause()));
  const seek = (e) => { const r = bar.getBoundingClientRect(); if (playerAudio.duration) playerAudio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * playerAudio.duration; };
  let drag = false;
  bar.addEventListener("pointerdown", (e) => { drag = true; bar.setPointerCapture(e.pointerId); seek(e); });
  bar.addEventListener("pointermove", (e) => { if (drag) seek(e); });
  bar.addEventListener("pointerup", () => { drag = false; });
  bar.addEventListener("keydown", (e) => {
    if (!playerAudio.duration) return;
    if (e.key === "ArrowRight") playerAudio.currentTime = Math.min(playerAudio.duration, playerAudio.currentTime + 5);
    if (e.key === "ArrowLeft") playerAudio.currentTime = Math.max(0, playerAudio.currentTime - 5);
  });
}
function stopAudio() { if (audio) { audio.pause(); audio = null; } }
function setOpen(c, on) {
  c.classList.toggle("is-open", on);
  $("[data-details]", c).setAttribute("aria-expanded", String(on));
}
function toggle(c) {
  if (openCard === c) { closeDrawer(true); return; }
  const w = WORK(c.dataset.id);
  if (openCard) setOpen(openCard, false);
  stopAudio();
  const animateOpen = drawer.hidden || !openCard;
  if (hasGsap && !reduce) {
    gsap.killTweensOf(drawer);
    gsap.set(drawer, { clearProps: "height,opacity,visibility" });
  }
  openCard = c;
  setOpen(c, true);
  const { html, group } = detailHTML(w);
  drawer.className = "drawer ix tone-" + w.tone;
  drawer.setAttribute("aria-label", w.type + " " + w.title);
  drawer.innerHTML = html;
  placeDrawer();
  drawer.hidden = false;
  bindGroup(drawer, group);
  bindPlayer(w);
  $(".drawer__close", drawer).addEventListener("click", () => closeDrawer(true));
  if (hasGsap && !reduce) {
    if (animateOpen) gsap.fromTo(drawer, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.7, ease: "expo.out", clearProps: "height", onComplete: refreshReveals });
    gsap.fromTo($$(".drawer__info > *, .drawer__media > *, .piece, .fold", drawer), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04, ease: "expo.out" });
  }
  refreshReveals();
  setTimeout(() => {
    if (openCard !== c) return;
    const r = drawer.getBoundingClientRect();
    if (r.top > innerHeight * 0.62 || r.top < HDR_SPACE()) scrollToY(topOf(drawer) - Math.min(260, innerHeight * 0.3));
  }, 80);
}
function closeDrawer(focusCard) {
  if (!openCard) return;
  const c = openCard;
  openCard = null;
  stopAudio();
  setOpen(c, false);
  const done = () => { drawer.hidden = true; drawer.innerHTML = ""; syncShader(); refreshReveals(); };
  if (hasGsap && !reduce) gsap.to(drawer, { overwrite: true, height: 0, autoAlpha: 0, duration: 0.45, ease: "power3.inOut", onComplete: () => { done(); gsap.set(drawer, { clearProps: "all" }); } });
  else done();
  if (focusCard) $("[data-details]", c).focus({ preventScroll: true });
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented) return;
  if (contactOpen) closeContact(true);
  else if (openCard) closeDrawer(true);
  else if (roleOpen) closeRole();
});

/* ===== 01–04 分區：頁首的長短條切換（參考 zwy.tw 的輪播控制） =====
   目前分區的條又粗又長，其他是短線。網址 #/works 可以直接開某一區；左右滑動、方向鍵也能切換。 */
const deck = $("#deck"), stage = $("#deckStage");
const slides = $$(".slide", stage);
const bars = $$(".bar", $("#bars"));
const KEYS = slides.map((el) => el.dataset.key);
const NAMES = slides.map((el) => $("h2", el).textContent.trim());
const deckNow = $("#deckNow"), pager = $("#pager");
const deckNav = $(".deck-nav");
let current = 0, switching = null;

function deckInView() {
  const r = deck.getBoundingClientRect();
  return r.top < innerHeight * 0.55 && r.bottom > HDR_SPACE();
}
function revealSlide(el) {
  if (!hasGsap || reduce) return;
  const items = $$(".sec__head, .main-card, .project-card, .skill, .notes-panel", el);
  gsap.fromTo(items, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "transform,opacity,visibility" });
}
function paintDeck() {
  const el = slides[current];
  bars.forEach((b, k) => {
    const on = k === current;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.tabIndex = on ? 0 : -1;
  });
  deckNow.textContent = number(current);
  deckNav.className = "deck-nav tone-" + el.dataset.tone;
  const next = (current + 1) % slides.length;
  pager.href = "#/" + KEYS[next];
  $("#pagerNum").textContent = number(next);
  $("#pagerName").textContent = NAMES[next];
  pager.className = "pager ix tone-" + slides[next].dataset.tone;
  if (deckInView()) setTint(el.dataset.tint);
}
/* to：目標分區；opts.scroll＝切完把分區頂端捲到頁首下方；opts.hash＝更新網址。 */
function show(to, opts = {}) {
  to = (to + slides.length) % slides.length;
  const { scroll = true, hash = true, focus = false } = opts;
  if (hash) history.replaceState(null, "", "#/" + KEYS[to]);
  if (to === current) {
    if (scroll) scrollToY(topOf(stage) - HDR_SPACE());
    return;
  }
  if (openCard) closeDrawer(false);
  stopAudio();
  const from = slides[current], into = slides[to], dir = to > current ? 1 : -1;
  current = to;
  paintDeck();
  if (switching) switching.progress(1);
  const swap = () => {
    from.hidden = true; from.classList.remove("is-active");
    into.hidden = false; into.classList.add("is-active");
    if (scroll && topOf(stage) - HDR_SPACE() < scrollY - 4) scrollToY(topOf(stage) - HDR_SPACE());
    else if (scroll && !deckInView()) scrollToY(topOf(stage) - HDR_SPACE());
    if (focus) bars[current].focus({ preventScroll: true });
    if (hasGsap && !reduce) {
      gsap.fromTo(into, { x: 34 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: "expo.out", clearProps: "transform,opacity,visibility" });
      revealSlide(into);
    }
    if (lenis) lenis.resize();
    setTint(into.dataset.tint);
  };
  if (hasGsap && !reduce) {
    switching = gsap.to(from, { x: -26 * dir, autoAlpha: 0, duration: 0.22, ease: "power2.in", onComplete: () => { gsap.set(from, { clearProps: "all" }); switching = null; swap(); } });
  } else swap();
}

bars.forEach((b, k) => {
  b.addEventListener("click", () => show(k));
  b.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, Home: -current, End: slides.length - 1 - current }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    show(current + d, { scroll: false, focus: true });
  });
});
pager.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  show(current + 1);
});

/* 觸控左右滑動切換；在照片條、Details、按鈕上開始的手勢不算。 */
let swipe = null;
stage.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" || e.target.closest(".drawer, .rail, input, .player")) return;
  swipe = { x: e.clientX, y: e.clientY };
}, { passive: true });
stage.addEventListener("pointerup", (e) => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) show(current + (dx < 0 ? 1 : -1), { scroll: false });
}, { passive: true });
stage.addEventListener("pointercancel", () => { swipe = null; });

function fromHash(initial) {
  const k = KEYS.indexOf(location.hash.replace(/^#\/?/, ""));
  if (k < 0) return;
  if (initial) {
    slides.forEach((el, i) => { el.hidden = i !== k; el.classList.toggle("is-active", i === k); });
    current = k;
    paintDeck();
    requestAnimationFrame(() => window.scrollTo(0, topOf(stage) - HDR_SPACE()));
  } else show(k, { hash: false });
}
addEventListener("hashchange", () => fromHash(false));
fromHash(true);
paintDeck();

/* 能力卡連到作品或分區。 */
$$(".skill[data-go]").forEach((sk) => {
  const id = sk.dataset.go, isSlide = id.startsWith("slide:");
  sk.tabIndex = 0;
  sk.setAttribute("role", "link");
  sk.setAttribute("aria-label", $("b", sk).textContent + (isSlide ? "：看 Design" : "：看對應作品"));
  const go = () => {
    if (isSlide) return show(KEYS.indexOf(id.slice(6)));
    const target = document.getElementById("work-" + id);
    show(slides.indexOf(target.closest(".slide")), { scroll: false });
    setTimeout(() => {
      scrollToY(topOf(target) - HDR_SPACE());
      target.animate([{ borderColor: "rgb(var(--tone-deep))" }, { borderColor: "rgb(var(--tone-deep))" }], { duration: 1600 });
      $("[data-details]", target).focus({ preventScroll: true });
    }, hasGsap && !reduce ? 320 : 0);
  };
  sk.addEventListener("click", go);
  sk.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
});

/* 背景色調：在個人卡時是玫瑰色，捲到分區就換成目前分區的色調。 */
const tintWatch = () => setTint(deckInView() ? slides[current].dataset.tint : "rose");
addEventListener("scroll", tintWatch, { passive: true });
tintWatch();
paint();

function refreshReveals() {
  if (hasScrollTrigger && !reduce) ScrollTrigger.refresh(true);
}
if (hasScrollTrigger && !reduce) {
  ScrollTrigger.batch(".rv", {
    start: "top bottom", once: true,
    onEnter: (els) => gsap.fromTo(els, { y: 28, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity",
    }),
  });
  ScrollTrigger.create({ trigger: deck, start: "top 85%", once: true, onEnter: () => revealSlide(slides[current]) });
}

/* ===== Kain³e AI：右下角按鈕，第一次點才載入對話框（照 zwy.tw 的 ZWY AI） =====
   window.kainnneAiContext() 把目前畫面交給 AI：網址、頁面標題、正在看的分區與那一區的文字。 */
window.kainnneAiContext = () => {
  const inDeck = deckInView();
  const el = inDeck ? slides[current] : $("#profile");
  const open = openCard ? `\n[已展開] ${drawer.innerText}` : "";
  const text = (el.innerText + open).replace(/\s+\n/g, "\n").replace(/[ \t]+/g, " ").trim().slice(0, 1900);
  return {
    url: location.href,
    title: document.title,
    section: inDeck ? `${number(current)} ${NAMES[current]}` : "個人卡（頭銜）",
    sectionKey: inDeck ? KEYS[current] : "profile",
    text,
  };
};
const aiFab = $("#aiFab"), aiNotice = $("#aiNotice");
let aiPanel = null;
aiFab.addEventListener("click", async () => {
  if (aiPanel) return aiPanel.open();
  if (aiFab.hasAttribute("aria-busy")) return;
  aiFab.setAttribute("aria-busy", "true");
  aiNotice.hidden = true;
  const css = document.createElement("link");
  try {
    css.rel = "stylesheet";
    css.href = "assistant/kainnne-ai.css?v=1";
    const styled = new Promise((resolve, reject) => { css.onload = resolve; css.onerror = reject; });
    document.head.append(css);
    const [mod] = await Promise.all([import("./assistant/kainnne-ai.js?v=1"), styled]);
    aiPanel = mod.mount(aiFab);
    aiPanel.open();
  } catch {
    css.remove();
    aiNotice.textContent = "無法開啟 Kain³e AI，請再點一次。";
    aiNotice.hidden = false;
  } finally {
    aiFab.removeAttribute("aria-busy");
  }
});
