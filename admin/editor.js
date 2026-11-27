const $ = (s) => document.querySelector(s),
  form = $("#editor"),
  fields = $("#fields"),
  status = $("#status");
let doc,
  key = "",
  section = "products",
  id = "",
  item,
  revision,
  published,
  ticket,
  reviewed = 0,
  dirty = false,
  busy = false;
const pendingImages = new Map();
const labels = {
  products: ["Карточки", "Новая карточка"],
  directions: ["Направления", "Новое направление"],
  collections: ["Коллекции", "Новая коллекция"],
};
function el(tag, text) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  return n;
}
function button(text, fn) {
  const b = el("button", text);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function field(group, title, control) {
  const l = el("label", title);
  l.append(control);
  group.append(l);
}
function text(group, obj, k, title, max, long = false) {
  const i = el(long ? "textarea" : "input");
  i.required = true;
  i.maxLength = max;
  i.value = obj[k] ?? "";
  i.oninput = () => {
    obj[k] = i.value;
  };
  field(group, title, i);
  return i;
}
function mark() {
  dirty = true;
  reviewed = 0;
  status.textContent = "Несохранённые правки.";
  actions();
}
function actions() {
  $("#preview").disabled = dirty || busy;
  $("#publish").disabled =
    dirty || busy || reviewed !== revision || revision === published;
  $("#version").textContent =
    revision === published ? "Витрина актуальна" : "Есть изменения в черновике";
}
function mayLeave() {
  return !busy && (!dirty || confirm("Отменить несохранённые правки?"));
}
window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
async function api(action = "", method = "GET", data) {
  const r = await fetch("/api/catalog" + (action ? "?action=" + action : ""), {
    method,
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Ошибка запроса.");
  return result;
}
async function refresh() {
  const result = await api("draft");
  doc = result.document;
  revision = result.revision;
  published = result.published;
  ticket = result.ticket;
}
function choices(title, options, chosen) {
  const g = el("fieldset");
  g.append(el("legend", title));
  for (const o of options) {
    const l = el("label"),
      c = el("input");
    c.type = "checkbox";
    c.checked = chosen.includes(o.id);
    l.className = "member";
    c.onchange = () => {
      if (c.checked) chosen.push(o.id);
      else chosen.splice(chosen.indexOf(o.id), 1);
    };
    l.append(c, o.name);
    g.append(l);
  }
  fields.append(g);
}
function fresh() {
  const base = { id: crypto.randomUUID(), name: "" };
  if (section === "directions")
    return { ...base, description: "", accent: "#a6c58d" };
  if (section === "collections")
    return { ...base, description: "", directions: [], models: [] };
  return {
    ...base,
    direction: doc.directions[0]?.id,
    price: 1,
    photos: [],
    photoAlt: "",
    benefit: "",
    features: [],
  };
}
function open(next, entry) {
  for (const url of pendingImages.values()) URL.revokeObjectURL(url);
  pendingImages.clear();
  section = next;
  item = entry ? structuredClone(entry) : fresh();
  id = item.id;
  dirty = !entry;
  status.textContent = "";
  render();
}
function imageUrl(pic) {
  return (
    pendingImages.get(pic) ||
    (pic.startsWith("media-")
      ? "/api/catalog?image=" + pic + "&preview=" + ticket
      : "/images/" + pic + "-400.webp")
  );
}
async function convert(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 16000000
  )
    throw Error("Выберите JPEG, PNG или WebP до 16 МБ.");
  const img = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.84).split(",")[1];
  } finally {
    img.close();
  }
}
function gallery() {
  const box = el("fieldset");
  box.append(el("legend", "Фотографии · первая используется на обложке"));
  for (const [i, pic] of item.photos.entries()) {
    const row = el("div");
    row.className = "gallery-row";
    const img = el("img");
    img.src = imageUrl(pic);
    img.alt = "Фото " + (i + 1);
    row.append(img);
    if (i)
      row.append(
        button("Сделать обложкой", () => {
          item.photos.splice(i, 1);
          item.photos.unshift(pic);
          mark();
          render();
        }),
      );
    row.append(
      button("Удалить фото", () => {
        item.photos.splice(i, 1);
        mark();
        render();
      }),
    );
    box.append(row);
  }
  const upload = el("input");
  upload.type = "file";
  upload.accept = "image/jpeg,image/png,image/webp";
  upload.multiple = true;
  upload.onchange = async () => {
    if (!upload.files.length) return;
    busy = true;
    form.inert = true;
    actions();
    try {
      if (item.photos.length + upload.files.length > 8)
        throw Error("Максимум 8 фотографий.");
      for (const f of upload.files) {
        const { id } = await api("upload", "POST", { image: await convert(f) });
        pendingImages.set(id, URL.createObjectURL(f));
        item.photos.push(id);
        mark();
      }
      status.textContent = "Фото загружены. Сохраните черновик.";
    } catch (e) {
      status.textContent = e.message;
    } finally {
      busy = false;
      form.inert = false;
      render();
    }
  };
  field(box, "Добавить фотографии", upload);
  fields.append(box);
}
function render() {
  fields.replaceChildren();
  $("#items").replaceChildren();
  $("#list-title").textContent = labels[section][0];
  $("#add").textContent = labels[section][1];
  form.querySelector("h1").textContent = item.name || labels[section][1];
  for (const r of doc[section]) {
    const b = button(r.name, () => {
      if (mayLeave()) open(section, r);
    });
    b.setAttribute("aria-current", String(id === r.id));
    $("#items").append(b);
  }
  for (const b of document.querySelectorAll("[data-section]"))
    b.setAttribute("aria-current", String(b.dataset.section === section));
  text(fields, item, "name", "Название", 80);
  if (section === "products") {
    const dir = el("select");
    dir.setAttribute("aria-label", "Направление");
    for (const d of doc.directions) {
      const o = el("option", d.name);
      o.value = d.id;
      dir.append(o);
    }
    dir.value = item.direction;
    dir.onchange = () => {
      item.direction = dir.value;
    };
    field(fields, "Направление", dir);
    const price = el("input");
    Object.assign(price, {
      type: "number",
      min: 1,
      max: 99999999,
      required: true,
      value: item.price,
    });
    price.oninput = () => {
      item.price = price.valueAsNumber;
    };
    field(fields, "Цена, ₽", price);
    text(fields, item, "benefit", "Краткое описание", 240, true);
    text(fields, item, "photoAlt", "Описание изображения", 400, true);
    gallery();
    item.features.forEach((f, i) => {
      const g = el("fieldset");
      g.append(el("legend", "Характеристика " + (i + 1)));
      text(g, f, "title", "Заголовок", 80);
      text(g, f, "description", "Пояснение", 600, true);
      g.append(
        button("Убрать характеристику", () => {
          item.features.splice(i, 1);
          mark();
          render();
        }),
      );
      fields.append(g);
    });
    fields.append(
      button("Добавить характеристику", () => {
        item.features.push({ title: "", description: "" });
        mark();
        render();
      }),
    );
  } else {
    text(fields, item, "description", "Описание", 240, true);
    if (section === "directions") {
      const color = el("input");
      color.type = "color";
      color.value = item.accent;
      color.oninput = () => {
        item.accent = color.value;
      };
      field(fields, "Цвет направления", color);
    } else {
      choices(
        "Все карточки выбранных направлений",
        doc.directions,
        item.directions,
      );
      choices("Дополнительные карточки", doc.products, item.models);
      if (doc.collections.some((c) => c.id === id))
        fields.append(
          button("Удалить коллекцию из черновика", async () => {
            if (!busy && confirm("Убрать коллекцию из черновика?"))
              await save(
                {
                  ...doc,
                  collections: doc.collections.filter((c) => c.id !== id),
                },
                true,
              );
          }),
        );
    }
  }
  actions();
}
async function save(next, removed = false) {
  busy = true;
  form.inert = true;
  actions();
  try {
    await api("", "PUT", { revision, document: next });
    await refresh();
    reviewed = 0;
    open(section, doc[section].find((r) => r.id === id) || doc[section][0]);
    if (removed && !doc[section].length) {
      open("products", doc.products[0]);
    }
    status.textContent =
      "Черновик сохранён. Изменения доступны в предпросмотре.";
  } catch (e) {
    status.textContent = e.message;
  } finally {
    busy = false;
    form.inert = false;
    actions();
  }
}
form.oninput = mark;
form.onchange = mark;
form.onsubmit = async (e) => {
  e.preventDefault();
  if (busy) return;
  const rows = doc[section].slice(),
    i = rows.findIndex((r) => r.id === id);
  if (i === -1) rows.push(item);
  else rows[i] = item;
  await save({ ...doc, [section]: rows });
};
form.onreset = (e) => {
  e.preventDefault();
  if (!busy)
    open(section, doc[section].find((r) => r.id === id) || doc[section][0]);
};
for (const b of document.querySelectorAll("[data-section]"))
  b.onclick = () => {
    if (mayLeave()) open(b.dataset.section, doc[b.dataset.section][0]);
  };
