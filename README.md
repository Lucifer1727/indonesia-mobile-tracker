# Indonesia & Philippines Phone Launch Tracker

Daily crawler that monitors **Indonesia** and **Philippines** mobile tech media + official brand sites (plus Malaysia & GSMArena watchlist), detects new smartphone launches and variants across all major and regional brands, and sends a custom HTML digest via Gmail.

## How it works

```
GitHub Actions (daily 05:30 & 06:30 UTC)  OR  Vercel Cron (daily)
        |
        v
src/index.js
  1. Fetch RSS + HTML from ID, PH, MY, and GSMArena sources (50+ sites/brand portals)
  2. Match all smartphone brands (global, Chinese, Indonesian & Philippine local brands)
  3. Filter by launch/variant keywords (EN, ID, MY) and exclude non-phone gadgets
  4. Classify market (🇮🇩 ID, 🇵🇭 PH, 🇲🇾 MY, 🌏 GLOBAL) & dedupe via state/last_seen.json
  5. Save updated state & send custom grouped HTML email via Gmail SMTP
```

## Quick start (GitHub Actions — recommended, 100% free)

### 1. Push this repo to GitHub

### 2. Create a Gmail App Password
1. Go to https://myaccount.google.com/apppasswords
   (requires 2-Step Verification ON)
2. Create app → name `phone-tracker` → copy the 16-char password
   (looks like `abcd efgh ijkl mnop` — enter without spaces)

### 3. Add GitHub Secrets
Repo → Settings → Secrets and variables → Actions → New repository secret:

| Secret | Value |
|--------|-------|
| `GMAIL_USER` | your gmail, e.g. `you@gmail.com` |
| `GMAIL_APP_PASSWORD` | 16-char app password |
| `NOTIFY_EMAIL` | where to send digest (one address, or comma-separated: `a@gmail.com, b@gmail.com`) |

Optional **Repository Variables** (Settings → Secrets and variables → Actions → Variables):
- `COUNTRIES`: e.g. `ID,PH` to only receive Indonesia and Philippines launches (omit for all markets).
- `MAIL_TITLE`: custom heading in the email banner.
- `MAIL_SUBJECT_PREFIX`: optional subject tag like `[Mobile Alert]`.

### 4. Trigger & Test
- Scheduled daily at `05:30 UTC` (`12:30 WIB` / `13:30 PHT`) with a `06:30 UTC` backup run.
- Manual trigger anytime: Actions tab → `Daily phone launch crawl` → **Run workflow**.
- Set `send_empty: true` in workflow dispatch (or `SEND_EMPTY_EMAIL=true`) to trigger a test email even when there are 0 new launches.

## Vercel Live Updates Page + Cron

This repo also includes a live web dashboard ([public/index.html](public/index.html)) backed by `/api/launches` ([api/launches.js](api/launches.js)):

1. Import this repo on [Vercel](https://vercel.com/new) (no build step or framework needed)
2. Open your deployed Vercel URL `/` to view live smartphone launches & variants across Indonesia, Philippines, Malaysia, and Global feeds (with market/brand/type/search filters and live refresh)
3. Optional: add `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFY_EMAIL`, and `CRON_SECRET` env vars in the Vercel dashboard for the daily `/api/cron` job defined in `vercel.json`
4. NOTE: Vercel serverless has no persistent disk (`state/last_seen.json` is read-only there), so keep GitHub Actions enabled for exact daily email deduplication, while Vercel serves the live dashboard!

Preview the Vercel live page locally anytime:

```bash
npm run web
# open http://localhost:3000
```

## Add / remove sites or brands

Edit `src/config.js`:
- `SOURCES`: add/remove RSS feeds or HTML brand portals (`country: "ID" | "PH" | "MY" | "GLOBAL"`).
- `BRAND_CATALOG`: add any brand and its aliases.
- `LAUNCH_KEYWORDS`, `VARIANT_KEYWORDS`, `EXCLUDE_KEYWORDS`: tune detection rules.

## Local run

```bash
npm install
cp .env.example .env   # fill in Gmail creds
npm start

# Dry run (no email, no state save):
npm run dry-run

# Dry run + generate local preview.html to inspect the email design:
node src/index.js --dry-run --preview

# Force send email even with 0 new items:
npm run send-test

# Run unit tests:
npm test
```

## Files

- `src/config.js` — Indonesia, Philippines, Malaysia & global sources + all phone brands + keywords
- `src/crawler.js` — RSS + HTML fetch
- `src/filter.js` — country-aware launch/variant/brand classifier
- `src/state.js` — dedupe state load/save
- `src/mailer.js` — custom grouped HTML + plain-text Gmail digest
- `src/index.js` — orchestrator + CLI flags
- `api/cron.js` — Vercel cron handler
- `state/last_seen.json` — seen URLs (auto-updated)
- `test/*.test.js` — unit tests for filtering and custom email rendering
