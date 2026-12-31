// Languages beyond the English, Hindi and Hinglish built into checks.js.
// To add one, copy mr.js, translate it, and list it here. See CONTRIBUTING.md.
import mr from "./mr.js";

/** Every language file, including drafts that nobody has reviewed. */
export const ALL_LANGUAGES = [mr];

/** The languages check() uses. A draft stays out until its `reviewed` is true. */
export const LANGUAGES = ALL_LANGUAGES.filter((l) => l.reviewed);
