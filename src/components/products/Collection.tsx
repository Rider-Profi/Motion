import { ResponsiveImage } from "../ui/ResponsiveImage";
import { ProductFocus } from "./ProductFocus";
import { useEffect, useRef, useState } from "react";
import { chapters, price, type Chapter } from "../../data/collection";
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
          alt={"Демонстрация обуви для направления " + c.title}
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
function ProductDetails({ c, close }: { c: Chapter; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={c.product.features ? "focus-dialog" : undefined}
      ref={ref}
      onCancel={close}
      aria-labelledby="details-title"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      {c.product.features ? (
        <ProductFocus chapter={c} close={close} />
      ) : (
        <div className="detail">
          <ResponsiveImage
            sizes="(max-width: 700px) 92vw, 380px"
            asset={c.product.photo}
            alt={c.ru}
          />
          <section>
            <button
              className="close"
              autoFocus
              onClick={close}
              aria-label="Закрыть"
            >
              ×
            </button>
            <div className="meta">{c.title} / DEMO</div>
            <h2 id="details-title">{c.product.name}</h2>
            <strong>{price(c.product.price)}</strong>
            <p>{c.product.benefit}</p>
            <ul>
              {c.product.details.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <small>
              Демонстрационная модель. Фото иллюстрирует направление.
            </small>
          </section>
        </div>
      )}
    </dialog>
  );
}
export function Collection() {
  const { filter, select } = useCollection();
  const [current, setCurrent] = useState<Chapter | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  function dismiss() {
    setCurrent(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }
  return (
    <section className="collection" id="collection">
      <div className="shell">
        <div className="eyeline meta">
          <span>
            <i /> FOOTWEAR SELECTION
          </span>
          <span>01 — 03</span>
        </div>
        <h2>Коллекция</h2>
        <div className="filters" aria-label="Фильтр по направлению">
          {([{ id: "all", title: "Все модели" }, ...chapters] as const).map(
            (c) => (
              <button
                aria-pressed={filter === c.id}
                key={c.id}
                onClick={() => select(c.id)}
              >
                {c.title}
              </button>
            ),
          )}
        </div>
        <div className="products">
          {chapters
            .filter((c) => filter === "all" || c.id === filter)
            .map((c) => (
              <ProductCard
                key={c.id}
                c={c}
                open={(button) => {
                  opener.current = button;
                  setCurrent(c);
                }}
              />
            ))}
        </div>
      </div>
      {current && <ProductDetails c={current} close={dismiss} />}
    </section>
  );
}
