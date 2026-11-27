import { Transformation } from "./Transformation";
import { useIntro } from "../../features/intro/state";
import { ResponsiveImage } from "../ui/ResponsiveImage";
import type { CSSProperties } from "react";
import { chapters, directions, type Direction } from "../../data/collection";
import { useCollection } from "../../stores/collection";
function DirectionCard({ c, index }: { c: Direction; index: number }) {
  const { select, selectLook } = useCollection();
  const banner = ["running", "outdoor", "football"].includes(c.id)
    ? c.id
    : chapters.find((p) => p.id === c.id)?.product.photo || "outdoor";
  return (
    <a
      className={"direction " + c.id}
      style={{ "--accent": c.accent } as CSSProperties}
      href="#collection"
      onClick={() => {
        useIntro.getState().finish();
        selectLook("");
        select(c.id);
      }}
      aria-label={"Открыть коллекцию " + c.name}
    >
      <ResponsiveImage
        sizes="(max-width: 700px) 85vw, (max-width: 1250px) 58vw, 750px"
        alt=""
        fetchPriority={c.id === "running" ? "high" : "auto"}
        asset={banner}
      />
      <span className="veil" />
      <div className="lane-copy">
        <span className="meta number">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(directions.length).padStart(2, "0")}
        </span>
        <div>
          <h2>{c.name}</h2>
          <p>{c.description}</p>
        </div>
      </div>
      <div className="lane-end">
        <span className="meta">
          {
            (
              {
                running: "TRACK / ASPHALT",
                outdoor: "ROCK / TRAIL",
                football: "GRASS / PITCH",
              } as Record<string, string>
            )[c.id]
          }
        </span>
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
            Спортивная обувь.
            <br />
            Выберите направление.
          </p>
        </div>
      </div>
      <Transformation>
        <div className="lanes">
          {directions.map((c, index) => (
            <DirectionCard key={c.id} c={c} index={index} />
          ))}
        </div>
      </Transformation>
      <div className="under meta">
        <a href="#collection">↓ &nbsp; К КОЛЛЕКЦИИ</a>
        <span>{directions.map((d) => d.name).join(" / ")}</span>
      </div>
    </section>
  );
}
