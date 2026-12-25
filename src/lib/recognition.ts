/**
 * Normalized name matching utility for personalizing the Christmas experience.
 * Matches are strictly local and client-side; no names are transmitted externally.
 */

const EXCLUDED_FURO_WORDS = new Set([
  'furious',
  'furor',
  'furrow',
  'furrowed',
  'furrows',
  'furore',
  'furosemide',
  'bifurcate',
]);

const FULL_COMPOUND_VARIATIONS = [
  'tamunoala',
  'tamuno ala',
  'tamunala',
  'evelyn',
  'eveline',
  'evelynn',
  'evlyn',
  'sobere',
];

const EXACT_NAME_TOKENS = new Set([
  'tamunoala',
  'tamunala',
  'ala',
  'alaa',
  'evelyn',
  'eveline',
  'evelynn',
  'evlyn',
  'evelin',
  'furo',
  'sobere',
]);

/**
 * Strips accents/diacritics, converts punctuation and separators into single spaces,
 * lowercases text, and trims whitespace.
 */
export function normalizeName(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`\-_.,/\\|()\[\]{}!?:;*&+@#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Formats a visitor's raw name nicely for display (preserves capitalization intent
 * while trimming redundant spaces).
 */
export function formatDisplayName(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  // If user typed all lowercase or all uppercase, convert to elegant title case
  const isAllLower = cleaned === cleaned.toLowerCase();
  const isAllUpper = cleaned === cleaned.toUpperCase() && cleaned.length > 2;
  if (isAllLower || isAllUpper) {
    return cleaned
      .toLowerCase()
      .split(' ')
      .map((part) =>
        part
          .split('-')
          .map((sub) => (sub ? sub.charAt(0).toUpperCase() + sub.slice(1) : ''))
          .join('-')
      )
      .join(' ');
  }

  return cleaned;
}

/**
 * Checks whether a normalized input represents the special recipient.
 * Carefully balances inclusive recognition (standalone tokens, hyphenated/spaced
 * combinations, and compound regional forms) against accidental English word matches.
 */
export function isSpecialRecipient(rawName: string): boolean {
  const normalized = normalizeName(rawName);
  if (!normalized) return false;

  const compact = normalized.replace(/\s+/g, '');
  const tokens = normalized.split(' ').filter(Boolean);

  // 1. Check direct compound form without spaces (handles "Tamuno Ala", "Tamuno-Ala",
  // "Tamuno.Ala", "Tamuno'ala", "MyTamunoala", "Miss Tamunoala", etc.)
  if (compact.includes('tamunoala') || compact.includes('tamunala')) {
    return true;
  }

  // 2. Check normalized phrase variations
  for (const phrase of FULL_COMPOUND_VARIATIONS) {
    if (phrase.includes(' ')) {
      if (normalized.includes(phrase)) return true;
    } else if (phrase.length >= 5 && normalized.includes(phrase)) {
      return true;
    }
  }

  // 3. Check individual tokens for exact matches and adjacent combinations
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const next = tokens[i + 1];

    if (EXACT_NAME_TOKENS.has(token)) {
      return true;
    }

    // Handle spaced "tamuno ala" or "t ala"
    if ((token === 'tamuno' || token === 't') && next && (next === 'ala' || next === 'alaa')) {
      return true;
    }

    // Handle "ala" paired directly with any possessive suffix or compound start/end
    if (/^alas?$/.test(token)) {
      return true;
    }

    // Handle "furo" as a standalone word or compound name component (e.g. Tamunofuro, Ibifuro, Furobi)
    // while guarding against unrelated English words like "furious", "furor", "furrow".
    if (token.includes('furo') && !EXCLUDED_FURO_WORDS.has(token)) {
      return true;
    }

    // Handle compound forms containing "sobere" (e.g. Soberekon)
    if (token.includes('sobere')) {
      return true;
    }

    // Handle compound forms containing "evelyn"
    if (token.includes('evelyn') || token.includes('eveline')) {
      return true;
    }
  }

  return false;
}

/**
 * Deterministic positive hash so a visitor gets a consistent, thoughtful
 * greeting variation for their name across reloads.
 */
export function hashName(rawName: string): number {
  const normalized = normalizeName(rawName) || 'friend';
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return hash;
}
