import demoLooks from "./looks.json";
import editorial from "./editorial.json";
export type Discipline = "running" | "outdoor" | "football";
export interface Product {
  slug: string;
  name: string;
  price: number;
  photo: string;
  benefit: string;
  photoAlt: string;
  photoWidth: number;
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
export const chapters: Chapter[] = [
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
}
export let looks: Look[] = demoLooks;
export async function loadCatalog() {
  const api =
    import.meta.env.VITE_CATALOG_API ||
    document.querySelector<HTMLMetaElement>('meta[name="motion-api"]')?.content;
  if (!api) return;
  const response = await fetch(api, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Каталог временно недоступен");
  const records = await response.json();
  for (const chapter of chapters) {
    const record = records[chapter.product.slug];
    if (!record?.product) throw Error("Неполный каталог");
    Object.assign(chapter.product, record.product);
  }
  looks = records.collections.product;
}
