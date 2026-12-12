import test from "node:test";
import assert from "node:assert/strict";
import { createLaunchesHandler } from "../api/launches.js";

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("api/launches returns filtered launches annotated with alreadySeen status", async () => {
  const now = new Date().toISOString();
  const handler = createLaunchesHandler({
    crawlAll: async () => ({
      articles: [
        {
          source: "Gizmologi (ID)",
          country: "ID",
          title: "Polytron Prime 7 Resmi Meluncur di Indonesia",
          link: "https://gizmologi.id/polytron-prime-7",
          pubDate: now,
          snippet: "Harga resmi diumumkan.",
        },
        {
          source: "YugaTech",
          country: "PH",
          title: "Infinix Note 50 Pro+ arrives in the Philippines",
          link: "https://www.yugatech.com/infinix-note-50-pro",
          pubDate: now,
          snippet: "New storage variant 512GB available.",
        },
      ],
      errors: [],
      sourcesAttempted: 49,
    }),
    loadState: async () => ({
      seenUrls: new Set(["https://gizmologi.id/polytron-prime-7"]),
      lastRun: "2026-12-12T05:30:00.000Z",
    }),
  });

  const res = mockRes();
  await handler({ method: "GET", url: "/api/launches?maxAge=48" }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.items.length, 2);
  assert.equal(res.body.items[0].market, "ID");
  assert.equal(res.body.items[0].alreadySeen, true);
  assert.equal(res.body.items[1].market, "PH");
  assert.equal(res.body.items[1].alreadySeen, false);
  assert.match(res.headers["Cache-Control"], /s-maxage=300/);
});

test("api/launches respects fresh=1 cache bypass and rejects non-GET methods", async () => {
  const handler = createLaunchesHandler({
    crawlAll: async () => ({ articles: [], errors: [], sourcesAttempted: 1 }),
    loadState: async () => ({ seenUrls: new Set(), lastRun: null }),
  });

  const freshRes = mockRes();
  await handler({ method: "GET", url: "/api/launches?fresh=1&countries=ID" }, freshRes);
  assert.equal(freshRes.statusCode, 200);
  assert.match(freshRes.headers["Cache-Control"], /no-store/);

  const postRes = mockRes();
  await handler({ method: "POST", url: "/api/launches" }, postRes);
  assert.equal(postRes.statusCode, 405);
});
