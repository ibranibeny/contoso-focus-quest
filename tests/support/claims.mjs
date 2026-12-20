// Claims guard shared by unit tests, BDD scenarios and the claims agent.
// An app that claims to diagnose or treat ADHD is a medical device (FDA product
// code QFT); the evidence for consumer apps does not support such claims.
import { STRINGS } from '../../app/js/i18n.js';

export const CLAIM_PATTERNS = [
  /\bdiagnos\w*/i, /\btreat(s|ed|ing|ment|ments)?\b/i, /\bcure[sd]?\b/i, /\bcuring\b/i, /\btherap\w*/i,
  /\bclinically\b/i, /\bmedical device\b/i, /\bbrain[- ]?training\b/i, /\bimproves? (attention|focus|grades|adhd)\b/i,
  /\bmendiagnosis\b/i, /\bmengobati\b/i, /\bmenyembuhkan\b/i, /\bterapi\b/i, /\bklinis\b/i,
];

/** Keys that may name these words only to deny them. */
export const isDisclaimerKey = (key) => key.endsWith('disclaimer');

export function findClaims(strings = STRINGS) {
  const hits = [];
  for (const [lang, table] of Object.entries(strings)) {
    for (const [key, text] of Object.entries(table)) {
      if (isDisclaimerKey(key)) continue;
      for (const re of CLAIM_PATTERNS) if (re.test(text)) hits.push({ lang, key, text, rule: String(re) });
    }
  }
  return hits;
}
