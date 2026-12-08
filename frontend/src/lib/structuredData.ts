import { getCountryBySlug, getCountryFaqs } from "@/data/countriesData";
import { SITE_URL } from "@/lib/seo";
import { resolveMeta } from "@/components/RouteSeo";

/**
 * Per-page JSON-LD, written into each pre-rendered page's <head> at build time
 * (scripts/prerender.mjs). The site-wide organization data lives in index.html.
 * Search engines and AI answer engines read this to understand each page.
 */

const ORG_ID = `${SITE_URL}/#organization`;

/** Pages that describe a service GlobeTrek Overseas offers. */
const SERVICE_PAGES: Record<string, string> = {
  "/university-selection": "University selection and application support",
  "/visa-assistance": "Student visa assistance",
  "/scholarships": "Scholarship and education funding guidance",
  "/pre-departure": "Pre-departure and post-arrival support",
  "/career-counseling": "Academic and career counselling",
  "/channel-partner": "Study abroad channel partner programme",
  "/ielts": "IELTS coaching",
  "/power-batches": "IELTS, PTE, GMAT and GRE test preparation",
};

const url = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export function getStructuredData(path: string): object[] {
  const meta = resolveMeta(path);
  if (!meta || meta.noindex) return [];
  const blocks: object[] = [];

  // WebPage: ties the page to the organization in index.html.
  blocks.push({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url(path)}#webpage`,
    url: url(path),
    name: meta.title,
    description: meta.description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": ORG_ID },
    inLanguage: "en-IN",
  });

  if (path !== "/") {
    const pageName = meta.title.split(" | ")[0];
    blocks.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: url("/") },
        { "@type": "ListItem", position: 2, name: pageName, item: url(path) },
      ],
    });
  }

  if (SERVICE_PAGES[path]) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "Service",
      name: SERVICE_PAGES[path],
      description: meta.description,
      url: url(path),
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "Country", name: "India" },
      serviceType: SERVICE_PAGES[path],
    });
  }

  const countryMatch = path.match(/^\/country\/([^/]+)$/);
  const country = countryMatch ? getCountryBySlug(countryMatch[1]) : undefined;
  if (country) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: getCountryFaqs(country).map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }

  return blocks;
}
