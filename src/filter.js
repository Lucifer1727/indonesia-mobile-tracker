import {
  BRAND_CATALOG,
  LAUNCH_KEYWORDS,
  VARIANT_KEYWORDS,
  EXCLUDE_KEYWORDS,
  DEFAULT_MAX_AGE_HOURS,
} from "./config.js";

const lc = (s) => (s || "").toLowerCase();

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildWordMatcher(term) {
  const clean = lc(term).trim();
  return new RegExp(`(?<![a-z0-9])${escapeRegex(clean)}(?![a-z0-9])`, "i");
}

const BRAND_MATCHERS = BRAND_CATALOG.map((entry) => ({
  brand: entry.brand,
  patterns: entry.aliases.map(buildWordMatcher),
}));

function containsAny(haystack, words) {
  return words.filter((w) => haystack.includes(lc(w)));
}

export function detectBrands(text) {
  const matched = [];
  for (const entry of BRAND_MATCHERS) {
    if (entry.patterns.some((re) => re.test(text))) {
      matched.push(entry.brand);
    }
  }
  return matched;
}

export function detectMarket(article, text) {
  const hay = lc(text);
  const hasID = /\b(indonesia|jakarta|rupiah|tkdn|sdppi|postel)\b|\brp\s?\d/i.test(hay) ||
    /\b(diluncurkan|meluncur|hadir di indonesia|resmi masuk indonesia|harga resmi)\b/i.test(hay);
  const hasPH = /\b(philippines|philippine|manila|pinoy|ph price)\b|₱|\bphp\s?\d/i.test(hay) ||
    /\b(arrives in the philippines|now in the philippines|price in the philippines)\b/i.test(hay);
  const hasMY = /\b(malaysia|kuala lumpur|ringgit|dilancarkan)\b|\brm\s?\d/i.test(hay);

  if (article.country === "ID" || (hasID && !hasPH)) return "ID";
  if (article.country === "PH" || (hasPH && !hasID)) return "PH";
  if (article.country === "MY" || hasMY) return "MY";
  return article.country || "GLOBAL";
}

function articleAgeHours(pubDate) {
  if (!pubDate) return 0; // unknown age -> treat as fresh (RSS/HTML usually recent)
  const t = new Date(pubDate).getTime();
  if (Number.isNaN(t)) return 0;
  return (Date.now() - t) / 36e5;
}

/**
 * Classify one article. Returns null if not relevant, else { kind, market, brands, matched, ageHours }.
 * kind: "NEW_LAUNCH" | "VARIANT"
 * market: "ID" | "PH" | "MY" | "GLOBAL"
 */
export function classify(article, maxAgeHours = DEFAULT_MAX_AGE_HOURS, allowedCountries = null) {
  const text = `${article.title || ""} ${article.snippet || ""}`;
  const hay = lc(text);

  if (containsAny(hay, EXCLUDE_KEYWORDS).length > 0) return null;

  const brands = detectBrands(text);
  if (brands.length === 0) return null;

  const age = articleAgeHours(article.pubDate);
  if (age > maxAgeHours) return null;

  const launchHits = containsAny(hay, LAUNCH_KEYWORDS);
  if (launchHits.length === 0) return null;

  const market = detectMarket(article, text);
  if (allowedCountries && allowedCountries.size > 0 && !allowedCountries.has(market)) {
    return null;
  }

  const variantHits = containsAny(hay, VARIANT_KEYWORDS);
  const kind = variantHits.length > 0 ? "VARIANT" : "NEW_LAUNCH";

  return {
    kind,
    market,
    brands,
    matched: [...new Set([...launchHits, ...variantHits])].slice(0, 5),
    ageHours: Math.round(age),
  };
}

export function filterLaunches(articles, seenUrls, maxAgeHours, allowedCountries = null) {
  const out = [];
  for (const a of articles) {
    if (!a.link || seenUrls.has(a.link)) continue;
    const c = classify(a, maxAgeHours, allowedCountries);
    if (c) out.push({ ...a, ...c });
  }
  // Prioritize Indonesia & Philippines first, then newest first
  const marketPriority = { ID: 0, PH: 1, MY: 2, GLOBAL: 3 };
  out.sort((x, y) => {
    const mp = (marketPriority[x.market] ?? 9) - (marketPriority[y.market] ?? 9);
    if (mp !== 0) return mp;
    return new Date(y.pubDate || 0) - new Date(x.pubDate || 0);
  });
  return out;
}
