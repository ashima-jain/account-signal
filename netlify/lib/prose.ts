/**
 * Cleaning up after the research model.
 *
 * Claude's web search wraps quoted spans in citation markup — `<cite
 * index="31-1">~3,100 engineers</cite>` — and it does so inside the strings it
 * puts into a tool call, where nothing strips them for us. Stored verbatim,
 * the tags reach the browser as literal text: the evidence ledger showed
 * `<cite index="31-1">` mid-sentence.
 *
 * The citation itself is not lost by removing the tag: source links live in
 * `externalUrl`, which the model fills in separately.
 */

const CITATION_TAG = /<\/?\s*(?:cite|citation|source)\b[^>]*>/gi;

function stripString(value: string): string {
  return value.replace(CITATION_TAG, '').replace(/[ \t]{2,}/g, ' ').trim();
}

/**
 * Strips citation markup from every string in a value, however deeply nested,
 * leaving structure and non-string values untouched.
 */
export function stripCitationMarkup<T>(value: T): T {
  if (typeof value === 'string') return stripString(value) as T;
  if (Array.isArray(value)) return value.map((item) => stripCitationMarkup(item)) as T;
  if (value === null || typeof value !== 'object') return value;

  const cleaned: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    cleaned[key] = stripCitationMarkup(item);
  }
  return cleaned as T;
}
