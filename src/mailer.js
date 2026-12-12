async function transporter() {
  const user = process.env.GMAIL_USER;
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (!user || !pass) {
    throw new Error("Missing GMAIL_USER / GMAIL_APP_PASSWORD env vars. See README + .env.example.");
  }
  const { default: nodemailer } = await import("nodemailer");
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

const MARKET_META = {
  ID: {
    label: "Indonesia",
    flag: "🇮🇩",
    accent: "#dc2626",
    softBg: "#fef2f2",
    softBorder: "#fecaca",
  },
  PH: {
    label: "Philippines",
    flag: "🇵🇭",
    accent: "#2563eb",
    softBg: "#eff6ff",
    softBorder: "#bfdbfe",
  },
  MY: {
    label: "Malaysia",
    flag: "🇲🇾",
    accent: "#0d9488",
    softBg: "#f0fdfa",
    softBorder: "#99f6e4",
  },
  GLOBAL: {
    label: "Global Watchlist",
    flag: "🌏",
    accent: "#475569",
    softBg: "#f8fafc",
    softBorder: "#cbd5e1",
  },
};

const KIND_BADGE = {
  NEW_LAUNCH: { text: "NEW LAUNCH", bg: "#dcfce7", fg: "#166534", border: "#bbf7d0" },
  VARIANT: { text: "NEW VARIANT", bg: "#fef3c7", fg: "#92400e", border: "#fde68a" },
};

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url) {
  const s = String(url || "").trim();
  return /^https?:\/\//i.test(s) ? s : "#";
}

function formatPubDate(pubDate) {
  if (!pubDate) return "Recently detected";
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return String(pubDate);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }) + " WIB";
}

function renderBrandPills(brands = []) {
  return brands
    .slice(0, 4)
    .map(
      (b) =>
        `<span style="display:inline-block;background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700;margin-right:4px;margin-bottom:4px;">${esc(b.toUpperCase())}</span>`
    )
    .join("");
}

function renderArticleCard(a, marketMeta) {
  const badge = KIND_BADGE[a.kind] || KIND_BADGE.NEW_LAUNCH;
  const brandPills = renderBrandPills(a.brands);
  const snippetHtml = a.snippet
    ? `<p style="margin:8px 0 0;font-size:13px;line-height:1.5;color:#475569;">${esc(a.snippet)}</p>`
    : "";
  const matchedHtml =
    a.matched && a.matched.length
      ? `<div style="margin-top:8px;font-size:11px;color:#64748b;">Keywords: <span style="color:#334155;">${esc(a.matched.join(", "))}</span></div>`
      : "";

  return `
    <tr>
      <td style="padding:0 0 12px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e2e8f0;border-left:4px solid ${marketMeta.accent};border-radius:8px;">
          <tr>
            <td style="padding:14px 16px;">
              <div style="margin-bottom:6px;">
                <span style="display:inline-block;background:${badge.bg};color:${badge.fg};border:1px solid ${badge.border};border-radius:999px;padding:2px 8px;font-size:10px;font-weight:700;letter-spacing:0.4px;margin-right:6px;margin-bottom:4px;">${badge.text}</span>
                ${brandPills}
              </div>
              <a href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener noreferrer" style="display:block;font-size:16px;font-weight:700;line-height:1.35;color:#0f172a;text-decoration:none;margin:2px 0 4px;">
                ${esc(a.title)}
              </a>
              <div style="font-size:12px;color:#64748b;">
                <strong style="color:#334155;">${esc(a.source)}</strong> &middot; ${esc(formatPubDate(a.pubDate))}
              </div>
              ${snippetHtml}
              ${matchedHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>`;
}

function renderSection(marketKey, items) {
  if (!items.length) return "";
  const m = MARKET_META[marketKey] || MARKET_META.GLOBAL;
  const rows = items.map((item) => renderArticleCard(item, m)).join("");
  return `
    <tr>
      <td style="padding:20px 24px 4px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:8px 12px;background:${m.softBg};border:1px solid ${m.softBorder};border-radius:8px;">
              <span style="font-size:15px;font-weight:700;color:#0f172a;">${m.flag} ${esc(m.label)}</span>
              <span style="float:right;font-size:12px;font-weight:700;color:${m.accent};">${items.length} item${items.length > 1 ? "s" : ""}</span>
            </td>
          </tr>
          <tr><td style="height:10px;"></td></tr>
          ${rows}
        </table>
      </td>
    </tr>`;
}

