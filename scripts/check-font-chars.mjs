import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const sources = [
  "src/projects.json",
  "src/App.tsx",
  "src/siteMetadata.json",
  "index.html",
  "src/content/about.md",
  "src/content/about.en.md",
];
// Keep the CJK ranges and punctuation in sync with build-fonts.py.
const corePunctuation = "，。、：；「」『』（）！？—…·《》〈〉％＋／";
const cjkOrFullwidth = /[\u1100-\u11FF\u2E80-\u2FFF\u3000-\u31FF\u3200-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7FF\uF900-\uFAFF\uFE10-\uFE1F\uFE30-\uFE4F\uFF00-\uFFEF\u{1AFF0}-\u{1B16F}\u{20000}-\u{2FA1F}\u{30000}-\u{3347F}]/gu;
const readSource = (path) => readFile(new URL(path, root), "utf8");
const { core, extra } = JSON.parse(await readSource("src/fonts/tc-chars.json"));
const covered = new Set([...core, ...extra]);
const missing = new Set([...corePunctuation].filter((char) => !covered.has(char)));

for (const source of await Promise.all(sources.map(readSource))) {
  for (const char of source.match(cjkOrFullwidth) ?? []) {
    if (!covered.has(char)) missing.add(char);
  }
}

if (missing.size) {
  const characters = [...missing].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
  const details = characters.map((char) => `${char} (U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")})`);
  console.error(`Missing CJK font characters: ${details.join(" ")}`);
  process.exitCode = 1;
} else {
  console.log("CJK font character coverage is current.");
}
