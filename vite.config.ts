import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { aboutQaMarkdown } from "./scripts/about-qa.mjs";

function mirrorPortalAtPersonalRoutes(): Plugin {
  return {
    name: "mirror-portal-at-me",
    enforce: "post",
    apply: (_, env) => !env.isSsrBuild,
    generateBundle(_, bundle) {
      const indexHtml = bundle["index.html"];

      if (!indexHtml || indexHtml.type !== "asset") {
        throw new Error("Unable to create the /me mirror: index.html was not generated.");
      }

      for (const fileName of ["me/index.html", "me/me/index.html"]) {
        this.emitFile({
          type: "asset",
          fileName,
          source: indexHtml.source,
        });
      }
    },
  };
}

// aboutQaMarkdown: the Q&A Markdown is parsed at build time, so `marked` never ships to the browser.
export default defineConfig({
  plugins: [aboutQaMarkdown(), react(), mirrorPortalAtPersonalRoutes()],
  base: "/",
});
