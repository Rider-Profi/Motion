import { Transformation } from "./Transformation";
import { useIntro } from "../../features/intro/state";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import type { CSSProperties } from "react";
import { chapters, type Chapter } from "../../data/collection";
import { useCollection } from "../../stores/collection";
function DirectionCard({ chapter: c }: { chapter: Chapter }) {
  const select = useCollection((s) => s.select);
  return (
    <a
      className={"direction " + c.id}
      style={{ "--accent": c.accent } as CSSProperties}
      href={"#story-" + c.id}
      onClick={() => {
        useIntro.getState().finish();
        select(c.id);
      }}
      aria-label={"Открыть историю " + c.title}
    >
      <ResponsiveImage
        sizes="(max-width: 700px) 85vw, (max-width: 1250px) 58vw, 750px"
        alt=""
        fetchPriority={c.id === "running" ? "high" : "auto"}
        asset={c.id}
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
      <Transformation>
        <div className="lanes">
          {chapters.map((chapter) => (
            <DirectionCard key={chapter.id} chapter={chapter} />
          ))}
        </div>
      </Transformation>
      <div className="under meta">
        <a href="#collection">↓ &nbsp; К КОЛЛЕКЦИИ</a>
        <span>RUNNING &nbsp;/&nbsp; OUTDOOR &nbsp;/&nbsp; FOOTBALL</span>
      </div>
    </section>
  );
}
