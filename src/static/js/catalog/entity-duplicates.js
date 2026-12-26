/**
 * Exact name matches for the "Create new" popup. A name matches when it is equal after trimming,
 * Unicode NFC normalization, and case folding. Options the caller lists with a trailing
 * " (<marker>)" (its own pending records) match on the name without that suffix; the suffix
 * text comes from the page, so this script holds no user-facing strings.
 */
export function normalizeName(name) {
  return String(name ?? '').trim().normalize('NFC').toLowerCase();
}

/** The listed names (as shown, suffix included) of `options` that match `typed`, without repeats. */
export function duplicateNames(typed, options, pendingMarker = '') {
  const wanted = normalizeName(typed);
  if (!wanted) return [];
  const suffix = pendingMarker ? ` (${pendingMarker})`.normalize('NFC') : '';
  const found = [];
  for (const option of options) {
    const shown = String(option?.name ?? '');
    const nfc = shown.normalize('NFC');
    const bare = suffix && nfc.endsWith(suffix) ? nfc.slice(0, -suffix.length) : nfc;
    if (normalizeName(bare) === wanted && !found.includes(shown)) found.push(shown);
  }
  return found;
}
