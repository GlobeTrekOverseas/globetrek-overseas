import KnowledgeBase from "./knowledgeBase.model.js";
import { intentToKBCategory } from "./intentToKBCategory.js";

export const findBestKBMatch = async ({ intent, message, lead }) => {
  const keywords = message.toLowerCase().split(/\s+/);
  const category = intentToKBCategory[intent];

  const query = {
    isActive: true,

    ...(category && { category }),

    ...(lead?.intendedCountry && { country: lead.intendedCountry }),

    $or: [
      { keywords: { $in: keywords } },
      // Escape the visitor's text: used raw, characters like "(" or "[" make the
      // query throw, and crafted input could make the regex very slow.
      { question: { $regex: message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
    ],
  };

  return KnowledgeBase.findOne(query).sort({ priority: -1 });
};
