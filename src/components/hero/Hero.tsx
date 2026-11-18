import type { CSSProperties } from "react";
import { chapters, type Chapter } from "../../data/collection";
import { useCollection } from "../../stores/collection";
function DirectionCard({ chapter: c }: { chapter: Chapter }) {
  const select = useCollection((s) => s.select);
  return (
    <a
      className={"direction " + c.id}
      style={{ "--accent": c.accent } as CSSProperties}
      href="#collection"
      onClick={() => select(c.id)}
      aria-label={"Открыть коллекцию " + c.title}
    >
      <img
        alt=""
        fetchPriority={c.id === "running" ? "high" : "auto"}
        src={"/images/" + c.id + ".jpg"}
      />
      <span className="veil" />
      <div className="lane-copy">
        <span className="meta number">{c.index} / 03</span>
        <div>
          <h2>{c.title}</h2>
          <p>{c.ru}</p>
        </div>
      </div>
      <div className="lane-end">
        <span className="meta">{c.terrain}</span>
        <span className="circle" aria-hidden="true">
          ↗
        </span>
      </div>
    </a>
  );
}
export function Hero() {
  return (
    <section className="shell hero" id="directions">
      <div className="eyeline meta">
        <span>
          <i /> PERFORMANCE FOOTWEAR
        </span>
        <span>COLLECTION &nbsp;/&nbsp; 01</span>
      </div>
      <div className="hero-title">
        <h1>MOTION</h1>
        <div className="hero-caption">
          <span className="orange-stripes" aria-hidden="true">
            ///
          </span>
          <p>
            Три дисциплины.
            <br />
            Одна коллекция.
          </p>
        </div>
      </div>
      <div className="lanes">
        {chapters.map((chapter) => (
          <DirectionCard key={chapter.id} chapter={chapter} />
        ))}
      </div>
      <div className="under meta">
        <a href="#collection">↓ &nbsp; К КОЛЛЕКЦИИ</a>
        <span>RUNNING &nbsp;/&nbsp; OUTDOOR &nbsp;/&nbsp; FOOTBALL</span>
      </div>
    </section>
  );
}
