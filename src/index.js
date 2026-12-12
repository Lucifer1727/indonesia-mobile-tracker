import { pathToFileURL } from "node:url";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { crawlAll } from "./crawler.js";
import { filterLaunches } from "./filter.js";
import { loadState, saveState } from "./state.js";
import { sendDigest, buildHtml } from "./mailer.js";
import { DEFAULT_MAX_AGE_HOURS, SOURCES } from "./config.js";

// Load local .env automatically if present (Node 20.12+/22+)
try {
  if (typeof process.loadEnvFile === "function") process.loadEnvFile();
} catch {
  // Ignore missing .env in CI/Vercel
}

function parseAllowedCountries(raw) {
  const value = (raw || "").trim();
  if (!value) return null;
  const set = new Set(
    value
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
  );
  return set.size > 0 ? set : null;
}

export async function runDaily(options = {}) {
  const dryRun = options.dryRun === true || process.env.DRY_RUN === "true";
  if (dryRun) process.env.DRY_RUN = "true";

  const maxAgeHours = Number(process.env.MAX_AGE_HOURS || DEFAULT_MAX_AGE_HOURS);
  const allowedCountries = parseAllowedCountries(options.countries ?? process.env.COUNTRIES);

  console.log(
    `Crawling ${SOURCES.length} sources (max age ${maxAgeHours}h${
      allowedCountries ? `, markets: ${[...allowedCountries].join(",")}` : ""
    })...`
  );

  const { articles, errors } = await crawlAll();
  console.log(`Fetched ${articles.length} articles, ${errors.length} feed errors.`);
  if (errors.length) console.log("Feed errors:", errors.join(" | "));

  const { seenUrls } = await loadState();
  const fresh = filterLaunches(articles, seenUrls, maxAgeHours, allowedCountries);
  console.log(`Detected ${fresh.length} new launch/variant items.`);

  // Mark ALL fetched URLs as seen so next run only reports truly new ones.
  // Saved BEFORE sending email so a mail failure doesn't cause repeat alerts.
  for (const a of articles) if (a.link) seenUrls.add(a.link);

  if (dryRun) {
    console.log("[DRY_RUN] state NOT saved (re-run without DRY_RUN for real).");
  } else {
    await saveState(seenUrls);
  }

  const meta = {
    sourcesChecked: new Set(articles.map((a) => a.source)).size,
    totalFetched: articles.length,
  };

  if (options.previewPath) {
    const date = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
    const html = buildHtml(fresh, errors, { ...meta, date });
    const outPath = path.resolve(options.previewPath);
    await writeFile(outPath, html, "utf8");
    console.log(`Preview HTML written to ${outPath}`);
  }

  const shouldSend =
    fresh.length > 0 || process.env.SEND_EMPTY_EMAIL === "true" || options.sendEmpty === true;

  let mailInfo = null;
  if (shouldSend) {
    mailInfo = await sendDigest({
      items: fresh,
      errors,
      meta,
    });
    console.log("Email result:", mailInfo && mailInfo.messageId ? mailInfo.messageId : mailInfo);
  } else {
    console.log("No new items — skipping email (set SEND_EMPTY_EMAIL=true to force).");
  }

  return { totalFetched: articles.length, fresh, errors, mailInfo };
}

function parseCliArgs(argv) {
  const args = new Set(argv);
  return {
    dryRun: args.has("--dry-run") || args.has("--crawl"),
    sendEmpty: args.has("--send-empty"),
    previewPath: args.has("--preview") ? "preview.html" : null,
  };
}

// Run directly: `node src/index.js`
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runDaily(parseCliArgs(process.argv.slice(2)))
    .then(() => process.exit(0))
    .catch((e) => {
      console.error("FATAL:", e);
      process.exit(1);
    });
}
