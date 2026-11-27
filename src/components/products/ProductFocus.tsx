import { useRef, useState, type CSSProperties } from "react";
import {
  mediaUrl,
  price,
  type Product,
  type Chapter,
} from "../../data/collection";
import "../../styles/product-focus.css";
import { SizePicker } from "./SizePicker";
import { productHash } from "./productLink";

function PhotoZoom({ product, asset }: { product: Product; asset: string }) {
  const { name, photoAlt } = product;
  const uploaded = asset.startsWith("media-"),
    photoWidth = asset === "runner" ? 1800 : 1536;
  const [zoom, setZoom] = useState(false);
  const [point, setPoint] = useState({ x: 50, y: 50 });
  const frame = useRef<HTMLButtonElement>(null);
  function focusAt(clientX: number, clientY: number) {
    const box = frame.current!.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0, Math.min(100, n));
    setPoint({
      x: clamp(((clientX - box.left) / box.width) * 100),
      y: clamp(((clientY - box.top) / box.height) * 100),
    });
  }
  return (
    <button
      ref={frame}
      type="button"
      className="focus-photo"
      aria-label={"Увеличение фотографии " + name}
      aria-pressed={zoom}
      style={{ "--origin": point.x + "% " + point.y + "%" } as CSSProperties}
      onClick={(e) => {
        if (!zoom) {
          if (e.detail) focusAt(e.clientX, e.clientY);
          else setPoint({ x: 50, y: 50 });
        }
        setZoom(!zoom);
      }}
      onPointerMove={(e) => {
        if (zoom && e.pointerType === "mouse") focusAt(e.clientX, e.clientY);
      }}
      onKeyDown={(e) => {
        if (!zoom) return;
        const delta: Record<string, [number, number]> = {
          ArrowLeft: [-12, 0],
          ArrowRight: [12, 0],
          ArrowUp: [0, -12],
          ArrowDown: [0, 12],
        };
        const step = delta[e.key];
        if (step) {
          e.preventDefault();
          setPoint((p) => ({
            x: Math.max(0, Math.min(100, p.x + step[0])),
            y: Math.max(0, Math.min(100, p.y + step[1])),
          }));
        }
      }}
    >
      <img
        src={
          uploaded
            ? mediaUrl(asset)
            : "/images/" +
              asset +
              (zoom ? "-" + photoWidth + ".webp" : "-800.webp")
        }
        srcSet={
          uploaded || zoom
            ? undefined
            : [400, 800, photoWidth]
                .map((w) => "/images/" + asset + "-" + w + ".webp " + w + "w")
                .join(", ")
        }
        sizes="(max-width: 720px) 94vw, 610px"
        alt={photoAlt}
      />
      <span className="zoom-control" aria-hidden="true">
        {zoom ? "− Уменьшить" : "+ Увеличить"}
      </span>
    </button>
  );
}
export function ProductFocus({
  chapter,
  close,
  browse,
}: {
  chapter: Chapter;
  close: () => void;
  browse: () => void;
}) {
  const p = chapter.product;
  const photos = p.photos ?? [p.photo];
  const [photo, setPhoto] = useState(0);
  const [share, setShare] = useState<"idle" | "copied" | "manual">("idle");
  const url = new URL(
    productHash(p),
    window.location.origin + window.location.pathname,
  ).href;
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setShare("copied");
    } catch {
      setShare("manual");
    }
  }
  return (
    <div
      className="product-focus"
      style={{ "--accent": chapter.accent } as CSSProperties}
    >
      <header className="focus-bar">
        <span className="meta">
          {chapter.title} / {chapter.ru}
        </span>
        <button autoFocus onClick={close} aria-label="Закрыть">
          ×
        </button>
      </header>
      <div className="focus-layout">
        <div className="focus-visual">
          <PhotoZoom key={photos[photo]} product={p} asset={photos[photo]} />
          {photos.length > 1 && (
            <div className="photo-pages">
              {photos.map((id, i) => (
                <button
                  key={id}
                  aria-pressed={photo === i}
                  onClick={() => setPhoto(i)}
                >
                  Фото {i + 1}
                </button>
              ))}
            </div>
          )}
          <small>
            {photos[photo].startsWith("media-")
              ? "Фотография модели."
              : photos[photo] === "runner"
                ? "Демонстрационная модель. Фото иллюстрирует направление."
                : "Демонстрационная модель. Изображение создано с помощью ИИ."}
          </small>
        </div>
        <section className="focus-spec">
          <h2 id="details-title">{p.name}</h2>
          <strong>{price(p.price)}</strong>
          <SizePicker />
          <p>{p.benefit}</p>
          <dl>
            {p.features.map((feature) => (
              <div key={feature.title}>
                <dt>{feature.title}</dt>
                <dd>{feature.description}</dd>
              </div>
            ))}
          </dl>
          <div className="product-links">
            <button type="button" onClick={copyLink}>
              Скопировать ссылку
            </button>
            <button type="button" onClick={browse}>
              К подборке {chapter.title} ↗
            </button>
          </div>
          <span role="status">
            {share === "copied" ? "Ссылка скопирована" : ""}
          </span>
          {share === "manual" && (
            <label className="manual-link">
              Ссылка для копирования
              <input
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          )}
        </section>
      </div>
    </div>
  );
}
