const VIETNAMESE_ABBREVIATIONS = new Set([
  "tp",
  "pgs",
  "ts",
  "ths",
  "gs",
  "cn",
  "ths",
  "bs",
  "ks",
  "ds",
  "st",
  "tr",
  "th",
]);

const VIETNAMESE_DIACRITICS =
  /[\u00C0-\u00C3\u00C8-\u00CA\u00CC-\u00CD\u00D2-\u00D5\u00D9-\u00DA\u00DD\u00E0-\u00E3\u00E8-\u00EA\u00EC-\u00ED\u00F2-\u00F5\u00F9-\u00FA\u00FD\u0102-\u0103\u0110-\u0111\u0128-\u0129\u0168-\u0169\u01A0-\u01B0\u1EA0-\u1EF9]/;

export function isVietnamese(text: string): boolean {
  const sample = text.slice(0, 500);
  const matches = sample.match(new RegExp(VIETNAMESE_DIACRITICS.source, "g"));
  return (matches?.length ?? 0) > sample.length * 0.02;
}

export function isVietnameseAbbreviation(word: string): boolean {
  return VIETNAMESE_ABBREVIATIONS.has(word.toLowerCase().replace(/\.$/, ""));
}
