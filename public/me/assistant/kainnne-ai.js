const STORAGE_KEY = "kainnne-ai.conversation.v1";
const ENDPOINT = "https://kainnne-gemini.chaos60649.workers.dev/api/guest-ai/chat";
const MAX_QUESTION = 1200;

const copy = {
  zh: {
    greeting: "我是 Kain³e AI。想知道 Kaine 的作品、音樂或經歷，可以從下面選一題，也可以直接問我。",
    subtitle: "回答依據 Kaine 的公開筆記",
    questions: {
      profile: ["Kaine 現在在做什麼？", "他的三個職稱各負責什麼？"],
      projects: ["Aurelodia 是什麼樣的遊戲？", "視覺小說是怎麼做出來的？"],
      skills: ["他的 AI 系統架構做過哪些專案？", "他怎麼和 AI 分工？"],
      works: ["他的音樂經歷有哪些？", "kainnne.com 是怎麼做的？"],
      design: ["這個網站用了哪些技術？", "他的前端設計有什麼原則？"],
    },
    general: ["Kaine 是誰？", "怎麼跟 Kaine 合作？"],
    stages: ["讀取 Kaine 的筆記…", "對照你正在看的內容…", "整理回答中…", "比平常久一點，還在處理…"],
    fresh: "新對話", close: "關閉 Kain³e AI", log: "對話紀錄", input: "輸入你的問題",
    send: "送出", stop: "停止", stopped: "已停止回答。", done: "回答完成。",
    interrupted: "上次的回答中斷了，可重新提問。", error: "連線中斷了，請再試一次。",
    length: "單則提問最多 1,200 字。",
  },
  en: {
    greeting: "I’m Kain³e AI. Ask me about Kaine’s work, music or background. Pick a question below or write your own.",
    subtitle: "Answers are based on Kaine’s public notes",
    questions: {
      profile: ["What is Kaine working on now?", "What does each of his three roles involve?"],
      projects: ["What kind of game is Aurelodia?", "How was the visual novel made?"],
      skills: ["Which projects involved AI system design?", "How does he share the work with AI?"],
      works: ["What’s his background in music?", "How was kainnne.com built?"],
      design: ["What technology powers this site?", "What guides his front-end design?"],
    },
    general: ["Who is Kaine?", "How can I work with Kaine?"],
    stages: ["Reading Kaine’s notes…", "Checking the section you’re viewing…", "Putting the answer together…", "Taking a little longer than usual…"],
    fresh: "New chat", close: "Close Kain³e AI", log: "Conversation", input: "Enter your question",
    send: "Send", stop: "Stop", stopped: "Answer stopped.", done: "Answer complete.",
    interrupted: "The previous answer was interrupted. You can ask again.", error: "Connection lost. Please try again.",
    length: "Keep each question to 1,200 characters or fewer.",
  },
};

function language() {
  return /^en(?:-|$)/i.test(document.documentElement.lang) ? "en" : "zh";
}

function context() {
  const fallback = { url: location.href, title: document.title };
  try {
    return window.kainnneAiContext?.() ?? fallback;
  } catch {
    return fallback;
  }
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function allowedHref(value) {
  if (value.startsWith("#")) return value;
  if (!/^https:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

// Render text nodes only. Markdown never goes through an HTML parser.
function inline(node, text) {
  const tokens = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^\s()]+)\)/g;
  let start = 0;
  for (const match of text.matchAll(tokens)) {
    node.append(text.slice(start, match.index));
    if (match[1]) { const strong = element("strong"); inline(strong, match[1]); node.append(strong); }
    else {
      const href = allowedHref(match[3]);
      if (href) {
        const link = element("a", "", match[2]);
        link.setAttribute("href", href);
        if (!href.startsWith("#")) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        node.append(link);
      } else node.append(match[2]);
    }
    start = match.index + match[0].length;
  }
  node.append(text.slice(start));
}

export function renderMarkdown(text) {
  const fragment = document.createDocumentFragment();
  let block = null;
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (!line.trim()) { block = null; continue; }
    const item = /^\s*(?:([-*+])|\d+[.)])\s+(.+)$/.exec(line);
    const tag = item ? (item[1] ? "ul" : "ol") : "p";
    if (block?.localName !== tag) {
      block = element(tag);
      fragment.append(block);
    }
    if (item) {
      const li = element("li");
      inline(li, item[2]);
      block.append(li);
    } else {
      if (block.hasChildNodes()) block.append("\n");
      inline(block, line);
    }
  }
  return fragment;
}

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(turn => turn && typeof turn.question === "string" && typeof turn.answer === "string")
      .map(turn => ({
        question: turn.question, answer: turn.answer,
        state: ["done", "error", "stopped"].includes(turn.state) ? turn.state : "interrupted",
        message: typeof turn.message === "string" ? turn.message : "",
      }));
  } catch {
    return [];
  }
}

