import type { Plugin } from "vite";
import type { AboutQaCategory } from "../src/content/about-qa";

export function parseAboutMarkdown(markdown: string, fallbackTitle: string): AboutQaCategory[];
export function aboutQaMarkdown(): Plugin;
