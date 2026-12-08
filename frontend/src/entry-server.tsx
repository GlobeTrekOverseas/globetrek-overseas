/**
 * Build-time renderer. `npm run build` compiles this for Node and
 * scripts/prerender.mjs calls render() for every page in public/sitemap.xml,
 * saving real HTML so search engines and AI crawlers (which often don't run
 * JavaScript) see each page's content. The browser then hydrates it (main.tsx).
 */
import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppContent } from "./App";

export { resolveMeta } from "./components/RouteSeo";
export { getStructuredData } from "./lib/structuredData";
export { SITE_URL, DEFAULT_OG_IMAGE } from "./lib/seo";
export { getCountryBySlug } from "./data/countriesData";

export function render(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = "";
    const sink = new Writable({
      write(chunk, _encoding, callback) {
        html += chunk.toString();
        callback();
      },
    });
    sink.on("finish", () => resolve(html));

    const { pipe, abort } = renderToPipeableStream(
      <StaticRouter location={url}>
        <AppContent />
      </StaticRouter>,
      {
        // Wait for lazy-loaded pages so the full page content is in the HTML.
        onAllReady() {
          pipe(sink);
        },
        onShellError: reject,
        onError(error) {
          reject(error);
        },
      },
    );
    setTimeout(() => abort(new Error(`Timed out rendering ${url}`)), 30000);
  });
}
