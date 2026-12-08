/**
 * Splits a name into at most two uppercase initials.
 *
 * Accents are stripped first so `"José Pérez"` reads `JP` rather than `Jh`,
 * and only letters are kept: a username such as `"juan_brujo"` yields `JB`,
 * not `J_`.
 */
export function initialsFor(name: string): string {
  const words = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[\s._-]+/)
    .filter(word => word !== '');
  const letters = words.map(word => Array.from(word).find(character => /[\p{L}\p{N}]/u.test(character))).filter(Boolean) as string[];
  if (letters.length === 0) {
    return '';
  }
  return (letters[0] + (letters.length > 1 ? (letters.at(-1) ?? '') : '')).toUpperCase();
}
