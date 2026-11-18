export type Discipline = "running" | "outdoor" | "football";
export interface Product {
  name: string;
  price: number;
  photo: string;
  benefit: string;
  details: string[];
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
      name: "Pace Flow",
      price: 14900,
      photo: "runner",
      benefit: "Мягкий перекат на длинной дистанции.",
      details: [
        "Дышащий сетчатый верх",
        "Гибкая передняя часть",
        "Амортизирующая пена",
      ],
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
      name: "Ridge High",
      price: 18900,
      photo: "boot",
      benefit: "Устойчивая опора на каменистой тропе.",
      details: ["Глубокий протектор", "Высокая шнуровка", "Усиленный носок"],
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
      name: "Strike FG",
      price: 16900,
      photo: "cleat",
      benefit: "Сцепление для резкой смены направления.",
      details: [
        "Шипы для натурального газона",
        "Текстурированный верх",
        "Гибкая подошва",
      ],
    },
  },
];
export const price = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value) + " ₽";
