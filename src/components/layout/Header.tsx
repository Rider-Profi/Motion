import { Shoe } from "../hero/Shoe";
import { useIntro } from "../../features/intro/state";
import { useCollection } from "../../stores/collection";
export function Brand() {
  const done = useIntro((s) => s.phase === "done");
  return (
    <a href="#top" className="brand" aria-label="MOTION, к началу">
      <span className="logo-slot">
        {done ? (
          <Shoe />
        ) : (
          <img src="/mark.svg" width="29" height="20" alt="" />
        )}
      </span>
      MOTION
    </a>
  );
}
export function Header() {
  const { phase, finish } = useIntro();
  const reset = useCollection((s) => s.selectLook);
  return (
    <header className="shell mast" data-intro={phase}>
      <Brand />
      {phase === "done" ? (
        <>
          <nav aria-label="Основная навигация">
            <a href="#directions">Направления</a>
            <a href="#collection" onClick={() => reset("")}>
              Коллекция
            </a>
          </nav>
          <a
            className="catalog-link"
            href="#collection"
            onClick={() => reset("")}
          >
            Каталог <span aria-hidden="true">↗</span>
          </a>
        </>
      ) : (
        <button className="catalog-link" onClick={finish}>
          Пропустить <span aria-hidden="true">↗</span>
        </button>
      )}
    </header>
  );
}
