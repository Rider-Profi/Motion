import { neon } from "@neondatabase/serverless";
import { initialize } from "./catalog.mjs";
if (!process.env.DATABASE_URL)
  throw Error("Задайте DATABASE_URL проекта Neon.");
const sql = neon(process.env.DATABASE_URL);
let seed;
if (process.argv.includes("--from-local")) {
  const r = await fetch("http://127.0.0.1:5188/api/catalog");
  if (!r.ok) throw Error("Запустите локальную админку.");
  seed = Object.fromEntries(
    Object.entries(await r.json()).map(([id, row]) => [id, row.product]),
  );
}
await initialize((text, params) => sql.query(text, params), seed);
console.log("Демонстрационный каталог готов.");
