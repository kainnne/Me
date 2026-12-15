import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./fonts.css";
import "./styles.css";
import "./refresh.css";
import "./intro.css";

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The build writes the Chinese page into the HTML. Hydrate it when it matches what this
// visitor should see; otherwise (English visitors, dev server) render from scratch.
if (container.hasChildNodes() && document.documentElement.dataset.prerender === "match") {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}

import "./v2.css";
