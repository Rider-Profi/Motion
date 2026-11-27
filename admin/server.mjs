import http from "node:http";
import { homedir } from "node:os";
import { readFile, writeFile, mkdir, realpath } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import { neonQuery } from "../server/neon-query.mjs";
import { initialize, handler } from "../server/catalog.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const state = resolve(
  process.env.MOTION_LOCAL_DIR || resolve(process.env.LOCALAPPDATA || homedir(), "MotionPortfolio/local-admin"),
);
await mkdir(state, { recursive: true });
const keyFile = resolve(state, "password.txt");
if (!process.env.ADMIN_PASSWORD) {
  try {
    await writeFile(keyFile, randomBytes(32).toString("hex"), {
      flag: "wx",
      mode: 0o600,
    });
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
  }
}
const password =
  process.env.ADMIN_PASSWORD || (await readFile(keyFile, "utf8")).trim();
const useNeon = process.argv.includes("--neon");
async function offlineQuery() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(resolve(state, "postgres"));
  const query = async (t, p) => (await db.query(t, p)).rows;
  await initialize(query);
  return query;
}
const query = useNeon ? neonQuery() : await offlineQuery();
const api = handler(query, password),
  port = Number(process.env.MOTION_PORT || (useNeon ? 5190 : 5188));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
http
  .createServer(async (req, res) => {
    try {
      if (req.headers.host !== "127.0.0.1:" + port) {
        res.writeHead(403);
        return res.end();
      }
      const path = decodeURIComponent(
        new URL(req.url, "http://127.0.0.1").pathname,
      );
      if (path === "/api/catalog") return await api(req, res);
      if (req.method !== "GET") {
        res.writeHead(405);
        return res.end();
      }
      const isAdmin = [
        "/admin",
        "/admin/",
        "/admin/index.html",
        "/admin/editor.css",
        "/admin/editor.js",
      ].includes(path);
      const dir = resolve(root, isAdmin ? "admin" : "dist"),
        name = isAdmin
          ? path.endsWith(".js")
            ? "editor.js"
            : path.endsWith(".css")
              ? "editor.css"
              : "index.html"
          : path === "/"
            ? "index.html"
            : path.slice(1);
      const file = await realpath(resolve(dir, name));
      if (!file.startsWith(dir + sep)) throw Error();
      let body = await readFile(file);
      if (!isAdmin && name === "index.html")
        body = body
          .toString()
          .replace(
            "<head>",
            '<head><meta name="motion-api" content="/api/catalog">',
          );
      res.writeHead(200, {
        "Content-Type": mime[extname(file)] || "application/octet-stream",
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Не найдено");
    }
  })
  .listen(port, "127.0.0.1", () => {
    console.log("Catalog database: " + (useNeon ? "Neon Postgres" : "local PGlite"));
    console.log("Редактор: http://127.0.0.1:" + port + "/admin/");
    if (!process.env.ADMIN_PASSWORD)
      console.log("Файл локального пароля: " + keyFile);
  });

