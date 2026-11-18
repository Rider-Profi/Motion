import { useCollection } from "../../stores/collection";
export function Brand() {
  return (
    <a href="#top" className="brand" aria-label="MOTION, к началу">
      <img src="/mark.svg" width="29" height="20" alt="" />
      MOTION
    </a>
  );
}
export function Header() {
  const reset = useCollection((s) => s.select);
  return (
    <header className="shell mast">
      <Brand />
      <nav aria-label="Основная навигация">
        <a href="#directions">Направления</a>
        <a href="#collection" onClick={() => reset("all")}>
          Коллекция
        </a>
      </nav>
      <a
        className="catalog-link"
        href="#collection"
        onClick={() => reset("all")}
      >
        Каталог <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
