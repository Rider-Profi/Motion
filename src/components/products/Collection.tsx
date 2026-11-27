import { ResponsiveImage } from "../ui/ResponsiveImage";
import { ProductFocus } from "./ProductFocus";
import { linkedChapter, productHash } from "./productLink";
import { useEffect, useRef, useState } from "react";
import {
  chapters,
  directions,
  looks,
  price,
  type Chapter,
} from "../../data/collection";
import { useCollection } from "../../stores/collection";
function ProductCard({
  c,
  open,
}: {
  c: Chapter;
  open: (button: HTMLButtonElement) => void;
}) {
  return (
    <article className="product">
      <button
        type="button"
        onClick={(e) => open(e.currentTarget)}
        className="product-image"
        aria-label={"Подробнее о " + c.product.name}
      >
        <ResponsiveImage
          sizes="(max-width: 700px) 92vw, (max-width: 1800px) 30vw, 560px"
          loading="lazy"
          asset={c.product.photo}
          alt={c.product.photoAlt}
        />
      </button>
      <div className="meta category">{c.title}</div>
      <div className="product-line">
        <h3>{c.product.name}</h3>
        <strong>{price(c.product.price)}</strong>
      </div>
      <p>{c.product.benefit}</p>
      <button className="more" onClick={(e) => open(e.currentTarget)}>
        Подробнее ↗
      </button>
    </article>
  );
}
function ProductDetails({
  c,
  close,
  browse,
}: {
  c: Chapter;
  close: () => void;
  browse: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="focus-dialog"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="details-title"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <ProductFocus chapter={c} close={close} browse={browse} />
    </dialog>
  );
}
export function Collection() {
  const { filter, select, lookId, selectLook } = useCollection();
  const look = looks.find((item) => item.id === lookId);
  const [current, setCurrent] = useState(linkedChapter);
  const opener = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const sync = () => setCurrent(linkedChapter());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  function browse() {
    if (!current) return;

    selectLook("");
    select(current.id);
    history.replaceState(null, "", "#collection");
    opener.current = null;
    setCurrent(null);
    requestAnimationFrame(() => {
      document.getElementById("collection")?.scrollIntoView();
      document
        .querySelector<HTMLButtonElement>(".filters button[aria-pressed=true]")
        ?.focus({ preventScroll: true });
    });
  }
  function dismiss() {
    if (!opener.current || !history.state?.motionProduct) {
      browse();
      return;
    }
    history.back();
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }
  return (
    <section className="collection" id="collection">
      <div className="shell">
        <div className="eyeline meta">
          <span>
            <i /> FOOTWEAR SELECTION
          </span>
          <span>{chapters.length} мод.</span>
        </div>
        <h2>Коллекция</h2>
        <p className="portfolio-note">
          Проект для портфолио. Модели, цены и размерная сетка демонстрационные.
        </p>
        <div className="look-filter">
          <label>
            Коллекция{" "}
            <select
              value={lookId}
              onChange={(e) => {
                selectLook(e.target.value);
              }}
            >
              <option value="">Все коллекции</option>
              {looks.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          {look && <p>{look.description}</p>}
        </div>
        <div className="filters" aria-label="Фильтр по направлению">
          {(
            [
              { id: "all", title: "Все модели" },
              ...directions
                .map((d) => ({ id: d.id, title: d.name }))
                .filter(
                  (d) =>
                    !look ||
                    look.directions?.includes(d.id) ||
                    chapters.some(
                      (c) =>
                        c.id === d.id && look.models.includes(c.product.slug),
                    ),
                ),
            ] as const
          ).map((c) => (
            <button
              aria-pressed={filter === c.id}
              key={c.id}
              onClick={() => {
                select(c.id);
              }}
            >
              {c.title}
            </button>
          ))}
        </div>
        <div className="products">
          {chapters
            .filter(
              (c) =>
                (filter === "all" || c.id === filter) &&
                (!look ||
                  look.directions?.includes(c.id) ||
                  look.models.includes(c.product.slug)),
            )
            .map((c) => (
              <ProductCard
                key={c.product.slug}
                c={c}
                open={(button) => {
                  opener.current = button;
                  history.pushState(
                    { motionProduct: true },
                    "",
                    productHash(c.product),
                  );
                  setCurrent(c);
                }}
              />
            ))}
        </div>
      </div>
      {current && (
        <ProductDetails
          key={current.product.slug}
          c={current}
          close={dismiss}
          browse={browse}
        />
      )}
    </section>
  );
}
