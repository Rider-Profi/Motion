export type Discipline = "running" | "outdoor" | "football";
export interface Product {
  name: string;
  price: number;
  photo: string;
  benefit: string;
  details: string[];
  features?: { title: string; description: string }[];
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
      features: [
        {
          title: "Амортизирующая пена",
          description:
            "При приземлении слой пены сжимается и смягчает контакт стопы с асфальтом.",
        },
        {
          title: "Гибкая подошва",
          description:
            "Передняя часть сгибается у основания пальцев, помогая перейти от переката к отталкиванию.",
        },
        {
          title: "Воздухопроницаемый верх",
          description:
            "Открытые ячейки сетки пропускают воздух над стопой во время бега.",
        },
      ],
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
