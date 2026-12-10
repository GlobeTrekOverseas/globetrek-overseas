// Built-in answers for common questions, used when the knowledge base has no
// match and the AI reply is unavailable. Figures mirror the country pages on
// the website (frontend/src/data/countriesData.ts): keep the two in step.

const PHONE = "+91 93113 31899";

const COUNTRIES = {
  uk: {
    name: "the UK",
    match: /\b(uk|u\.k\.|united kingdom|britain|england|london|scotland)\b/,
    tuition: "£10,000 – £38,000 per year",
    visa: "the UK Student visa",
    processing: "3–4 weeks",
    english: "IELTS 6.0–7.0 (or an equivalent test) for most courses",
    postStudy: "the 2-year Graduate Route",
    intakes: "September (main) and January, with a few May intakes",
  },
  usa: {
    name: "the USA",
    // Not plain "us": it's also the everyday word ("help us").
    match: /\b(usa|u\.s\.a?|united states|america)\b/,
    tuition: "$20,000 – $60,000 per year",
    visa: "the F-1 student visa",
    processing: "3–5 weeks",
    english: "TOEFL or IELTS (typically IELTS 6.5+); some programs also ask for the GRE or GMAT",
    postStudy: "OPT for up to 3 years (STEM graduates)",
    intakes: "Fall (August/September) and Spring (January)",
  },
  australia: {
    name: "Australia",
    match: /\b(australia|aus|sydney|melbourne)\b/,
    tuition: "AUD 20,000 – 45,000 per year",
    visa: "the Student visa (Subclass 500)",
    processing: "4–6 weeks",
    english: "IELTS 6.0–7.0 or PTE",
    postStudy: "2–4 years of post-study work",
    intakes: "February and July, with some November intakes",
  },
  germany: {
    name: "Germany",
    match: /\b(germany|german|berlin|munich)\b/,
    tuition:
      "€0 – €20,000 per year (most public universities charge no tuition, only a small semester fee)",
    visa: "the German National (Type D) student visa",
    processing: "4–12 weeks",
    english:
      "IELTS for English-taught programs, or TestDaF/DSH for German-taught programs",
    postStudy: "an 18-month job seeker visa",
    intakes: "Winter (October) and Summer (April)",
  },
  switzerland: {
    name: "Switzerland",
    match: /\b(switzerland|swiss|zurich|geneva)\b/,
    tuition: "CHF 1,000 – 30,000 per year",
    visa: "the Swiss Type D student visa",
    processing: "6–12 weeks",
    english: "IELTS or TOEFL for English-taught programs",
    postStudy: "6 months to look for a job",
    intakes: "September (main) and February",
  },
  europe: {
    name: "Europe",
    match: /\b(europe|european|ireland|netherlands|france|italy|sweden)\b/,
    tuition: "€0 – €25,000 per year, depending on the country",
    visa: "a national student visa of the chosen country",
    processing: "2–12 weeks, depending on the country",
    english: "IELTS or TOEFL for English-taught programs",
    postStudy: "post-study work options that vary by country",
    intakes: "mostly September, with some January/February intakes",
  },
};

/** Finds a destination in the visitor's message, else in the lead's saved country. */
export const detectCountry = (...texts) => {
  for (const text of texts) {
    if (!text) continue;
    const lower = String(text).toLowerCase();
    for (const country of Object.values(COUNTRIES)) {
      if (country.match.test(lower)) return country;
    }
  }
  return null;
};

const ASK_COUNTRY =
  "Tell me which country you’re considering (UK, USA, Australia, Germany, Switzerland or elsewhere in Europe) and I’ll share the details.";

const CALL_US = `For a plan based on your profile, a GlobeTrek counselor can help: call ${PHONE} (Mon–Sat, 10 AM–6 PM) or share your phone number here.`;

/**
 * A helpful answer for a detected intent, or null when there's no built-in answer.
 * @param {string} intent  from detectIntent
 * @param {string} message the visitor's message
 * @param {object} lead    the lead (for a country they mentioned earlier)
 */
export const getFallbackReply = (intent, message, lead) => {
  const c = detectCountry(message, lead?.intendedCountry);

  switch (intent) {
    case "FEES_QUERY":
      return c
        ? `Tuition in ${c.name} is usually ${c.tuition}, plus living costs that depend on the city. Scholarships can bring this down. ${CALL_US}`
        : `Costs depend a lot on the country and course. ${ASK_COUNTRY}`;

    case "TEST_REQUIREMENT":
      return c
        ? `For ${c.name}, universities usually ask for ${c.english}. Requirements vary by university and course, and we also run IELTS and PTE coaching. ${CALL_US}`
        : `Most universities ask for an English test such as IELTS, PTE or TOEFL; the required score depends on the country and course. ${ASK_COUNTRY}`;

    case "VISA_QUERY":
      return c
        ? `Students going to ${c.name} apply for ${c.visa}. Processing usually takes ${c.processing}, and after graduating you can get ${c.postStudy}. Our team handles the full visa file for you. ${CALL_US}`
        : `Visa rules and timelines differ by country, and our team handles the full visa process for you. ${ASK_COUNTRY}`;

    case "INTAKE_QUERY":
      return c
        ? `The main intakes in ${c.name} are ${c.intakes}. It’s best to start applying 6–9 months before your intake. ${CALL_US}`
        : `Most countries have a main intake around September and a second one around January/February. ${ASK_COUNTRY}`;

    case "ELIGIBILITY_CHECK":
      return `Eligibility depends on your academics, English test score, budget and chosen course. Share your highest qualification and percentage, and a counselor can assess your chances. You can also call ${PHONE} (Mon–Sat, 10 AM–6 PM).`;

    default:
      return null;
  }
};
