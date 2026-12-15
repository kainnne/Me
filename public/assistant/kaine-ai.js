// Kain³e AI（右下角）：kainnne.com 首頁版本（從 /me 的複本再改開場白與建議問題）。範本是 bot.kainnne.com 的 site/js/kaine-ai.js，規格在該專案 docs/Kaine-AI-樣式規格.md。
// 和範本的差別只有：素材路徑跟著這支檔案走、開場白與建議問題換成這一站、頁面內容優先用 window.kainnneAiContext()（正在看的那一區）、失敗時改成寫信。範本更新時重新複製再套這幾處。
// 外觀用監察機當吉祥物，但回答由 Kain³e AI 負責，不扮演監察機。
const ENDPOINT = "https://kainnne-gemini.chaos60649.workers.dev/api/guest-ai/chat";
const STORE = "home-kainnne-ai.v1";
const ASSET = (name) => new URL(name, import.meta.url).href;
const MAX = 1200;

const GREETING = "嗨，我是 Kain³e AI。想知道 Kain³e 有哪些產品、能幫你做什麼，或怎麼找 Kaine 合作，都可以問我。第一次提問需要喚醒服務，可能要多等十幾秒。";
const SUGGEST = ["這個網站在介紹什麼？", "Kain³e 有哪些產品？", "可以請 Kaine 幫忙做網站或 AI 工具嗎？", "怎麼聯絡 Kaine？"];
const STAGES = ["正在喚醒 Kain³e AI…", "讀取這一頁的內容…", "整理回答中…", "比平常久一點，還在處理…"];

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

// 回答常帶 Markdown：只處理粗體、連結、條列和換行，其餘照原文顯示。分號改成逗號，讀起來比較像人講話。
function rich(target, text) {
  target.replaceChildren();
  const lines = text.replace(/；/g, "，").replace(/\n{2,}/g, "\n").split("\n");
  lines.forEach((line, i) => {
    let body = line, out = target;
    const bullet = /^\s*(?:[-*•]|\d+[.)])\s+/.exec(line);
    if (bullet) {
      body = line.slice(bullet[0].length);
      out = el("span", "kai-li"); out.append(el("span", "kai-dot", /\d/.test(bullet[0]) ? bullet[0].trim() : "•"));
      target.append(out);
    }
    body = body.replace(/^#{1,4}\s+/, "").replace(/`([^`]+)`/g, "$1");
    const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s，。）)]+)|([\w.+-]+@[\w-]+\.[\w.-]+)/g;
    let last = 0, m;
    while ((m = re.exec(body))) {
      if (m.index > last) out.append(body.slice(last, m.index));
      if (m[1]) out.append(el("strong", null, m[1]));
      else {
        const a = el("a", null, m[2] || m[4] || m[5]);
        a.href = m[5] ? "mailto:" + m[5] : (m[3] || m[4]);
        if (!m[5]) { a.target = "_blank"; a.rel = "noopener"; }
        out.append(a);
      }
      last = re.lastIndex;
    }
    if (last < body.length) out.append(body.slice(last));
    if (!bullet && i < lines.length - 1 && !/^\s*(?:[-*•]|\d+[.)])\s+/.test(lines[i + 1])) target.append("\n");
    else if (!bullet && i < lines.length - 1) target.append(el("span", "kai-gap"));
    else if (bullet && i < lines.length - 1 && !/^\s*(?:[-*•]|\d+[.)])\s+/.test(lines[i + 1])) target.append(el("span", "kai-gap"));
  });
}

function pageInfo() {
  // /me 會提供「正在看的那一區」；其他頁面退回整頁 main 的文字。
  try {
    const c = typeof window.kainnneAiContext === "function" && window.kainnneAiContext();
    if (c && c.text) return { url: c.url || location.href, title: c.title || document.title, section: c.section || document.title, text: String(c.text).slice(0, 6000) };
  } catch { /* 退回整頁 */ }
  return { url: location.href, title: document.title, section: document.body.dataset.section || document.title, text: pageText() };
}

