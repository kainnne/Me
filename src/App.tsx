import {
  ArrowDown,
  ArrowUpRight,
  BookOpenText,
  Code2,
  Grid2X2,
  Mail,
  MonitorDown,
  Music2,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import { MeshGradient } from "@paper-design/shaders-react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import aboutEnglishContent from "./content/about.en.md?qa";
import aboutChineseContent from "./content/about.md?qa";
import { projects, type Project, type SiteLanguage } from "./projects";
import { navigationThemeReducer } from "./navigationTheme";
import { assistantUrl, initialLanguage } from "./assistantNavigation";
import type { AboutQaCategory, AboutQaQuestion } from "./content/about-qa";
import type { CSSProperties } from "react";

const EMAIL = "ryanzhu@kainnne.com";
const GMAIL = "kaine60649@gmail.com";
const INSTAGRAM = "https://www.instagram.com/kaine_z_/";
const YOUTUBE_MUSIC = "https://music.youtube.com/channel/UCRk-djUeDdJ31-kcfAKKWwQ?si=engK-FXHeyWAduh6";
const titleLetters = Array.from("Kaine.");
const disciplines = ["Knowledge", "AI", "Nuance", "Narrative", "Novelty", "Experience"];
const brandTagline: Record<SiteLanguage, string> = {
  zh: "最前沿的 AI 技術，最細膩的人文藝術團隊。",
  en: "A team with cutting-edge AI expertise and a deep appreciation for art and culture.",
};
const personalIntroduction: Record<SiteLanguage, string> = {
  en: "Kaine's personal website.",
  zh: "kaine 的個人網頁。",
};
const performancePhotos = [
  { src: "/photos/performance-01.jpg", shape: "wide", position: "62% 50%" },
  { src: "/photos/performance-02.jpg", shape: "square", position: "50% 42%" },
  { src: "/photos/performance-03.jpg", shape: "wide", position: "62% 70%" },
  { src: "/photos/performance-04.jpg", shape: "tall", position: "50% 44%" },
  { src: "/photos/performance-05.jpg", shape: "tall", position: "50% 46%" },
  { src: "/photos/performance-06.jpg", shape: "square", position: "52% 42%" },
  { src: "/photos/performance-07.jpg", shape: "tall", position: "50% 40%" },
  { src: "/photos/performance-08.jpg", shape: "square", position: "50% 42%" },
  { src: "/photos/performance-09.jpg", shape: "tall", position: "50% 36%" },
  { src: "/photos/performance-10.jpg", shape: "wide", position: "66% 48%" },
  { src: "/photos/performance-11.jpg", shape: "tall", position: "50% 44%" },
  { src: "/photos/performance-12.jpg", shape: "wide", position: "42% 50%" },
  { src: "/photos/performance-13.jpg", shape: "wide", position: "45% 50%" },
  { src: "/photos/performance-14.jpg", shape: "tall", position: "50% 42%" },
  { src: "/photos/performance-15.jpg", shape: "wide", position: "54% 48%" },
  { src: "/photos/performance-16.jpg", shape: "square", position: "55% 42%" },
];
type AboutQuestionContent = AboutQaQuestion;
type AboutCategoryContent = AboutQaCategory;

const aboutTitle = "Q&A";

const personalAboutContent: Record<SiteLanguage, AboutCategoryContent[]> = {
  en: aboutEnglishContent,
  zh: aboutChineseContent,
};


function InstagramMark() {
  return <span className="instagram-mark" aria-hidden="true" />;
}

function PhotoLoop({ photos, copy }: { photos: typeof performancePhotos; copy: string }) {
  return (
    <div className="photo-loop">
      {photos.map((photo, index) => (
        <div className={`photo-frame photo-${photo.shape}`} key={`${copy}-${photo.src}`}>
          <img
            src={photo.src}
            alt=""
            loading={index < 4 && copy === "a" ? "eager" : "lazy"}
            decoding="async"
            style={{ objectPosition: photo.position }}
          />
        </div>
      ))}
    </div>
  );
}

function PerformanceGallery() {
  const reversePhotos = [...performancePhotos.slice(8), ...performancePhotos.slice(0, 8)];

  return (
    <div className="performance-gallery" aria-hidden="true">
      <div className="photo-rail rail-left">
        <div className="photo-rail-track">
          <PhotoLoop photos={performancePhotos} copy="a" />
          <PhotoLoop photos={performancePhotos} copy="b" />
        </div>
      </div>
      <div className="photo-rail rail-right">
        <div className="photo-rail-track">
          <PhotoLoop photos={reversePhotos} copy="c" />
          <PhotoLoop photos={reversePhotos} copy="d" />
        </div>
      </div>
    </div>
  );
}

function GeminiPortal({ language }: { language: SiteLanguage }) {
  return (
    <a id="gemini" className="gemini-entry intro-rise" style={{ "--intro-delay": "760ms" } as CSSProperties} href={assistantUrl(language)}>
      <span className="gemini-entry-wordmark">Get Started</span>
    </a>
  );
}

// Kain³e AI launcher: the first click loads public/assistant/kaine-ai.{css,js}; later clicks only toggle the panel.
type KaineAiPanel = { toggle: () => void };
function KaineAiLauncher() {
  const launchRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<KaineAiPanel | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const onClick = async () => {
    if (panelRef.current) return panelRef.current.toggle();
    if (busy || !launchRef.current) return;
    setBusy(true);
    setFailed(false);
    const css = document.createElement("link");
    try {
      css.rel = "stylesheet";
      css.href = "/assistant/kaine-ai.css?v=1";
      const styled = new Promise((resolve, reject) => { css.onload = resolve; css.onerror = reject; });
      document.head.append(css);
      const moduleUrl = "/assistant/kaine-ai.js?v=1";
      const [mod] = await Promise.all([import(/* @vite-ignore */ moduleUrl), styled]);
      panelRef.current = mod.mount(launchRef.current) as KaineAiPanel;
      panelRef.current.toggle();
    } catch {
      css.remove();
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        ref={launchRef}
        className="kai-launch"
        type="button"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-busy={busy || undefined}
        aria-label="Kain³e AI"
        title="Kain³e AI"
        onClick={onClick}
      >
        <span className="kai-face"><img src="/assistant/ww.webp" alt="" width={40} height={44} /></span>
      </button>
      {failed && <p className="ai-notice" role="status">無法開啟 Kain³e AI，請再點一次。</p>}
    </>
  );
}

function DreamBackground({ mood }: { mood: "dream" | "dusk" }) {
  const reduceMotion = useReducedMotion();
  const colors = mood === "dream"
    ? ["#fffafc", "#ffd8e7", "#f6c8ff", "#cddcff", "#c9fff0", "#ffb7ce", "#ffffff"]
    : ["#160b19", "#3c1733", "#56284c", "#273450", "#21463f", "#742d58"];

  // The prerendered page paints a static CSS version of these colours; the WebGL mesh
  // fades in over it once it has drawn, so the first paint and the live scene match.
  const [live, setLive] = useState(false);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setLive(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);

  return (
    <div className={`dream-background${live ? " is-live" : ""}`} aria-hidden="true">
      <MeshGradient
        colors={colors}
        distortion={0.82}
        swirl={0.42}
        grainMixer={0.08}
        grainOverlay={0.05}
        speed={reduceMotion ? 0 : 0.16}
        style={{ width: "100%", height: "100%" }}
      />
      <div className="dream-background-wash" />
      <div className="dream-background-pointer" />
    </div>
  );
}

function usePageEffects() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.3 });

  useEffect(() => {
    const root = document.documentElement;
    const handlePointer = (event: PointerEvent) => {
      root.style.setProperty("--mouse-x", `${event.clientX}px`);
      root.style.setProperty("--mouse-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", handlePointer, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointer);
  }, []);

  return smoothProgress;
}

