import { crawlAll as defaultCrawlAll } from "../src/crawler.js";
import { filterLaunches } from "../src/filter.js";
import { loadState as defaultLoadState } from "../src/state.js";
import { BRAND_CATALOG, DEFAULT_MAX_AGE_HOURS, SOURCES } from "../src/config.js";

function parseCountries(raw) {
  const value = String(raw || "").trim();
  if (!value) return null;
  const set = new Set(
    value
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
  );
  return set.size > 0 ? set : null;
}

function clampMaxAge(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_MAX_AGE_HOURS;
  return Math.min(Math.max(Math.round(n), 1), 168);
}

export function createLaunchesHandler({
  crawlAll = defaultCrawlAll,
  loadState = defaultLoadState,
} = {}) {
  return async function handler(req, res) {
    if (req.method && req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ ok: false, error: "Method not allowed" });
    }

    try {
      const url = new URL(req.url || "/api/launches", "http://localhost");
      const maxAgeHours = clampMaxAge(url.searchParams.get("maxAge"));
      const allowedCountries = parseCountries(
        url.searchParams.get("countries") ?? process.env.COUNTRIES
      );
      const fresh = url.searchParams.get("fresh") === "1";
      const rssOnly = url.searchParams.get("rssOnly") === "1";
      const timeoutMs = Number(process.env.VERCEL_CRAWL_TIMEOUT_MS) || 7500;

      const [{ articles, errors, sourcesAttempted }, { seenUrls, lastRun }] = await Promise.all([
        crawlAll({ timeoutMs, rssOnly }),
        loadState(),
      ]);

      // Pass empty Set to include all recent launches on the live board,
      // then annotate whether each item was already recorded in state/last_seen.json.
      const matched = filterLaunches(articles, new Set(), maxAgeHours, allowedCountries).map(
        (item) => ({
          ...item,
          alreadySeen: seenUrls.has(item.link),
        })
      );

      res.setHeader(
        "Cache-Control",
        fresh
          ? "no-store, max-age=0"
          : "public, s-maxage=300, stale-while-revalidate=600"
      );

      return res.status(200).json({
        ok: true,
        generatedAt: new Date().toISOString(),
        lastEmailStateRun: lastRun,
        maxAgeHours,
        totalFetched: articles.length,
        sourcesAttempted: sourcesAttempted ?? SOURCES.length,
        sourcesSucceeded: new Set(articles.map((a) => a.source)).size,
        brandsTracked: BRAND_CATALOG.map((b) => b.brand),
        items: matched,
        errors,
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ ok: false, error: String((e && e.message) || e) });
    }
  };
}

export default createLaunchesHandler();