function pageText() {
  const parts = [...document.querySelectorAll("main h1, main h2, main h3, main p, main li, main dt, main dd")]
    .map(n => n.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
  return parts.join("\n").slice(0, 6000);
}

export function mount(launch) {
  const panel = el("section", "kai-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Kain³e AI");
  panel.hidden = true;

  // 吉祥物坐在面板左上緣：會眨眼，等待時左右晃、回答出來時跳一下。
  const mascot = el("span", "kai-mascot");
  mascot.setAttribute("aria-hidden", "true");
  const mImg = el("img"); mImg.src = ASSET("ww.webp"); mImg.alt = ""; mImg.width = 86; mImg.height = 95;
  const lidL = el("i", "kai-lid"); lidL.style.cssText = "--x:24.5%;--y:41.2%";
  const lidR = el("i", "kai-lid"); lidR.style.cssText = "--x:51.9%;--y:42%";
  mascot.append(mImg, lidL, lidR);
  const mood = (name) => { mascot.classList.remove("is-thinking", "is-happy", "is-sad"); if (name) { void mascot.offsetWidth; mascot.classList.add(name); } };

  const head = el("header", "kai-head");
  const title = el("div", "kai-title");
  // 字樣沿用 Kain³e 原本的 logo，打開面板時一筆一筆畫出來再上色。
  const mark = el("span", "kai-mark"); mark.setAttribute("aria-label", "Kain³e AI"); mark.setAttribute("role", "img");
  title.append(mark);
  let markReady = fetch(ASSET("kaine-ai-wordmark.svg")).then(r => r.text()).then(svg => {
    mark.innerHTML = svg.replace(/id="kwg"/, 'id="kwg-panel"').replace(/url\(#kwg\)/, "url(#kwg-panel)");
    mark.querySelectorAll("path").forEach((p, i) => {
      const len = Math.ceil(p.getTotalLength ? p.getTotalLength() : 3000);
      p.style.setProperty("--len", len); p.style.setProperty("--d", (i * 0.12) + "s");
    });
  }).catch(() => { mark.textContent = "Kain³e AI"; });
  const drawMark = () => markReady.then(() => { mark.classList.remove("draw"); void mark.offsetWidth; mark.classList.add("draw"); });
  const fresh = el("button", "kai-icon", "新對話"); fresh.type = "button";
  const close = el("button", "kai-icon kai-close"); close.type = "button"; close.setAttribute("aria-label", "關閉 Kain³e AI"); close.innerHTML = "<i></i><i></i>";
  head.append(title, fresh, close);

  const log = el("div", "kai-log"); log.setAttribute("aria-live", "polite");
  const chips = el("div", "kai-chips");
  const form = el("form", "kai-form");
  const input = el("textarea"); input.rows = 1; input.placeholder = "輸入你的問題"; input.setAttribute("aria-label", "輸入你的問題"); input.maxLength = MAX;
  const send = el("button", "kai-send", "送出"); send.type = "submit"; send.disabled = true;
  form.append(input, send);
  panel.append(mascot, head, log, chips, form);
  document.body.append(panel);

  let turns = [];
  try { turns = JSON.parse(sessionStorage.getItem(STORE) || "[]").filter(t => t.state === "done"); } catch { turns = []; }
  let busy = null;
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(turns.slice(-12))); } catch { /* 無痕模式 */ } };

  function bubble(role, text) {
    const row = el("div", `kai-row ${role}`);
    if (role === "bot") { const a = el("img"); a.src = ASSET("ww.webp"); a.alt = ""; a.width = 26; a.height = 29; row.append(a); }
    const p = el("p"); if (role === "bot") rich(p, text); else p.textContent = text;
    row.append(p); log.append(row); log.scrollTop = log.scrollHeight; return p;
  }
  function render() {
    log.replaceChildren();
    bubble("bot", GREETING);
    for (const t of turns) { bubble("me", t.q); bubble("bot", t.a); }
    chips.replaceChildren(...(turns.length ? [] : SUGGEST.map(q => { const b = el("button", "kai-chip", q); b.type = "button"; b.addEventListener("click", () => ask(q)); return b; })));
  }

  async function ask(raw) {
    const q = raw.trim();
    if (!q || busy) return;
    chips.replaceChildren();
    bubble("me", q);
    input.value = ""; send.disabled = true; input.style.height = "";
    const p = bubble("bot", "");
    p.classList.add("kai-wait");
    const dots = el("span", "kai-typing"); dots.append(el("i"), el("i"), el("i"));
    const status = el("small");
    p.replaceChildren(dots, status);
    mood("is-thinking");
    const started = performance.now();
    const tick = () => {
      const s = (performance.now() - started) / 1000;
      status.textContent = `${STAGES[s < 4 ? 0 : s < 9 ? 1 : s < 18 ? 2 : 3]} ${Math.floor(s)} 秒`;
    };
    tick();
    const timer = setInterval(tick, 1000);
    const controller = new AbortController();
    busy = controller;
    send.textContent = "停止"; send.disabled = false;
    const history = turns.slice(-4).flatMap(t => [{ role: "user", content: t.q }, { role: "assistant", content: t.a }]);
    let answer = "";
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ message: q, originalMessage: q, history, anonymous: true,
          page: pageInfo() }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok === true && typeof data.answer === "string" && data.answer.trim()) answer = data.answer.trim();
    } catch { /* 下方統一處理 */ }
    clearInterval(timer);
    p.classList.remove("kai-wait");
    if (answer) { rich(p, answer); turns.push({ q, a: answer, state: "done" }); save(); mood("is-happy"); }
    else if (controller.signal.aborted) { p.textContent = "已停止回答。"; mood(null); }
    else { mood("is-sad"); p.textContent = "連線不太順，請稍後再試一次。也可以直接寫信給 Kaine。"; const a = el("a", "kai-link", "寫信給 Kaine"); a.href = "mailto:ryanzhu@kainnne.com"; p.after(a); }
    busy = null; send.textContent = "送出"; send.disabled = !input.value.trim();
    log.scrollTop = log.scrollHeight;
  }

  form.addEventListener("submit", e => { e.preventDefault(); if (busy) busy.abort(); else ask(input.value); });
  input.addEventListener("focus", () => setTimeout(fit, 60));
  input.addEventListener("input", () => { send.disabled = !busy && !input.value.trim(); input.style.height = ""; input.style.height = Math.min(input.scrollHeight, 120) + "px"; });
  input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); form.requestSubmit(); } });
  fresh.addEventListener("click", () => { if (busy) busy.abort(); turns = []; save(); render(); input.focus(); });

  // 手機：面板改成貼齊「看得到的那塊畫面」（visualViewport）。鍵盤打開時畫面變矮，面板跟著變矮，
  // 輸入框永遠在鍵盤正上方，不會被推出畫面或整頁亂跳。
  const phone = matchMedia("(max-width: 560px)");
  const vv = window.visualViewport;
  const fit = () => {
    if (!phone.matches || panel.hidden) return;
    const h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0;
    panel.style.setProperty("--kai-top", top + "px");
    panel.style.setProperty("--kai-h", h + "px");
    log.scrollTop = log.scrollHeight;
  };
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  addEventListener("resize", fit);
  const lock = on => document.documentElement.classList.toggle("kai-lock", on && phone.matches);

  function setOpen(open) {
    launch.setAttribute("aria-expanded", open);
    lock(open);
    if (open) { panel.hidden = false; fit(); mood("is-happy"); drawMark(); requestAnimationFrame(() => panel.classList.add("open")); if (!phone.matches) input.focus({ preventScroll: true }); log.scrollTop = log.scrollHeight; }
    else { panel.classList.remove("open"); setTimeout(() => { if (launch.getAttribute("aria-expanded") === "false") panel.hidden = true; }, 280); }
  }
  close.addEventListener("click", () => { setOpen(false); launch.focus(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { setOpen(false); launch.focus(); } });
  render();
  return { toggle: () => setOpen(panel.hidden) };
}
