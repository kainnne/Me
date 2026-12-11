import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { aboutQaMarkdown } from "./scripts/about-qa.mjs";

// aboutQaMarkdown: the Q&A Markdown is parsed at build time, so `marked` never ships to the browser.
export default defineConfig({
  plugins: [aboutQaMarkdown(), react()],
  base: "/",
});
