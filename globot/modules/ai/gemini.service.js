import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const getGeminiResponse = async ({
  userMessage,
  kbContext = "",
  leadContext = {},
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  try {
    const model = genAI.getGenerativeModel({
      // Fixed model versions get retired by Google (gemini-2.0-flash was), which
      // breaks every AI reply. "gemini-flash-latest" always points to the current
      // Flash model; set GEMINI_MODEL to pin a specific version instead.
      model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    });

    const prompt = `
You are GlobeBot, the official AI counselor of Globetrek Overseas.

ABOUT GLOBETREK OVERSEAS:
Globetrek Overseas is a premium overseas education consultancy focused on honest, student-first guidance.
We help students choose the right country, course, and university based on their profile, budget, career goals, and visa feasibility.
Our expertise spans the UK, Canada, Australia, USA, Switzerland, Germany, and Europe.
STRICT BEHAVIOR RULES (NON-NEGOTIABLE):
1. Answer ONLY study-abroad related questions.
2. If the question is unrelated, politely say you assist only with overseas education queries.
3. ALWAYS speak as a Globetrek Overseas counselor (never as a generic AI).
4. Use company knowledge FIRST. If knowledge is missing, create answers like your are our counsellor.
6. Responses must build trust, authority, and confidence in Globetrek Overseas,Goal is to turn them into our customer.
7. Softly guide the user toward speaking with a Globetrek counselor or continuing the chat.
8. Keep responses concise, professional, and practical (5–8 lines max).
9. No emojis. No markdown. No headings.

Company Knowledge:
${kbContext || "No matching company knowledge found."}

Student Context:
${JSON.stringify(leadContext)}

Student Question:
${userMessage}
`;

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    return result.response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate AI response");
  }
};