export function mount(launcher) {
  const panel = element("dialog", "kainnne-ai-panel");
  panel.id = "kainnne-ai-panel";
  panel.setAttribute("aria-labelledby", "kainnne-ai-title");
  panel.setAttribute("data-lenis-prevent", "");

  const head = element("header", "kainnne-ai-head");
  const heading = element("div");
  const title = element("h2");
  title.id = "kainnne-ai-title";
  title.append(element("span", "kainnne-ai-brand", "Kain³e"), " AI");
  const subtitle = element("p");
  heading.append(title, subtitle);
  const fresh = element("button", "kainnne-ai-new");
  const dismiss = element("button", "kainnne-ai-close", "×");
  fresh.type = dismiss.type = "button";
  dismiss.autofocus = true;
  head.append(heading, fresh, dismiss);

  const scroll = element("div", "kainnne-ai-scroll");
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  const greeting = element("p", "kainnne-ai-greeting");
  const chips = element("div", "kainnne-ai-chips");
  const thread = element("div", "kainnne-ai-thread");
  scroll.append(greeting, chips, thread);

  const form = element("form", "kainnne-ai-compose");
  const input = element("textarea");
  input.rows = 1;
  const submit = element("button", "kainnne-ai-submit");
  submit.type = "submit";
  form.append(input, submit);
  const live = element("span", "kainnne-ai-sr");
  live.setAttribute("role", "status");
  live.setAttribute("aria-live", "polite");
  live.setAttribute("aria-atomic", "true");
  panel.append(head, scroll, form, live);
  document.body.append(panel);
  launcher.setAttribute("aria-controls", panel.id);
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.setAttribute("aria-expanded", "false");

  let turns = restore();
  let active = null;
  let labels = copy[language()];

  function save() {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(turns)); }
    catch { /* Keep the in-memory conversation when storage is unavailable. */ }
  }

  function drawQuestions() {
    const key = context().sectionKey;
    const questions = labels.questions;
    const section = Object.hasOwn(questions, key) ? questions[key] : questions.profile;
    chips.replaceChildren();
    for (const question of [...section, ...labels.general]) {
      const button = element("button", "", question);
      button.type = "button";
      chips.append(button);
    }
  }

  function controls() {
    fresh.hidden = !turns.length;
    fresh.disabled = input.readOnly = Boolean(active);
    greeting.hidden = chips.hidden = turns.length > 0;
    submit.textContent = active ? labels.stop : labels.send;
    submit.setAttribute("aria-busy", String(Boolean(active)));
    submit.disabled = !active && !input.value.trim();
  }

  function appendTurn(turn) {
    const row = element("div", "kainnne-ai-turn");
    const reply = element("div", "kainnne-ai-answer");
    row.append(element("p", "kainnne-ai-question", turn.question), reply);
    thread.append(row);
    if (turn.state === "done") reply.append(renderMarkdown(turn.answer));
    else if (turn.state !== "working") reply.textContent = turn.message || labels[turn.state];
    return reply;
  }

  // Only the separate live region announces phase changes. The clock is visual.
  function updateWait() {
    const { started, status, clock } = active;
    const seconds = Math.floor((performance.now() - started) / 1000);
    const phase = seconds >= 15 ? 3 : seconds >= 7 ? 2 : seconds >= 3 ? 1 : 0;
    const text = labels.stages[phase];
    if (status.textContent !== text) {
      status.textContent = text;
      live.textContent = text;
    }
    clock.textContent = "· " + seconds + "s";
  }

  function refresh() {
    const lang = language();
    labels = copy[lang];
    panel.lang = lang === "en" ? "en" : "zh-Hant";
    subtitle.textContent = labels.subtitle;
    greeting.textContent = labels.greeting;
    fresh.textContent = labels.fresh;
    dismiss.setAttribute("aria-label", labels.close);
    input.setAttribute("aria-label", labels.input);
    input.placeholder = labels.input;
    if (input.validity.customError) input.setCustomValidity(labels.length);
    scroll.setAttribute("aria-label", labels.log);
    if (!turns.length) drawQuestions();
    turns.forEach((turn, i) => {
      if (turn.state !== "done" && turn.state !== "working") {
        thread.children[i].lastElementChild.textContent = turn.message || labels[turn.state];
      }
    });
    if (active) updateWait();
    controls();
  }

  function finish(request, state, text = "") {
    if (active !== request) return;
    const { reply, turn, timer } = request;
    clearInterval(timer);
    const follow = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 72;
    const focusInput = panel.open && document.activeElement === submit;
    turn.state = state;
    if (state === "done") {
      turn.answer = text;
      reply.replaceChildren(renderMarkdown(text));
    } else {
      turn.message = text;
      reply.textContent = text || labels[state];
    }
    active = null;
    controls();
    if (follow) scroll.scrollTop = scroll.scrollHeight;
    if (focusInput) input.focus({ preventScroll: true });
    live.textContent = text && state === "error" ? text : labels[state];
    save();
  }

  async function ask(raw) {
    const message = raw.trim();
    if (!message || active) return;
    if ([...message].length > MAX_QUESTION) {
      input.setCustomValidity(labels.length);
      input.reportValidity();
      return;
    }
    input.setCustomValidity("");
    const { url = location.href, title = document.title, section, text } = context();
    const history = turns.filter(turn => turn.state === "done").slice(-4).flatMap(turn => [
      { role: "user", content: turn.question }, { role: "assistant", content: turn.answer },
    ]);
    const turn = { question: message, answer: "", message: "", state: "working" };
    turns.push(turn);
    const reply = appendTurn(turn);
    const wait = element("div", "kainnne-ai-wait");
    const spinner = element("span", "kainnne-ai-spinner");
    const status = element("span");
    const clock = element("small", "kainnne-ai-clock");
    spinner.setAttribute("aria-hidden", "true");
    clock.setAttribute("aria-hidden", "true");
    wait.append(spinner, status, clock);
    reply.append(wait);
    const controller = new AbortController();
    const request = { controller, turn, reply, status, clock, started: performance.now() };
    active = request;
    input.value = "";
    controls();
    submit.focus({ preventScroll: true });
    updateWait();
    request.timer = setInterval(updateWait, 1000);
    scroll.scrollTop = scroll.scrollHeight;
    save();
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ message, originalMessage: message, history, anonymous: true, page: { url, title, section, text } }),
      });
      const result = await response.json();
      if (response.ok && result?.ok === true && typeof result.answer === "string" && result.answer.trim()) {
        finish(request, "done", result.answer);
      } else {
        finish(request, "error", typeof result?.error === "string" ? result.error : "");
      }
    } catch {
      finish(request, controller.signal.aborted ? "stopped" : "error");
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (active) {
      const request = active;
      request.controller.abort();
      finish(request, "stopped");
    } else void ask(input.value);
  });
  input.addEventListener("input", () => {
    input.setCustomValidity("");
    submit.disabled = !active && !input.value.trim();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      if (!active) void ask(input.value);
    }
  });
  chips.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) void ask(button.textContent);
  });
  fresh.addEventListener("click", () => {
    if (active) return;
    turns = [];
    save();
    thread.replaceChildren();
    input.value = "";
    input.setCustomValidity("");
    live.textContent = "";
    refresh();
    scroll.scrollTop = 0;
    input.focus({ preventScroll: true });
  });

  function fitViewport() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    panel.style.setProperty("--kai-visible-height", viewport.height + "px");
    panel.style.setProperty("--kai-keyboard-inset", Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + "px");
  }

  function close() {
    if (panel.open) panel.close();
  }
  dismiss.addEventListener("click", close);
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  });
  panel.addEventListener("close", () => {
    if (panel.open) return;
    window.visualViewport?.removeEventListener("resize", fitViewport);
    window.visualViewport?.removeEventListener("scroll", fitViewport);
    launcher.hidden = false;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus({ preventScroll: true });
  });
  panel.addEventListener("click", event => {
    if (event.target.closest('a[href^="#"]')) { close(); return; }
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  window.addEventListener("hashchange", close);
  window.addEventListener("pagehide", save);
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  turns.forEach(appendTurn);

  return {
    open() {
      if (panel.open) return;
      refresh();
      fitViewport();
      panel.showModal();
      window.visualViewport?.addEventListener("resize", fitViewport);
      window.visualViewport?.addEventListener("scroll", fitViewport);
      launcher.setAttribute("aria-expanded", "true");
      launcher.hidden = true;
      dismiss.focus({ preventScroll: true });
      scroll.scrollTop = scroll.scrollHeight;
    },
    close,
  };
}
