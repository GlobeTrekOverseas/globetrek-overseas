import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const container = document.getElementById("root")!;

// Pre-rendered pages (scripts/prerender.mjs) already contain the page's HTML:
// hydrate it instead of rendering from scratch. Pages that aren't pre-rendered
// (blog posts, app-shell.html) arrive empty and render normally.
if (container.hasChildNodes()) {
  hydrateRoot(container, <App />);
} else {
  createRoot(container).render(<App />);
}
