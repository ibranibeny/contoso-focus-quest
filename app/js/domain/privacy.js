// Privacy by design (FR-013..FR-015). Everything stays on the device; the app
// stores a nickname, settings, quests, rewards and daily counts - nothing else.

/** Fields the app must never store (health data, contact data, identifiers). */
export const FORBIDDEN_KEYS = [
  'diagnosis', 'medication', 'medicine', 'condition', 'email', 'phone', 'birthdate', 'dob',
  'age', 'address', 'school', 'photo', 'location', 'gps', 'deviceid', 'advertisingid',
];

export const NICKNAME_MAX = 20;

/** Keep letters, spaces, apostrophes and hyphens; drop digits, @, URLs etc. */
export function sanitizeNickname(input) {
  return String(input ?? '')
    .normalize('NFC')
    .replace(/\S+@\S+/g, '')
    .replace(/[^\p{L}\p{M} '\-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NICKNAME_MAX)
    .trim();
}

/** Deep scan for keys the constitution forbids. Returns the offending paths. */
export function findForbiddenKeys(value, path = '$') {
  const hits = [];
  if (Array.isArray(value)) value.forEach((v, i) => hits.push(...findForbiddenKeys(v, `${path}[${i}]`)));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.includes(k.toLowerCase())) hits.push(`${path}.${k}`);
      hits.push(...findForbiddenKeys(v, `${path}.${k}`));
    }
  }
  return hits;
}

/** Days of history kept on the device. Older days are dropped on load. */
export const RETENTION_DAYS = 30;

export function pruneHistory(progress, todayKey, days = RETENTION_DAYS) {
  const cutoff = new Date(`${todayKey}T00:00:00`);
  cutoff.setDate(cutoff.getDate() - (days - 1));
  const out = {};
  for (const [k, v] of Object.entries(progress ?? {})) if (new Date(`${k}T00:00:00`) >= cutoff) out[k] = v;
  return out;
}

export const exportJson = (state) => JSON.stringify(state, null, 2);
