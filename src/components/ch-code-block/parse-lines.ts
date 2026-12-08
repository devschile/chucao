const RANGE = /^(?<start>\d+)\s*-\s*(?<end>\d+)$/;
const SINGLE = /^\d+$/;

function linesIn(part: string): number[] {
  const range = RANGE.exec(part);
  if (range) {
    const start = Number(range.groups?.start);
    const end = Number(range.groups?.end);
    if (start < 1 || end < start) {
      return [];
    }
    return Array.from({ length: end - start + 1 }, (_item, offset) => start + offset);
  }
  if (SINGLE.test(part) && Number(part) >= 1) {
    return [Number(part)];
  }
  return [];
}

/**
 * Parses a `highlightLines` selection such as `"2,5-7"`.
 *
 * Any segment that is not a positive integer or an ascending range is
 * dropped instead of throwing: the prop comes from a string attribute, so a
 * typo should leave the block unhighlighted rather than break the page.
 */
export function parseLines(selection: string | undefined): Set<number> {
  if (!selection) {
    return new Set();
  }
  const segments = selection.split(',').map(part => part.trim());
  return new Set(segments.flatMap(linesIn));
}
