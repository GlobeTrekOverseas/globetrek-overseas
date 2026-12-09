import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LazyMotion, domAnimation } from "framer-motion";
import Index from "./pages/Home";
import ScrollToTop from "./components/ScrollToTop";
import RouteSeo from "./components/RouteSeo";

// Every page except Home is code-split: its JS downloads only when visited.
const AboutUs = lazy(() => import("./pages/AboutUs"));
const PowerBatches = lazy(() => import("./pages/PowerBatches"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const UniversitySelectionPage = lazy(
  () => import("./pages/UniversitySelectionPage"),
);
const VisaAssistancePage = lazy(() => import("./pages/VisaAssistancePage"));
const ScholarshipsPage = lazy(() => import("./pages/ScholarshipsPage"));
const PreDeparturePage = lazy(() => import("./pages/PreDeparturePage"));
const AcademicCounselingPage = lazy(
  () => import("./pages/AcademicCounselingPage"),
);
const ChannelPartnerPage = lazy(() => import("./pages/ChannelPartnerPage"));
const CountryPage = lazy(() => import("./pages/CountryPage"));
const IELTSPage = lazy(() => import("./pages/IELTSPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
// Blog is switched off until the section is rebuilt. To bring it back, uncomment
// these two imports and the two blog routes below, re-add the "Blogs" link in
// Navbar.tsx and the blog meta in RouteSeo.tsx, add /blog-live back to
// public/sitemap.xml, and restore the blog-live and /blog/:slug rewrites in vercel.json.
// const BlogLive = lazy(() => import("./pages/BlogListingLive"));
// const BlogPost = lazy(() => import("./pages/BlogPost"));

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div
      className="w-10 h-10 rounded-full border-2 border-accent/20 border-t-accent animate-spin"
      role="status"
      aria-label="Loading page"
    />
  </div>
);

/**
 * Everything inside the router. Rendered inside BrowserRouter in the browser
 * (App, below) and inside StaticRouter at build time (src/entry-server.tsx),
 * which pre-renders each page to HTML for search engines and AI crawlers.
 *
 * Animations use the slim `m` components with the domAnimation feature set
 * (animate, exit, variants, hover/tap/focus, in-view), which is much smaller than
 * the full `motion` bundle. `strict` makes any leftover `motion.*` usage throw,
 * so use `m.*` in new code. Layout animations and drag need domMax instead.
 */
export const AppContent = () => (
  <LazyMotion features={domAnimation} strict>
    <Toaster />
    <ScrollToTop />
    <RouteSeo />
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/power-batches" element={<PowerBatches />} />
        <Route path="/services" element={<ServicesPage />} />
        {/* Services pages */}
        <Route
          path="/university-selection"
          element={<UniversitySelectionPage />}
        />
        <Route path="/visa-assistance" element={<VisaAssistancePage />} />
        <Route path="/scholarships" element={<ScholarshipsPage />} />
        <Route path="/pre-departure" element={<PreDeparturePage />} />
        {/* Blog switched off for now (see note at the top of this file):
        <Route path="/blog-live" element={<BlogLive />} /> */}
        <Route path="/career-counseling" element={<AcademicCounselingPage />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        {/* <Route path="/blog/:slug" element={<BlogPost />} /> */}
        <Route path="/channel-partner" element={<ChannelPartnerPage />} />
        {/* Country pages */}
        <Route path="/country/:countrySlug" element={<CountryPage />} />
        <Route path="/ielts" element={<IELTSPage />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE.
            Also add them to public/sitemap.xml (which also drives
            pre-rendering) and to the rewrites in vercel.json. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </LazyMotion>
);

const App = () => (
  <BrowserRouter>
    <AppContent />
  </BrowserRouter>
);

export default App;
