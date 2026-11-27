import { neonQuery } from "./neon-query.mjs";
import { initialize } from "./catalog.mjs";
if (!process.env.DATABASE_URL)
  throw Error("Задайте DATABASE_URL проекта Neon.");
const query = neonQuery(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
let seed;
if (process.argv.includes("--from-local")) {
  const r = await fetch("http://127.0.0.1:5188/api/catalog");
  if (!r.ok) throw Error("Запустите локальную админку.");
  seed = await r.json();
}
await initialize(
  query,
  seed,
  async (id) => {
    const r = await fetch(
      "http://127.0.0.1:5188/api/catalog?image=" + encodeURIComponent(id),
    );
    if (!r.ok) throw Error("Не удалось перенести фото.");
    return Buffer.from(await r.arrayBuffer()).toString("base64");
  },
);
console.log("Демонстрационный каталог готов.");
