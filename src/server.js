import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import launchesHandler from "../api/launches.js";
import cronHandler from "../api/cron.js";

try {
  if (typeof process.loadEnvFile === "function") process.loadEnvFile();
} catch {
  // Ignore missing .env
}

function enhanceRes(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    if (!res.getHeader("Content-Type")) {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
    }
    res.end(JSON.stringify(data));
    return res;
  };
  return res;
}

export function createServer() {
  const indexPath = path.join(process.cwd(), "public", "index.html");

  return http.createServer(async (req, res) => {
    const wrappedRes = enhanceRes(res);
    const url = new URL(req.url || "/", "http://localhost");

    if (url.pathname === "/api/launches") {
      return launchesHandler(req, wrappedRes);
    }
    if (url.pathname === "/api/cron") {
      return cronHandler(req, wrappedRes);
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      try {
        const html = await readFile(indexPath, "utf8");
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
      } catch (e) {
        wrappedRes.status(500).json({ error: String(e.message || e) });
      }
      return;
    }

    wrappedRes.status(404).json({ error: "Not found" });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  const server = createServer();
  server.listen(port, () => {
    console.log(`Live dashboard running at http://localhost:${port}`);
  });
}
