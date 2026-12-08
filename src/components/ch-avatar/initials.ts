/**
 * Splits a name into at most two uppercase initials.
 *
 * Each word contributes its first letter or digit, so a username such as
 * `"juan_brujo"` yields `JB` rather than `J_`. Accents are used only to
 * *find* that letter, never to produce it: `"Ángel Ñúñez"` reads `AÑ`, the
 * same letters the name is written with. The comparison is done on a
 * stripped copy that maps one-to-one onto the original characters, so
 * indices never drift.
 */
export function initialsFor(name: string): string {
  const letters = name
    .split(/[\s._-]+/)
    .filter(word => word !== '')
    .map(word => firstLetterOf(word))
    .filter((letter): letter is string => letter !== null);
  if (letters.length === 0) {
    return '';
  }
  return (letters[0] + (letters.length > 1 ? (letters.at(-1) ?? '') : '')).toUpperCase();
}

/** First letter or digit of `word`, as written (accent intact), or null. */
function firstLetterOf(word: string): string | null {
  for (const character of word) {
    // `\p{L}` already matches accented letters; the stripped form catches
    // decomposed input such as "N" followed by a combining U+0303.
    const base = character.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/[\p{L}\p{N}]/u.test(base)) {
      return character;
    }
  }
  return null;
}
