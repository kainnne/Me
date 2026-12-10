// Writes the rendered first screen into the built HTML so visitors see the page
// before the app bundle has downloaded. Run after `vite build` and the SSR build.
import { readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const ssrEntry = pathToFileURL(`${root}.ssr-build/entry-server.js`).href;
const { render } = await import(ssrEntry);

const routes = [
  { path: "/", files: ["dist/index.html"] },
  { path: "/me/", files: ["dist/me/index.html", "dist/me/me/index.html"] },
];

for (const route of routes) {
  const markup = render(route.path);
  for (const file of route.files) {
    const target = `${root}${file}`;
    const html = await readFile(target, "utf8");
    const empty = '<div id="root"></div>';
    if (!html.includes(empty)) throw new Error(`${file}: no empty #root to fill (already prerendered?)`);
    await writeFile(target, html.replace(empty, `<div id="root">${markup}</div>`));
    console.log(`prerendered ${route.path} -> ${file} (${(markup.length / 1024).toFixed(1)} KB)`);
  }
}

await rm(`${root}.ssr-build`, { recursive: true, force: true });