function ProjectCard({ project, language }: { project: Project; language: SiteLanguage }) {
  const Icon = project.id === "lumareader"
    ? MonitorDown
    : project.id === "wikinb"
      ? BookOpenText
      : project.id === "stories"
        ? BookOpenText
        : project.id === "learning"
          ? BookOpenText
          : project.id === "development" || project.id === "ai-tools"
            ? Grid2X2
            : project.id === "about"
              ? UserRound
              : Workflow;
  const features = project.features.map((feature) => feature[language]);
  // Pages on this site (About Me) open in place; other products open a new tab.
  const onSite = project.href?.startsWith("https://kainnne.com/") ?? false;

  const handleMove = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <motion.article
      className={`project-card tone-${project.color}`}
      onPointerMove={handleMove}
      whileHover={{ y: -8, scale: 1.012 }}
      whileTap={{ y: -8, scale: 1.012 }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
    >
      <div className="project-spotlight" aria-hidden="true" />

      <div className="project-card-head">
        <span className="project-number">{project.number}</span>
        <motion.span className="project-icon" whileHover={{ rotate: -8, scale: 1.08 }}>
          {project.logo ? (
            <>
              <img className="project-logo project-logo-light" src={project.logo.light} alt="" width={26} height={26} />
              <img className="project-logo project-logo-dark" src={project.logo.dark} alt="" width={26} height={26} />
            </>
          ) : (
            <Icon size={22} strokeWidth={1.7} />
          )}
        </motion.span>
      </div>

      <div className="project-copy">
        <p className="project-eyebrow">{typeof project.eyebrow === "string" ? project.eyebrow : project.eyebrow[language]}</p>
        <h2>{project.title}</h2>
        <p className="project-description" lang={language === "en" ? "en" : "zh-Hant"}>
          {project.description[language]}
        </p>
      </div>

      <ul
        className="feature-list"
        aria-label={`${project.title} ${language === "en" ? "features" : "功能"}`}
        lang={language === "en" ? "en" : "zh-Hant"}
      >
        {features.map((feature, featureIndex) => (
          <motion.li key={feature} whileHover={{ x: 4 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>
            <span>{String(featureIndex + 1).padStart(2, "0")}</span>{feature}
          </motion.li>
        ))}
      </ul>

      <div className="project-card-actions">
        {project.href && (
          <motion.a
            href={project.href}
            {...(onSite ? {} : { target: "_blank", rel: "noreferrer" })}
            whileHover={{ y: -3 }}
            whileTap={{ y: -3 }}
          >
            <span>Open</span><ArrowUpRight size={16} />
          </motion.a>
        )}
        {project.source && (
          <motion.a className="project-source-link" href={project.source} target="_blank" rel="noreferrer" whileHover={{ y: -3 }} whileTap={{ y: -3 }}>
            <Code2 size={16} /><span>GitHub</span>
          </motion.a>
        )}
      </div>
    </motion.article>
  );
}

function ContactPopover({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="contact-popover"
          role="dialog"
          aria-label="Contact"
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 330, damping: 27 }}
        >
          <div className="contact-popover-head">
            <span>Contact</span>
            <button type="button" onClick={onClose} aria-label="關閉聯絡方式"><X size={16} /></button>
          </div>
          <motion.a href={`mailto:${EMAIL}`} onClick={onClose} whileHover={{ x: 4 }} whileTap={{ x: 4 }}>
            <Mail size={18} /><span><strong>EMAIL</strong><small>{EMAIL}</small></span><ArrowUpRight size={15} />
          </motion.a>
          <motion.a href={`mailto:${GMAIL}`} onClick={onClose} whileHover={{ x: 4 }} whileTap={{ x: 4 }}>
            <Mail size={18} /><span><strong>Gmail</strong><small>{GMAIL}</small></span><ArrowUpRight size={15} />
          </motion.a>
          <motion.a href={INSTAGRAM} target="_blank" rel="noreferrer" onClick={onClose} whileHover={{ x: 4 }} whileTap={{ x: 4 }}>
            <InstagramMark /><span><strong>Instagram</strong><small>@kaine_z_</small></span><ArrowUpRight size={15} />
          </motion.a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProjectsPopover({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="projects-popover"
          role="dialog"
          aria-label="Products"
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 330, damping: 27 }}
        >
          <div className="projects-popover-head">
            <span>Products</span>
            <button type="button" onClick={onClose} aria-label="關閉產品選單"><X size={16} /></button>
          </div>
          <nav aria-label="選擇產品">
            {projects.map((project) => (
              <motion.a
                href={`#project-${project.id}`}
                key={project.id}
                onClick={onClose}
                whileHover={{ x: 4 }}
                whileTap={{ x: 4 }}
              >
                <span>{project.number}</span>
                <strong>{project.title}</strong>
                <ArrowDown size={15} />
              </motion.a>
            ))}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AboutQuestion({
  question,
  html,
  categoryIndex,
  index,
}: AboutQuestionContent & { categoryIndex: number; index: number }) {
  const [open, setOpen] = useState(false);
  const answerId = `about-answer-${categoryIndex}-${index}`;

  return (
    <article className={`about-question${open ? " is-open" : ""}`}>
      <motion.button
        type="button"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={() => setOpen((value) => !value)}
        whileHover={{ x: 4 }}
        whileTap={{ x: 4 }}
      >
        <span>{String(index + 1).padStart(2, "0")}</span>
        <strong>{question}</strong>
        <ArrowDown size={18} />
      </motion.button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={answerId}
            className="about-answer-wrap"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="about-answer" dangerouslySetInnerHTML={{ __html: html }} />
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

function AboutCategory({
  title,
  questions,
  index,
}: AboutCategoryContent & { index: number }) {
  const [open, setOpen] = useState(false);
  const categoryId = `about-category-${index}`;

  return (
    <article className={`about-category${open ? " is-open" : ""}`}>
      <motion.button
        className="about-category-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={categoryId}
        onClick={() => setOpen((value) => !value)}
        whileHover={{ x: 4 }}
        whileTap={{ x: 4 }}
      >
        <span className="about-category-index">{String(index + 1).padStart(2, "0")}</span>
        <strong>{title}</strong>
        <span className="about-category-count">{questions.length}</span>
        <ArrowDown size={19} />
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={categoryId}
            className="about-category-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="about-questions">
              {questions.map((question, questionIndex) => (
                <AboutQuestion
                  key={question.question}
                  {...question}
                  categoryIndex={index}
                  index={questionIndex}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

function AboutSection({
  language,
  content,
  defaultOpen = false,
}: {
  language: SiteLanguage;
  content: Record<SiteLanguage, AboutCategoryContent[]>;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const categories = content[language];
  const questionCount = categories.reduce((total, category) => total + category.questions.length, 0);

  return (
    <section id="about" className="about section-shell" aria-labelledby="about-title">
      <div className={`about-panel${open ? " is-open" : ""}`}>
        <motion.button
          className="about-master-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="about-categories"
          onClick={() => setOpen((value) => !value)}
          whileHover={{ y: -3 }}
          whileTap={{ y: -3 }}
        >
          <h2 id="about-title">{aboutTitle}</h2>
          <span>{questionCount}</span>
          <ArrowDown size={24} />
        </motion.button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="about-categories"
              className="about-master-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="about-categories" lang={language === "en" ? "en" : "zh-Hant"}>
                {categories.map((category, index) => (
                  <AboutCategory key={category.title} {...category} index={index} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function App({ path }: { path?: string }) {
  const isPersonalArchive = /^\/me(?:\/|$)/.test(path ?? window.location.pathname);
  const [{ menu, mood }, dispatchNavigation] = useReducer(navigationThemeReducer, {
    menu: null,
    mood: "dream",
  });
  const projectsOpen = menu === "products";
  const contactOpen = menu === "contact";
  const navigationRef = useRef<HTMLElement>(null);
  const closeMenu = () => dispatchNavigation({ type: "close-menu" });
  const [language, setLanguage] = useState<SiteLanguage>(() => {
    if (typeof window === "undefined") return "zh";
    let saved = null;
    try { saved = window.localStorage.getItem("kainnne-language"); } catch { /* ignore */ }
    return initialLanguage(window.location.search, saved);
  });
  const scrollProgress = usePageEffects();
  const [activeDisciplines, setActiveDisciplines] = useState<number[]>([]);

  useLayoutEffect(() => {
    document.documentElement.dataset.mood = mood;
  }, [mood]);

  useEffect(() => {
    // A client render (English visitors, dev server) replaced the prerendered page:
    // show it and deal in the fresh cards. Hydrated pages were already handled inline.
    const root = document.documentElement;
    if (root.dataset.prerender === "match") return;
    root.dataset.prerender = "client";
    window.kainnneDealCards?.();
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "zh-Hant";
    try { window.localStorage.setItem("kainnne-language", language); } catch { /* ignore */ }
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", language === "en" ? "en" : "zh-TW");
      window.history.replaceState(window.history.state, "", url);
    }
  }, [language]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dispatchNavigation({ type: "close-menu" });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onPointerDown = (event: PointerEvent) => {
      // Both menu triggers share this boundary, so switching menus never closes first.
      if (navigationRef.current && !navigationRef.current.contains(event.target as Node)) {
        dispatchNavigation({ type: "close-menu" });
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menu]);

  return (
    <MotionConfig reducedMotion="user">
      <DreamBackground mood={mood} />
      <a className="skip-link" href="#main">跳至主要內容</a>
      <motion.div className="scroll-progress" style={{ scaleX: scrollProgress }} aria-hidden="true" />
      <div className="page-grain" aria-hidden="true" />

      <header className="site-header">
        {isPersonalArchive ? (
          <nav className="site-nav site-nav-personal" aria-label="主站導覽">
            <motion.a
              className="home-nav-link"
              href="/"
              whileHover={{ y: -2 }}
              whileTap={{ y: -2 }}
            >
              <span>kainnne.com</span>
              <ArrowUpRight size={15} />
            </motion.a>
          </nav>
        ) : (
          <nav className="site-nav" aria-label="主要導覽" ref={navigationRef}>
            <div className="projects-control">
              <motion.button
                className="nav-projects"
                type="button"
                onClick={() => dispatchNavigation({ type: "toggle-menu", menu: "products" })}
                aria-expanded={projectsOpen}
                aria-haspopup="dialog"
                whileHover={{ y: -2 }}
                whileTap={{ y: -2 }}
              >
                Products
              </motion.button>
              <ProjectsPopover open={projectsOpen} onClose={closeMenu} />
            </div>
            <div className="contact-control">
              <motion.button
                className="contact-nav-button"
                type="button"
                onClick={() => dispatchNavigation({ type: "toggle-menu", menu: "contact" })}
                aria-expanded={contactOpen}
                aria-haspopup="dialog"
                whileHover={{ y: -2 }}
                whileTap={{ y: -2 }}
              >
                Contact
              </motion.button>
              <ContactPopover open={contactOpen} onClose={closeMenu} />
            </div>
          </nav>
        )}

        <button
          type="button"
          className="site-language-switch"
          aria-label={language === "zh" ? "切換至英文" : "Switch to Chinese"}
          lang={language === "zh" ? "en" : "zh-Hant"}
          onClick={() => setLanguage((current) => current === "zh" ? "en" : "zh")}
        >
          {language === "zh" ? "EN" : "中文"}
        </button>
      </header>

      <main id="main">
        <section id="top" className="hero section-shell">
          {isPersonalArchive && <PerformanceGallery />}
          <div className="hero-center">
            <p className="translate-note intro-rise" style={{ "--intro-delay": "0ms" } as CSSProperties}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h8M8 3v2M10.5 5c-.6 3.6-2.8 6.4-6.5 8M6 8.5c1 1.8 2.6 3.2 4.6 4" /><path d="m12.5 21 4-9 4 9M14 18h5" /></svg>
              <span>
                <span lang="zh-Hant">請不要使用 Google 或其他瀏覽器的網頁翻譯，可能會讓功能失效或文字顯示錯誤。網站右上角有中文 / EN 切換。</span>
                <span lang="en">Please don’t use Google Translate or other browser translation. It can break features and garble text. Use the 中文 / EN switch at the top right.</span>
              </span>
            </p>
            {isPersonalArchive && <p
              className="hero-kicker intro-rise"
              style={{ "--intro-delay": "60ms" } as CSSProperties}
              lang={language === "en" ? "en" : "zh-Hant"}
            >
              {personalIntroduction[language]}
            </p>}
            <div className="hero-title-interaction">
              <motion.h1 className="hero-title" aria-label="Kain³e" whileHover="hover" whileTap="hover">
                <button
                  className="brand-theme-trigger"
                  type="button"
                  aria-label={language === "en" ? "Kain³e — switch site colors" : "Kain³e：切換網站色彩"}
                  onClick={() => dispatchNavigation({ type: "toggle-mood" })}
                >
                {titleLetters.map((letter, index) => (
                  <motion.span
                    key={`${letter}-${index}`}
                    className={letter === "n" ? "brand-cubed-n intro-letter" : "intro-letter"}
                    style={{ "--letter-index": index } as CSSProperties}
                    aria-hidden="true"
                    variants={{
                      hover: { y: index % 2 === 0 ? -6 : 4, transition: { type: "spring", stiffness: 260, damping: 17 } },
                    }}
                  >
                    {letter}
                    {letter === "n" && <sup className="brand-exponent">3</sup>}
                  </motion.span>
                ))}
                </button>
              </motion.h1>
            </div>

            <p
              className="hero-tagline intro-rise"
              lang={language === "en" ? "en" : "zh-Hant"}
              style={{ "--intro-delay": "420ms" } as CSSProperties}
            >
              {brandTagline[language]}
            </p>

            <div className="hero-disciplines" aria-label="Knowledge, AI, Nuance, Narrative, Novelty, Experience">
              {disciplines.map((discipline, index) => (
                <span
                  key={discipline}
                  className="discipline-target intro-pop"
                  style={{ "--intro-delay": `${520 + index * 45}ms` } as CSSProperties}
                >
                  <button
                    className={`discipline discipline-${index + 1}`}
                    type="button"
                    aria-label={discipline}
                    aria-pressed={activeDisciplines.includes(index)}
                    onClick={() => setActiveDisciplines(current => current.includes(index)
                      ? current.filter(active => active !== index)
                      : [...current, index])}
                  >
                    <span className="discipline-initial">{discipline === "AI" ? discipline : discipline[0]}</span>
                    {discipline !== "AI" && <span className="discipline-rest">{discipline.slice(1)}</span>}
                  </button>
                </span>
              ))}
            </div>

            {!isPersonalArchive && <GeminiPortal language={language} />}

            {/* 2026-10-27: social links temporarily hidden on the main site; /me keeps them. */}
            {isPersonalArchive && <div className="hero-links intro-rise" style={{ "--intro-delay": "700ms" } as CSSProperties}>
              <motion.a href="https://github.com/kainnne" target="_blank" rel="noreferrer" whileHover={{ y: -4 }} whileTap={{ y: -4 }}><Code2 size={17} /><span>GitHub</span><ArrowUpRight size={14} /></motion.a>
              <motion.a href={INSTAGRAM} target="_blank" rel="noreferrer" whileHover={{ y: -4 }} whileTap={{ y: -4 }}><InstagramMark /><span>Instagram</span><ArrowUpRight size={14} /></motion.a>
              <motion.a className="music-link" href={YOUTUBE_MUSIC} target="_blank" rel="noreferrer" whileHover={{ y: -4 }} whileTap={{ y: -4 }}><Music2 size={17} /><span>YT Music</span><ArrowUpRight size={14} /></motion.a>
            </div>}
          </div>

          {isPersonalArchive ? (
            <>
              <AboutSection language={language} content={personalAboutContent} defaultOpen />
              <GeminiPortal language={language} />
            </>
          ) : null}

        </section>

        <section id="projects" className="projects section-shell" aria-label="Products">
          <div className="project-grid">
            {projects.filter((project) => !(isPersonalArchive && project.id === "about")).map((project, index) => (
              <div
                id={`project-${project.id}`}
                className="project-anchor deal-card"
                key={project.id}
                style={{ "--deal-index": index } as CSSProperties}
              >
                <ProjectCard project={project} language={language} />
              </div>
            ))}
          </div>
        </section>

      </main>

      {!isPersonalArchive && <KaineAiLauncher />}
    </MotionConfig>
  );
}

export default App;
