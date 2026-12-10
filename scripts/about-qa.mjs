// Parses the Q&A Markdown at build time so `marked` never ships to the browser.
// Imported by vite.config.ts for `*.md?qa` modules.
import { marked } from "marked";

export function parseAboutMarkdown(markdown, fallbackTitle) {
  return markdown
    .replace(/\r\n/g, "\n")
    .split(/(?=^#\s+)/m)
    .map((block) => {
      const lines = block.trim().split("\n");
      const hasCategoryHeading = lines[0]?.startsWith("# ");
      const title = hasCategoryHeading ? lines[0].replace(/^#\s+/, "").trim() : fallbackTitle;
      const content = (hasCategoryHeading ? lines.slice(1) : lines)
        .join("\n")
        .replace(/\n---\s*$/, "")
        .trim();
      const questions = content
        .split(/^##\s+/m)
        .slice(1)
        .map((section) => {
          const [question, ...answer] = section.trim().split("\n");
          const html = marked
            .parse(answer.join("\n").trim(), { async: false })
            .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noreferrer"');
          return { question: question.trim(), html };
        })
        .filter(({ question }) => question.length > 0);

      return { title, questions };
    })
    .filter(({ questions }) => questions.length > 0);
}

// Vite plugin: `import content from "./about.md?qa"` yields the parsed categories as JSON.
export function aboutQaMarkdown() {
  return {
    name: "about-qa-markdown",
    enforce: "pre",
    async load(id) {
      const [file, query] = id.split("?");
      if (query !== "qa" || !file.endsWith(".md")) return null;
      const { readFile } = await import("node:fs/promises");
      this.addWatchFile(file);
      const fallbackTitle = file.endsWith("about.en.md") ? "About Me" : "關於我";
      const categories = parseAboutMarkdown(await readFile(file, "utf8"), fallbackTitle);
      return `export default ${JSON.stringify(categories)};`;
    },
  };
}
