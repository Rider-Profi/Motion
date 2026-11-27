const $ = (s) => document.querySelector(s),
  login = $("#login"),
  model = $("#model"),
  looks = $("#looks"),
  status = $("#status");
let records = {},
  active = "",
  key = "",
  dirty = false,
  busy = false;
const value = (form, name) => form.elements.namedItem(name).value;
const changeOK = () =>
  !busy && (!dirty || confirm("Оставить правки без сохранения?"));
window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
async function api(method, body) {
  const r = await fetch("/api/catalog", {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + key,
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Запрос не выполнен.");
  return data;
}
function elem(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function input(group, name, title, text, max, multi = false) {
  const label = elem("label", title),
    i = elem(multi ? "textarea" : "input");
  i.name = name;
  i.value = text;
  i.required = true;
  i.maxLength = max;
  label.append(i);
  group.append(label);
  return i;
}
function addGroup(c) {
  const g = elem("fieldset");
  g.dataset.id = c.id;
  g.append(elem("legend", "Подборка"));
  input(g, "groupName", "Название коллекции", c.name, 80);
  input(g, "description", "Описание", c.description, 240, true);
  const members = elem("fieldset");
  members.append(elem("legend", "Модели в коллекции"));
  for (const [slug, r] of Object.entries(records)) {
    if (slug === "collections") continue;
    const label = elem("label"),
      box = elem("input");
    box.type = "checkbox";
    box.value = slug;
    box.checked = c.models.includes(slug);
    label.className = "member";
    label.append(box, r.product.name);
    members.append(label);
  }
  g.append(members);
  const remove = elem("button", "Убрать коллекцию");
  remove.type = "button";
  remove.onclick = () => {
    g.remove();
    markDirty();
  };
  g.append(remove);
  $("#groups").append(g);
}
function show(id) {
  active = id;
  dirty = false;
  status.textContent = "";
  model.hidden = id === "collections";
  looks.hidden = !model.hidden;
  if (id === "collections") {
    $("#groups").replaceChildren();
    records[id].product.forEach(addGroup);
  } else {
    const p = records[id].product;
    model.querySelector("h1").textContent = p.name;
    for (const k of ["name", "price", "benefit", "photoAlt"])
      model.elements.namedItem(k).value = p[k];
    const list = $("#features");
    list.replaceChildren();
    p.features.forEach((f, i) => {
      const group = elem("fieldset");
      group.append(elem("legend", "Характеристика " + (i + 1)));
      input(group, "title" + i, "Заголовок", f.title, 80);
      input(group, "description" + i, "Пояснение", f.description, 600, true);
      list.append(group);
    });
  }
  const nav = $("nav");
  nav.replaceChildren();
  for (const [slug, r] of Object.entries(records)) {
    if (slug === "collections") continue;
    const b = elem("button", r.product.name);
    b.setAttribute("aria-current", String(id === slug));
    b.onclick = () => {
      if (id !== slug && changeOK()) show(slug);
    };
    nav.append(b);
  }
  $("#collections").setAttribute("aria-current", String(id === "collections"));
}
function markDirty() {
  dirty = true;
  status.textContent = "Есть несохранённые правки.";
}
$("#collections").onclick = () => {
  if (active !== "collections" && changeOK()) show("collections");
};
$("#add").onclick = () => {
  addGroup({ id: crypto.randomUUID(), name: "", description: "", models: [] });
  markDirty();
};
$("#logout").onclick = () => {
  if (changeOK()) {
    dirty = false;
    key = "";
    location.reload();
  }
};
login.onsubmit = async (e) => {
  e.preventDefault();
  if (busy) return;
  busy = true;
  key = value(login, "password");
  try {
    await api("POST");
    records = await api("GET");
    login.reset();
    login.hidden = true;
    $("aside").hidden = false;
    show(Object.keys(records).find((s) => s !== "collections"));
  } catch (e) {
    key = "";
    status.textContent = e.message;
  } finally {
    busy = false;
  }
};
for (const form of [model, looks]) {
  form.oninput = markDirty;
  form.onreset = (e) => {
    e.preventDefault();
    if (!busy) show(active);
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    form.inert = true;
    try {
      let product;
      if (form === looks) {
        product = Array.from($("#groups").children, (g) => ({
          id: g.dataset.id,
          name: g.querySelector("[name=groupName]").value,
          description: g.querySelector("[name=description]").value,
          models: Array.from(
            g.querySelectorAll("input:checked"),
            (x) => x.value,
          ),
        }));
        if (product.some((g) => !g.models.length))
          throw Error("Выберите хотя бы одну модель в каждой коллекции.");
      } else {
        product = {
          name: value(form, "name"),
          price: form.elements.namedItem("price").valueAsNumber,
          benefit: value(form, "benefit"),
          photoAlt: value(form, "photoAlt"),
          features: records[active].product.features.map((_, i) => ({
            title: value(form, "title" + i),
            description: value(form, "description" + i),
          })),
        };
      }
      records[active] = await api("PUT", {
        id: active,
        revision: records[active].revision,
        product,
      });
      show(active);
      status.textContent =
        "Сохранено. Обновите витрину, чтобы увидеть изменения.";
    } catch (e) {
      status.textContent = e.message;
    } finally {
      form.inert = false;
      busy = false;
    }
  };
}
