import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

// Used only at build time by scripts/prerender.mjs to write the first screen into the HTML.
export function render(path: string) {
  return renderToString(
    <StrictMode>
      <App path={path} />
    </StrictMode>,
  );
}