export function buildHtml(items, errors = [], meta = {}) {
  const title = process.env.MAIL_TITLE || "ID & PH Mobile Launch Digest";
  const dateLabel = meta.date || new Date().toISOString().slice(0, 10);

  const byMarket = {
    ID: items.filter((i) => (i.market || i.country) === "ID"),
    PH: items.filter((i) => (i.market || i.country) === "PH"),
    MY: items.filter((i) => (i.market || i.country) === "MY"),
    GLOBAL: items.filter((i) => !["ID", "PH", "MY"].includes(i.market || i.country)),
  };
  const variantCount = items.filter((i) => i.kind === "VARIANT").length;

  const sectionsHtml =
    items.length === 0
      ? `
      <tr>
        <td style="padding:28px 24px;text-align:center;">
          <div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:24px;">
            <div style="font-size:28px;margin-bottom:8px;">📭</div>
            <div style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:4px;">No new phone launches detected</div>
            <div style="font-size:13px;color:#64748b;">Scanned ${meta.totalFetched ?? 0} articles across ${meta.sourcesChecked ?? 0} sources in Indonesia, Philippines, and watchlist feeds.</div>
          </div>
        </td>
      </tr>`
      : [
          renderSection("ID", byMarket.ID),
          renderSection("PH", byMarket.PH),
          renderSection("MY", byMarket.MY),
          renderSection("GLOBAL", byMarket.GLOBAL),
        ].join("");

  const errorsHtml =
    errors.length > 0
      ? `
      <tr>
        <td style="padding:0 24px 20px;">
          <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 14px;font-size:12px;color:#92400e;">
            <strong>Feed warnings (${errors.length}):</strong> ${esc(errors.slice(0, 8).join(" | "))}${errors.length > 8 ? ` (+${errors.length - 8} more)` : ""}
          </div>
        </td>
      </tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:20px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:660px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 2px 8px rgba(15,23,42,0.06);">
          <!-- Header -->
          <tr>
            <td style="background:#0f172a;background-image:linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#1d4ed8 100%);padding:24px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#93c5fd;margin-bottom:6px;">
                🇮🇩 Indonesia &amp; 🇵🇭 Philippines Phone Tracker
              </div>
              <h1 style="margin:0;font-size:22px;line-height:1.25;color:#ffffff;font-weight:800;">
                📱 ${esc(title)}
              </h1>
              <div style="margin-top:6px;font-size:13px;color:#cbd5e1;">
                ${esc(dateLabel)} &middot; Covering all major &amp; local smartphone brands
              </div>
            </td>
          </tr>

          <!-- KPI Summary -->
          <tr>
            <td style="padding:16px 24px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:8px 0;margin:0 -8px;">
                <tr>
                  <td width="25%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px;text-align:center;">
                    <div style="font-size:20px;font-weight:800;color:#0f172a;">${items.length}</div>
                    <div style="font-size:11px;color:#64748b;font-weight:600;">Total New</div>
                  </td>
                  <td width="25%" style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:10px;text-align:center;">
                    <div style="font-size:20px;font-weight:800;color:#dc2626;">${byMarket.ID.length}</div>
                    <div style="font-size:11px;color:#991b1b;font-weight:600;">🇮🇩 Indonesia</div>
                  </td>
                  <td width="25%" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:10px;text-align:center;">
                    <div style="font-size:20px;font-weight:800;color:#2563eb;">${byMarket.PH.length}</div>
                    <div style="font-size:11px;color:#1e40af;font-weight:600;">🇵🇭 Philippines</div>
                  </td>
                  <td width="25%" style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px;text-align:center;">
                    <div style="font-size:20px;font-weight:800;color:#d97706;">${variantCount}</div>
                    <div style="font-size:11px;color:#92400e;font-weight:600;">🎨 Variants</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content -->
          ${sectionsHtml}

          <!-- Warnings -->
          ${errorsHtml}

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 24px;font-size:12px;color:#64748b;">
              Scanned <strong>${meta.totalFetched ?? 0}</strong> articles from <strong>${meta.sourcesChecked ?? 0}</strong> sources.
              To customize recipients, brands, or keywords, edit <code style="background:#e2e8f0;padding:1px 4px;border-radius:4px;color:#0f172a;">src/config.js</code> or workflow secrets.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildText(items, errors = [], meta = {}) {
  const header = `ID & PH Mobile Launch Digest — ${meta.date || ""}\nScanned ${meta.totalFetched ?? 0} articles across ${meta.sourcesChecked ?? 0} sources.\n`;
  if (!items.length) {
    return `${header}\nNo new phone launches detected today.`;
  }
  const lines = items.map((a) => {
    const m = MARKET_META[a.market || a.country]?.label || a.country;
    const brands = (a.brands || []).join(", ");
    return `• [${m} | ${a.kind}${brands ? ` | ${brands}` : ""}] ${a.title}\n  ${a.source} — ${a.link}`;
  });
  const errLine = errors.length ? `\n\nFeed warnings (${errors.length}): ${errors.join(" | ")}` : "";
  return `${header}\n${lines.join("\n\n")}${errLine}`;
}

export function buildSubject(items, date) {
  const prefix = process.env.MAIL_SUBJECT_PREFIX ? `${process.env.MAIL_SUBJECT_PREFIX.trim()} ` : "";
  if (items.length === 0) return `${prefix}📱 No new ID/PH phone launches — ${date}`;
  const idCount = items.filter((i) => (i.market || i.country) === "ID").length;
  const phCount = items.filter((i) => (i.market || i.country) === "PH").length;
  const parts = [];
  if (idCount) parts.push(`🇮🇩 ${idCount} ID`);
  if (phCount) parts.push(`🇵🇭 ${phCount} PH`);
  const breakdown = parts.length ? ` (${parts.join(", ")})` : "";
  return `${prefix}📱 ${items.length} new phone launch${items.length > 1 ? "es" : ""}${breakdown} — ${date}`;
}

export async function sendDigest({ items, errors = [], meta = {} }) {
  const to = process.env.NOTIFY_EMAIL || process.env.GMAIL_USER;
  const date = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
  const subject = buildSubject(items, date);
  const fullMeta = { ...meta, date };
  const html = buildHtml(items, errors, fullMeta);
  const text = buildText(items, errors, fullMeta);

  if (process.env.DRY_RUN === "true") {
    console.log("[DRY_RUN] would send to", to, "subject:", subject);
    console.log(JSON.stringify(items, null, 2));
    return { dryRun: true, subject, html, text };
  }

  const t = await transporter();
  const info = await t.sendMail({
    from: process.env.MAIL_FROM || `Mobile Launch Tracker <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
    text,
  });
  return info;
}
