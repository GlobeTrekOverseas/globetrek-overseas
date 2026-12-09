/**
 * Pre-renders every page listed in public/sitemap.xml into static HTML.
 *
 * Runs after the client build (dist/) and the server build (dist-ssr/), see
 * "build" in package.json. For each page it writes dist/<path>.html (and
 * dist/index.html for the home page) containing:
 *   - the page's real content inside <div id="root">, so crawlers that don't
 *     run JavaScript (most AI answer engines) can read it;
 *   - that page's own <title>, description, canonical URL and social tags;
 *   - per-page JSON-LD structured data (breadcrumbs, services, FAQs).
 * vercel.json has "cleanUrls": true, so /about is served from about.html.
 * dist/app-shell.html keeps the empty shell for pages that aren't
 * pre-rendered (blog posts, which load from the API).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const server = await import(
  pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href
);

const shell = fs.readFileSync(path.join(dist, "index.html"), "utf8");
fs.writeFileSync(path.join(dist, "app-shell.html"), shell);

// Inline the stylesheet into the pre-rendered pages: it is small (~13 KB compressed)
// and otherwise costs a render-blocking request before the first paint.
// app-shell.html and 404.html keep the normal <link>.
const cssLink = /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/;
const cssMatch = shell.match(cssLink);
if (!cssMatch) throw new Error("index.html has no Vite stylesheet <link> to inline");
const css = fs.readFileSync(path.join(dist, cssMatch[1]), "utf8");
if (/<\/style/i.test(css) || /url\((?!["']?(data:|\/|https?:))/.test(css)) {
  throw new Error("CSS contains </style or a relative url(): it can't be inlined safely");
}
const template = shell.replace(cssLink, () => `<style>${css}</style>`);

const sitemap = fs.readFileSync(path.join(root, "public", "sitemap.xml"), "utf8");
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)?<\/loc>/g)].map(
  (m) => m[1] || "/",
);
if (paths.length === 0) throw new Error("No URLs found in public/sitemap.xml");

const escAttr = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escText = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Replace the content="" of one existing <meta> tag, failing loudly if it's missing. */
function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`index.html has no <meta ${attr}="${key}">`);
  return html.replace(re, `$1${escAttr(value)}$2`);
}

function applyHead(html, meta, structuredData) {
  const url = `${server.SITE_URL}${meta.path === "/" ? "/" : meta.path}`;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escText(meta.title)}</title>`);
  html = setMeta(html, "name", "description", meta.description);
  html = setMeta(html, "property", "og:title", meta.title);
  html = setMeta(html, "property", "og:description", meta.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "name", "twitter:title", meta.title);
  html = setMeta(html, "name", "twitter:description", meta.description);
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${escAttr(url)}" />`,
  );
  const jsonLd = structuredData
    .map(
      (block) =>
        `    <script type="application/ld+json">${JSON.stringify(block).replace(/</g, "\\u003c")}</script>`,
    )
    .join("\n");
  return jsonLd ? html.replace("</head>", `${jsonLd}\n  </head>`) : html;
}

let count = 0;
for (const pagePath of paths) {
  const meta = server.resolveMeta(pagePath);
  if (!meta || meta.noindex) {
    throw new Error(`Sitemap lists ${pagePath}, but it has no page metadata (see RouteSeo.tsx)`);
  }
  const appHtml = await server.render(pagePath);
  if (!appHtml.includes("<h1")) {
    throw new Error(`Pre-rendered ${pagePath} has no <h1>: the page probably failed to render`);
  }
  let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  html = applyHead(html, meta, server.getStructuredData(pagePath));

  const out =
    pagePath === "/" ? path.join(dist, "index.html") : path.join(dist, `${pagePath.slice(1)}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  count++;
}
console.log(`Pre-rendered ${count} pages from public/sitemap.xml`);

/**
 * /llms.txt: a plain-text summary that AI assistants read to answer questions
 * about the business (https://llmstxt.org). Page titles/descriptions and
 * country facts come from the site's own data, so it stays in sync.
 * Keep the contact details below in step with src/components/Contact.tsx.
 */
const pageUrl = (p) => `${server.SITE_URL}${p === "/" ? "/" : p}`;
const pages = [];
const destinations = [];
for (const p of paths) {
  const meta = server.resolveMeta(p);
  const country = p.startsWith("/country/") ? server.getCountryBySlug(p.split("/")[2]) : null;
  if (country) {
    destinations.push(
      `- [${meta.title.split(":")[0]}](${pageUrl(p)}): average tuition ${country.facts.avgTuition}; ` +
        `${country.facts.universities} universities; post-study work: ${country.facts.postStudyWork}; ` +
        `visa: ${country.visaInfo.type}, processing ${country.visaInfo.processingTime}; ` +
        `work during studies: ${country.visaInfo.workRights}.`,
    );
  } else {
    const name = p === "/" ? "Home" : meta.title.split(" | ")[0];
    pages.push(`- [${name}](${pageUrl(p)}): ${meta.description}`);
  }
}
const llms = `# GlobeTrek Overseas

> Study abroad consultancy with offices in Noida (Uttar Pradesh) and Srinagar (Jammu and Kashmir), India. Helps students with university selection and applications, student visas, scholarships, IELTS, PTE, GMAT and GRE preparation, and pre-departure support for the UK, USA, Australia, Germany, Switzerland and Europe.

## Contact

- Head office: 1203, Tower C, Bhutani Alphathum, Sector 90, Noida, Uttar Pradesh 201304, India
- Srinagar office: Bypass, Rawalpora Colony, Hyderpora, Srinagar, Jammu and Kashmir 190014, India
- Phone: +91 93113 31899, +91 95823 71805
- Email: headoffice@globetrekoverseas.com
- Working hours: Monday to Saturday, 10:00 AM to 6:00 PM; Sunday by appointment
- Free consultation: ${server.SITE_URL}/#contact

## Pages

${pages.join("\n")}

## Study destinations

${destinations.join("\n")}
`;
fs.writeFileSync(path.join(dist, "llms.txt"), llms);
console.log("Wrote llms.txt");