$("#add").onclick = () => {
  if (mayLeave()) {
    open(section);
    mark();
  }
};
$("#preview").onclick = async () => {
  if (dirty || busy) return;
  const win = window.open("about:blank", "_blank");
  if (!win) {
    status.textContent = "Разрешите открытие вкладки предпросмотра.";
    return;
  }
  win.opener = null;
  try {
    const r = await api("draft");
    if (r.revision !== revision)
      throw Error("Черновик изменился. Обновите редактор.");
    ticket = r.ticket;
    win.location.replace(
      "/?preview=" + encodeURIComponent(ticket) + "#collection",
    );
    reviewed = revision;
    actions();
  } catch (e) {
    win.close();
    status.textContent = e.message;
  }
};
$("#publish").onclick = async () => {
  if (
    dirty ||
    busy ||
    reviewed !== revision ||
    !confirm("Опубликовать весь просмотренный черновик на витрине?")
  )
    return;
  busy = true;
  actions();
  try {
    const r = await api("publish", "POST", { revision, ticket });
    published = r.published;
    status.textContent = "Изменения опубликованы.";
  } catch (e) {
    status.textContent = e.message;
  } finally {
    busy = false;
    actions();
  }
};
$("#logout").onclick = () => {
  if (mayLeave()) {
    dirty = false;
    key = "";
    location.reload();
  }
};
$("#login").onsubmit = async (e) => {
  e.preventDefault();
  if (busy) return;
  busy = true;
  key = e.target.elements.password.value;
  try {
    await refresh();
    $("#login").reset();
    $("#login").hidden = true;
    $("aside").hidden = false;
    form.hidden = false;
    open("products", doc.products[0]);
  } catch (e) {
    key = "";
    status.textContent = e.message;
  } finally {
    busy = false;
    if (doc) actions();
  }
};

$("#destination").textContent = "Публикация в базу этой витрины";
