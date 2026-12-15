import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { aboutQaMarkdown } from "./scripts/about-qa.mjs";

// V14 (2026-12-15): the opening flight, KAIN³E AI wordmark and hero layout live as static files in public/.
// They must load after the app's own CSS, so they are added at the very end of <head>, after Vite's tags.
const v14Head = `<script>document.documentElement.classList.add('arriving')</script>
    <link rel="stylesheet" href="/arrival.css">
    <link rel="stylesheet" href="/ai-mark.css">
    <script type="module" src="/ai-mark.js"></script>
    <link rel="stylesheet" href="/hero-layout.css">
  `;
const v14Layers = {
  name: "kainnne-v14-layers",
  transformIndexHtml: { order: "post" as const, handler: (html: string) => html.replace("</head>", `  ${v14Head}</head>`) },
};

// aboutQaMarkdown: the Q&A Markdown is parsed at build time, so `marked` never ships to the browser.
export default defineConfig({
  plugins: [aboutQaMarkdown(), react(), v14Layers],
  base: "/",
});
