import { chapters, type Product } from "../../data/collection";

export const productHash = (product: Product) => "#model/" + product.slug;
export const linkedChapter = () =>
  chapters.find(
    (chapter) => productHash(chapter.product) === window.location.hash,
  ) ?? null;
