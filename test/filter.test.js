import test from "node:test";
import assert from "node:assert/strict";
import { classify, filterLaunches, detectBrands } from "../src/filter.js";
import { BRAND_CATALOG, SOURCES } from "../src/config.js";

const nowIso = () => new Date().toISOString();

test("detects Indonesian smartphone launches including local brands and Indonesian keywords", () => {
  const article = {
    source: "Gizmologi (ID)",
    country: "ID",
    title: "Advan X1 Resmi Meluncur di Indonesia, Bawa Kamera 64MP dan Harga Rp 1 Jutaan",
    link: "https://gizmologi.id/advan-x1-resmi",
    pubDate: nowIso(),
    snippet: "Smartphone lokal ini resmi dirilis untuk pasar Indonesia.",
  };

  const result = classify(article);
  assert.ok(result, "Expected Indonesian launch to classify");
  assert.equal(result.kind, "NEW_LAUNCH");
  assert.equal(result.market, "ID");
  assert.deepEqual(result.brands, ["Advan"]);
});

test("detects Philippines smartphone launches and variants", () => {
  const article = {
    source: "YugaTech",
    country: "PH",
    title: "TECNO Camon 40 Pro 5G 512GB variant now available in the Philippines",
    link: "https://www.yugatech.com/tecno-camon-40-pro",
    pubDate: nowIso(),
    snippet: "Local pricing and pre-order details announced in Manila.",
  };

  const result = classify(article);
  assert.ok(result);
  assert.equal(result.kind, "VARIANT");
  assert.equal(result.market, "PH");
  assert.deepEqual(result.brands, ["TECNO"]);
});

test("excludes non-phone products and avoids false brand substring matches", () => {
  const smartwatch = {
    source: "JagatReview",
    country: "ID",
    title: "Huawei Watch GT 5 Resmi Diluncurkan di Indonesia",
    link: "https://jagatreview.com/watch-gt-5",
    pubDate: nowIso(),
    snippet: "Smartwatch terbaru dengan baterai tahan lama.",
  };
  assert.equal(classify(smartwatch), null);

  // "climate" contains "mate", "algorithm" contains "lg", "Singapura" contains "pura"
  assert.deepEqual(detectBrands("Climate algorithm launched in Singapura"), []);
});

test("supports country filtering and sorts ID & PH before MY/GLOBAL", () => {
  const articles = [
    {
      source: "SoyaCincau",
      country: "MY",
      title: "HONOR Magic 7 Pro launched in Malaysia",
      link: "https://soyacincau.com/honor-magic-7-pro",
      pubDate: nowIso(),
      snippet: "",
    },
    {
      source: "Unbox.ph",
      country: "PH",
      title: "Samsung Galaxy A56 launched in the Philippines",
      link: "https://unbox.ph/galaxy-a56",
      pubDate: nowIso(),
      snippet: "",
    },
    {
      source: "Selular.id (ID)",
      country: "ID",
      title: "Xiaomi 15 Ultra resmi hadir di Indonesia",
      link: "https://selular.id/xiaomi-15-ultra",
      pubDate: nowIso(),
      snippet: "",
    },
  ];

  const all = filterLaunches(articles, new Set(), 48);
  assert.deepEqual(
    all.map((a) => a.market),
    ["ID", "PH", "MY"]
  );

  const idPhOnly = filterLaunches(articles, new Set(), 48, new Set(["ID", "PH"]));
  assert.deepEqual(
    idPhOnly.map((a) => a.market),
    ["ID", "PH"]
  );
});

test("config covers both Indonesia and Philippines and comprehensive brand catalog", () => {
  const countries = new Set(SOURCES.map((s) => s.country));
  assert.ok(countries.has("ID"));
  assert.ok(countries.has("PH"));
  assert.ok(BRAND_CATALOG.length >= 40);
});
