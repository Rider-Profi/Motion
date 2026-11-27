import {
  createHash,
  createHmac,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import samples from "../src/data/editorial.json" with { type: "json" };
import looks from "../src/data/looks.json" with { type: "json" };
const defaults = [
  ["running", "Running", "Бег по городу", "#FF642E", "runner"],
  ["outdoor", "Outdoor", "Горные маршруты", "#B9D5A0", "ridge-high"],
  ["football", "Football", "Игра на газоне", "#B8FF35", "strike-fg"],
];
function migrate(old) {
  return {
    directions: defaults.map(([id, name, description, accent]) => ({
      id,
      name,
      description,
      accent,
    })),
    products: Object.entries(samples).map(([id, p], i) => ({
      ...p,
      ...old[id],
      id,
      direction: defaults[i][0],
      photos: [defaults[i][4]],
    })),
    collections: (old.collections || looks).map((c) => ({
      ...c,
      directions: [],
    })),
  };
}
const slug = /^[a-z0-9][a-z0-9-]{0,79}$/,
  media = /^media-[0-9a-f-]{36}$/;
const error = (status, message) =>
  Object.assign(new Error(message), { status });
function check(ok, msg) {
  if (!ok) throw error(400, msg);
}
function string(x, max) {
  check(
    typeof x === "string" && x.trim() && x.trim().length <= max,
    "Проверьте длину и заполнение полей.",
  );
  return x.trim();
}
function list(arr, max) {
  check(Array.isArray(arr) && arr.length <= max, "Проверьте число элементов.");
  return arr;
}
function ids(rows, max) {
  const result = new Set();
  for (const r of list(rows, max)) {
    check(
      r &&
        typeof r.id === "string" &&
        slug.test(r.id) &&
        r.id !== "all" &&
        !result.has(r.id),
      "Неверный или повторяющийся идентификатор.",
    );
    result.add(r.id);
  }
  return result;
}
function validate(v) {
  const dirs = ids(v.directions, 60),
    products = ids(v.products, 300);
  ids(v.collections, 100);
  const directions = v.directions.map((d) => {
    check(/^#[a-fA-F0-9]{6}$/.test(d.accent), "Укажите цвет направления.");
    return {
      id: d.id,
      name: string(d.name, 80),
      description: string(d.description, 240),
      accent: d.accent,
    };
  });
  const items = v.products.map((p) => {
    check(dirs.has(p.direction), "Выберите направление модели.");
    check(
      Number.isSafeInteger(p.price) && p.price > 0 && p.price <= 99999999,
      "Проверьте цену.",
    );
    const photos = list(p.photos, 8);
    check(
      photos.length &&
        photos.every(
          (s) =>
            typeof s === "string" &&
            (media.test(s) || defaults.some((d) => d[4] === s)),
        ),
      "Добавьте фото карточки.",
    );
    return {
      id: p.id,
      direction: p.direction,
      name: string(p.name, 80),
      price: p.price,
      benefit: string(p.benefit, 240),
      photoAlt: string(p.photoAlt, 400),
      photos: [...new Set(photos)],
      features: list(p.features, 12).map((f) => ({
        title: string(f.title, 80),
        description: string(f.description, 600),
      })),
    };
  });
  const collections = v.collections.map((c) => {
    check(
      list(c.models, 300).every((id) => products.has(id)) &&
        list(c.directions, 60).every((id) => dirs.has(id)),
      "Проверьте состав коллекции.",
    );
    return {
      id: c.id,
      name: string(c.name, 80),
      description: string(c.description, 240),
      models: [...new Set(c.models)],
      directions: [...new Set(c.directions)],
    };
  });
  return { directions, products: items, collections };
}
export async function initialize(query, source, readImage) {
  await query(
    "CREATE TABLE IF NOT EXISTS motion_catalog (id text PRIMARY KEY,content jsonb NOT NULL,revision integer NOT NULL DEFAULT 1)",
    [],
  );
  await query(
    "CREATE TABLE IF NOT EXISTS motion_media (id text PRIMARY KEY, image text NOT NULL)",
    [],
  );
  await query(
    "CREATE TABLE IF NOT EXISTS motion_workspace (id integer PRIMARY KEY,live jsonb NOT NULL,draft jsonb NOT NULL,revision integer NOT NULL DEFAULT 1,published integer NOT NULL DEFAULT 1)",
    [],
  );
  if ((await query("SELECT id FROM motion_workspace WHERE id=1", [])).length)
    return;
  const old = Object.fromEntries(
    (await query("SELECT id,content FROM motion_catalog", [])).map((r) => [
      r.id,
      r.content,
    ]),
  );
  const doc = validate(source?.products ? source : migrate(source || old));
  if (readImage) {
    for (const id of new Set(
      doc.products.flatMap((p) => p.photos.filter((ref) => media.test(ref))),
    )) {
      const img = await readImage(id);
      await query(
        "INSERT INTO motion_media(id,image) VALUES($1,$2) ON CONFLICT(id) DO NOTHING",
        [id, img],
      );
    }
  }
  await query(
    "INSERT INTO motion_workspace(id,live,draft) VALUES(1,$1::jsonb,$1::jsonb) ON CONFLICT DO NOTHING",
    [JSON.stringify(doc)],
  );
}
const hash = (s) => createHash("sha256").update(s).digest();
const equal = (a, b) => timingSafeEqual(hash(a), hash(b));
const sign = (key, body) =>
  createHmac("sha256", key)
    .update("preview:" + body)
    .digest("hex");
function validTicket(token, key, revision) {
  const [rev, exp, sig] = token.split(".");
  return (
    key?.length >= 24 &&
    Number(rev) === revision &&
    Number(exp) > Date.now() &&
    equal(sig || "", sign(key, rev + "." + exp))
  );
}
async function body(req) {
  let raw = req.body;
  if (raw === undefined) {
    let n = 0;
    const chunks = [];
    for await (const c of req) {
      n += c.length;
      if (n > 3000000) throw error(413, "Файл слишком большой.");
      chunks.push(c);
    }
    raw = Buffer.concat(chunks).toString();
  }
  try {
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    throw error(400, "Некорректные данные.");
  }
}
export function handler(query, password) {
  return async (req, res) => {
    function send(status, data) {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(data));
    }
    try {
      const params = new URL(req.url, "http://localhost").searchParams,
        action = params.get("action"),
        token = params.get("preview") || "";
      const admin =
        password?.length >= 24 &&
        equal(req.headers.authorization || "", "Bearer " + password);
      if (req.method !== "GET" && !admin)
        throw error(401, "Проверьте пароль администратора.");
      if (req.method === "POST" && action === "upload") {
        const { image } = await body(req);
        check(
          typeof image === "string" && image.length <= 2600000,
          "Изображение слишком большое.",
        );
        const b = Buffer.from(image, "base64");
        check(
          b.length >= 20 &&
            b.toString("ascii", 0, 4) === "RIFF" &&
            b.toString("ascii", 8, 12) === "WEBP",
          "Нужен файл WebP.",
        );
        const id = "media-" + randomUUID();
        await query("INSERT INTO motion_media(id,image) VALUES($1,$2)", [
          id,
          b.toString("base64"),
        ]);
        return send(201, { id });
      }
      if (req.method === "POST" && !action) return send(200, { ok: true });
      if (req.method === "PUT" && !action) {
        const { revision, document } = await body(req);
        check(
          Number.isSafeInteger(revision) && document,
          "Укажите версию черновика.",
        );
        const doc = validate(document);
        const refs = [
          ...new Set(
            doc.products.flatMap((p) =>
              p.photos.filter((id) => media.test(id)),
            ),
          ),
        ];
        if (refs.length) {
          const found = await query(
            "SELECT id FROM motion_media WHERE id IN (SELECT jsonb_array_elements_text($1::jsonb))",
            [JSON.stringify(refs)],
          );
          check(found.length === refs.length, "Не все фотографии загружены.");
        }
        const rows = await query(
          "UPDATE motion_workspace SET draft=$1::jsonb,revision=revision+1 WHERE id=1 AND revision=$2 RETURNING revision,published",
          [JSON.stringify(doc), revision],
        );
        if (!rows.length)
          throw error(
            409,
            "Черновик изменён в другой вкладке. Обновите страницу.",
          );
        return send(200, rows[0]);
      }
      if (req.method === "POST" && action === "publish") {
        const { revision, ticket } = await body(req);
        check(
          typeof ticket === "string" && validTicket(ticket, password, revision),
          "Откройте предпросмотр текущей версии.",
        );
        const rows = await query(
          "UPDATE motion_workspace SET live=draft,published=revision WHERE id=1 AND revision=$1 RETURNING revision,published",
          [revision],
        );
        if (!rows.length)
          throw error(
            409,
            "Версия изменилась. Откройте актуальный предпросмотр.",
          );
        return send(200, rows[0]);
      }
      if (req.method !== "GET") throw error(405, "Метод не поддерживается.");
      const [r] = await query(
        "SELECT live,draft,revision,published FROM motion_workspace WHERE id=1",
        [],
      );
      if (!r) throw error(503, "Инициализируйте каталог.");
      if (action === "draft") {
        if (!admin) throw error(401, "Требуется вход.");
        const body = r.revision + "." + (Date.now() + 3600000);
        return send(200, {
          document: r.draft,
          revision: r.revision,
          published: r.published,
          ticket: body + "." + sign(password, body),
        });
      }
      if (token && !validTicket(token, password, r.revision))
        throw error(
          403,
          "Предпросмотр устарел. Откройте его снова из редактора.",
        );
      const doc = token ? r.draft : r.live;
      if (params.has("image")) {
        const id = params.get("image");
        if (!admin && !doc.products.some((p) => p.photos.includes(id)))
          throw error(404, "Фото не найдено.");
        const [img] = await query(
          "SELECT image FROM motion_media WHERE id=$1",
          [id],
        );
        if (!img) throw error(404, "Фото не найдено.");
        res.writeHead(200, {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        });
        return res.end(Buffer.from(img.image, "base64"));
      }
      return send(200, doc);
    } catch (e) {
      send(e.status || 503, {
        error: e.status ? e.message : "База каталога недоступна.",
      });
    }
  };
}
