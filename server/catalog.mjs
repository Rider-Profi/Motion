import { createHash, timingSafeEqual } from "node:crypto";
import samples from "../src/data/editorial.json" with { type: "json" };
import looks from "../src/data/looks.json" with { type: "json" };
const initial = { ...samples, collections: looks };
const keys = Object.keys(samples);
export async function initialize(query, source = initial) {
  const seed = Object.fromEntries(
    Object.keys(initial).map((id) => [id, validate(id, source[id])]),
  );
  await query(
    "CREATE TABLE IF NOT EXISTS motion_catalog (id text PRIMARY KEY, content jsonb NOT NULL, revision integer NOT NULL DEFAULT 1)",
    [],
  );
  await query(
    "INSERT INTO motion_catalog(id,content) SELECT key,value FROM jsonb_each($1::jsonb) ON CONFLICT(id) DO NOTHING",
    [JSON.stringify(seed)],
  );
}
const invalid = () => {
  throw new Error("Проверьте обязательные поля, длину текста и цену.");
};
function str(v, max) {
  if (typeof v !== "string" || !v.trim() || v.trim().length > max) invalid();
  return v.trim();
}
function validate(id, p) {
  if (id === "collections") {
    if (!Array.isArray(p) || p.length > 40) invalid();
    const ids = new Set();
    return p.map((c) => {
      if (
        !c ||
        typeof c.id !== "string" ||
        !/^[a-z0-9-]{1,60}$/.test(c.id) ||
        ids.has(c.id) ||
        !Array.isArray(c.models) ||
        !c.models.length ||
        c.models.some((s) => !keys.includes(s))
      )
        invalid();
      ids.add(c.id);
      return {
        id: c.id,
        name: str(c.name, 80),
        description: str(c.description, 240),
        models: [...new Set(c.models)],
      };
    });
  }
  if (
    !p ||
    !Number.isSafeInteger(p.price) ||
    p.price <= 0 ||
    p.price > 99999999 ||
    !Array.isArray(p.features) ||
    p.features.length !== 3
  )
    invalid();
  return {
    name: str(p.name, 80),
    price: p.price,
    benefit: str(p.benefit, 240),
    photoAlt: str(p.photoAlt, 400),
    features: p.features.map((f) => ({
      title: str(f?.title, 80),
      description: str(f?.description, 600),
    })),
  };
}
const digest = (s) => createHash("sha256").update(s).digest();
export function handler(query, password) {
  return async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(data));
    };
    try {
      if (req.method === "GET") {
        const rows = await query(
          "SELECT id,content,revision FROM motion_catalog ORDER BY id",
          [],
        );
        if (rows.length !== keys.length + 1)
          return send(503, { error: "Каталог ещё не инициализирован." });
        return send(
          200,
          Object.fromEntries(
            rows.map((r) => [
              r.id,
              { product: r.content, revision: r.revision },
            ]),
          ),
        );
      }
      if (!["POST", "PUT"].includes(req.method))
        return send(405, { error: "Метод не поддерживается." });
      if (!password || password.length < 24)
        return send(503, { error: "Настройте пароль администратора." });
      if (
        !timingSafeEqual(
          digest(req.headers.authorization ?? ""),
          digest("Bearer " + password),
        )
      )
        return send(401, { error: "Проверьте пароль администратора." });
      if (req.method === "POST") return send(200, { ok: true });
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return send(415, { error: "Требуется JSON." });
      let data = req.body;
      if (data === undefined) {
        const chunks = [];
        let size = 0;
        for await (const b of req) {
          size += b.length;
          if (size > 65536)
            return send(413, { error: "Слишком большой запрос." });
          chunks.push(b);
        }
        data = Buffer.concat(chunks).toString();
      }
      let value, id, revision;
      try {
        if (typeof data === "string") data = JSON.parse(data);
        ({ id, revision } = data);
        if (!Object.hasOwn(initial, id) || !Number.isSafeInteger(revision))
          invalid();
        value = validate(id, data.product);
      } catch (e) {
        return send(400, { error: "Проверьте поля и состав коллекции." });
      }
      const rows = await query(
        "UPDATE motion_catalog SET content=$1::jsonb, revision=revision+1 WHERE id=$2 AND revision=$3 RETURNING content,revision",
        [JSON.stringify(value), id, revision],
      );
      if (!rows.length)
        return send(409, {
          error:
            "Данные уже изменились. Скопируйте правки и обновите страницу.",
        });
      return send(200, {
        product: rows[0].content,
        revision: rows[0].revision,
      });
    } catch {
      return send(503, {
        error: "База каталога недоступна. Попробуйте позже.",
      });
    }
  };
}
