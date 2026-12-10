export const extractName = (text) => {
  if (!text) return null;

  const clean = text
    .replace(/my name is/i, "")
    .replace(/i am/i, "")
    .replace(/this is/i, "")
    .trim();

  // Allow only letters and spaces
  if (!/^[a-zA-Z ]{2,50}$/.test(clean)) return null;

  return clean;
};

/**
 * A phone number in the message (10 digits, optionally with +91/0 and spaces or
 * dashes), returned as digits with any "+"; null if there isn't one.
 */
export const extractPhone = (text) => {
  if (!text) return null;

  const match = text.match(/(?:\+?\d[\d\s-]{8,15}\d)/);
  if (!match) return null;

  const digits = match[0].replace(/[\s-]/g, "");

  // Indian mobile: 10 digits starting 6-9, optionally prefixed with 0, 91 or +91.
  if (/^(?:\+91|91|0)?[6-9]\d{9}$/.test(digits)) return digits;
  // International number written with a leading "+".
  if (/^\+\d{10,13}$/.test(digits)) return digits;

  return null;
};

export const extractEmail = (text) => {
  if (!text) return null;

  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

  return match ? match[0] : null;
};
