import demoLooks from "./looks.json";
import editorial from "./editorial.json";
export type Discipline = string;
export interface Product {
  slug: string;
  name: string;
  price: number;
  photo: string;
  benefit: string;
  photoAlt: string;
  photoWidth: number;
  photos?: string[];
  features: { title: string; description: string }[];
}
export interface Chapter {
  id: Discipline;
  index: string;
  title: string;
  terrain: string;
  ru: string;
  accent: string;
  product: Product;
}
export let chapters: Chapter[] = [
  {
    id: "running",
    index: "01",
    title: "Running",
    terrain: "TRACK / ASPHALT",
    ru: "Бег по городу",
    accent: "#FF642E",
    product: {
      slug: "pace-flow",
      photo: "runner",
      photoWidth: 1800,
      ...editorial["pace-flow"],
    },
  },
  {
    id: "outdoor",
    index: "02",
    title: "Outdoor",
    terrain: "ROCK / TRAIL",
    ru: "Горные маршруты",
    accent: "#B9D5A0",
    product: {
      slug: "ridge-high",
      photo: "ridge-high",
      photoWidth: 1536,
      ...editorial["ridge-high"],
    },
  },
  {
    id: "football",
    index: "03",
    title: "Football",
    terrain: "GRASS / PITCH",
    ru: "Игра на газоне",
    accent: "#B8FF35",
    product: {
      slug: "strike-fg",
      photo: "strike-fg",
      photoWidth: 1536,
      ...editorial["strike-fg"],
    },
  },
];
export const price = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value) + " ₽";

export interface Look {
  id: string;
  name: string;
  description: string;
  models: string[];
  directions?: string[];
}
export let looks: Look[] = demoLooks;

export interface Direction {
  id: string;
  name: string;
  description: string;
  accent: string;
}
export let directions: Direction[] = chapters.map((c) => ({
  id: c.id,
  name: c.title,
  description: c.ru,
  accent: c.accent,
}));
export const preview =
  new URLSearchParams(location.search).get("preview") || "";
export function mediaUrl(id: string) {
  const q = new URLSearchParams({ image: id });
  if (preview) q.set("preview", preview);
  return "/api/catalog?" + q;
}
interface RecordProduct extends Omit<Product, "slug" | "photo" | "photoWidth"> {
  id: string;
  direction: string;
  photos: string[];
}
export async function loadCatalog() {
  const api =
    import.meta.env.VITE_CATALOG_API ||
    document.querySelector<HTMLMetaElement>('meta[name="motion-api"]')?.content;
  if (!api) return;
  const url = new URL(api, location.href);
  if (preview) url.searchParams.set("preview", preview);
  const r = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok) throw Error("Не удалось открыть каталог");
  const doc: {
    products: RecordProduct[];
    directions: Direction[];
    collections: Look[];
  } = await r.json();
  directions = doc.directions;
  looks = doc.collections;
  chapters = doc.products.map((p) => {
    const d = directions.find((d) => d.id === p.direction)!;
    return {
      id: d.id,
      index: String(directions.indexOf(d) + 1).padStart(2, "0"),
      title: d.name,
      ru: d.description,
      accent: d.accent,
      terrain: "",
      product: {
        ...p,
        slug: p.id,
        photo: p.photos[0],
        photoWidth: p.photos[0] === "runner" ? 1800 : 1536,
      },
    };
  });
}
