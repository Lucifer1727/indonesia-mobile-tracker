import test from "node:test";
import assert from "node:assert/strict";
import { buildHtml, buildText, buildSubject } from "../src/mailer.js";

const sampleItems = [
  {
    source: "JagatReview",
    country: "ID",
    market: "ID",
    kind: "NEW_LAUNCH",
    brands: ["Samsung"],
    title: "Samsung Galaxy S26 Resmi Meluncur di Indonesia",
    link: "https://www.jagatreview.com/galaxy-s26-id",
    pubDate: "2026-12-12T03:00:00.000Z",
    snippet: "Harga resmi mulai Rp 13 jutaan.",
    matched: ["resmi", "meluncur"],
  },
  {
    source: "YugaTech",
    country: "PH",
    market: "PH",
    kind: "VARIANT",
    brands: ["realme"],
    title: "realme GT 7 New Color Variant arrives in the Philippines",
    link: "https://www.yugatech.com/realme-gt-7-ph",
    pubDate: "2026-12-12T02:00:00.000Z",
    snippet: "Now available in Racing Yellow.",
    matched: ["arrives in the philippines", "new color"],
  },
];

test("buildSubject includes market breakdown counts", () => {
  const subject = buildSubject(sampleItems, "12 Dec 2026");
  assert.match(subject, /2 new phone launches/);
  assert.match(subject, /1 ID/);
  assert.match(subject, /1 PH/);
});

test("buildHtml renders grouped ID and PH sections, brand badges, and escapes HTML", () => {
  const html = buildHtml(
    [
      ...sampleItems,
      {
        source: "Test <Feed>",
        country: "ID",
        market: "ID",
        kind: "NEW_LAUNCH",
        brands: ["Infinix"],
        title: 'Infinix <Note> "50" Launch',
        link: "javascript:alert(1)",
        pubDate: null,
        snippet: "<script>bad()</script>",
        matched: ["launch"],
      },
    ],
    ["Dummy error <feed>"],
    { date: "12 Dec 2026", totalFetched: 120, sourcesChecked: 35 }
  );

  assert.match(html, /Indonesia/);
  assert.match(html, /Philippines/);
  assert.match(html, /SAMSUNG/);
  assert.match(html, /REALME/);
  assert.match(html, /NEW VARIANT/);
  assert.match(html, /Feed warnings \(1\)/);
  assert.ok(!html.includes("<script>bad()</script>"));
  assert.ok(!html.includes("javascript:alert(1)"));
});

test("buildText formats readable plain-text digest and empty state", () => {
  const text = buildText(sampleItems, [], { date: "12 Dec 2026", totalFetched: 50, sourcesChecked: 10 });
  assert.match(text, /\[Indonesia \| NEW_LAUNCH \| Samsung\]/);
  assert.match(text, /\[Philippines \| VARIANT \| realme\]/);

  const emptyText = buildText([], [], { date: "12 Dec 2026", totalFetched: 50, sourcesChecked: 10 });
  assert.match(emptyText, /No new phone launches detected today/);
});
