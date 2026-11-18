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
      name: "Pace Flow",
      slug: "pace-flow",
      price: 14900,
      photo: "runner",
      photoAlt: "Красный беговой кроссовок с сетчатым верхом, вид сбоку",
      photoWidth: 1800,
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
      slug: "ridge-high",
      price: 18900,
      photo: "ridge-high",
      photoAlt:
        "Высокий ботинок с металлическими крючками и защитным носком. Рядом видна подошва второго ботинка с крупными выступами.",
      photoWidth: 1536,
      features: [
        {
          title: "Глубокий протектор",
          description:
            "Крупные выступы цепляются за неровности тропы. Между ними остаётся место для рыхлого грунта.",
        },
        {
          title: "Высокая шнуровка",
          description:
            "Верхние крючки позволяют плотнее затянуть ботинок у щиколотки, чтобы пятка меньше смещалась на подъёме.",
        },
        {
          title: "Усиленный носок",
          description:
            "Резиновая накладка закрывает переднюю часть ботинка и принимает на себя контакт с камнями.",
        },
      ],
      benefit: "Устойчивая опора на каменистой тропе.",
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
      slug: "strike-fg",
      price: 16900,
      photo: "strike-fg",
      photoAlt:
        "Чёрная бутса с рельефным носком. На подошве второй бутсы видны лаймовые шипы под пяткой и передней частью стопы.",
      photoWidth: 1536,
      features: [
        {
          title: "Шипы для натурального газона",
          description:
            "Шипы под пяткой дают опору при торможении, а передняя группа помогает оттолкнуться при смене направления.",
        },
        {
          title: "Рельефный верх",
          description:
            "Тонкие рёбра на носке и по бокам образуют фактурную поверхность в зоне контакта с мячом.",
        },
        {
          title: "Гибкая передняя часть",
          description:
            "Подошва сгибается под пальцами, когда игрок переносит вес вперёд и отрывает пятку от газона.",
        },
      ],
      benefit: "Сцепление для резкой смены направления.",
    },
  },
];
export const price = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value) + " ₽";
