/// <reference types="vite/client" />

declare module "*.md?qa" {
  const content: import("./content/about-qa").AboutQaCategory[];
  export default content;
}

interface Window {
  kainnneDealCards?: () => void;
}
