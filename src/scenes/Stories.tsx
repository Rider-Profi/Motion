import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapters, price, type Chapter } from "../data/collection";
import { ResponsiveImage } from "../components/ui/ResponsiveImage";
import { ProductDetails } from "../components/products/Collection";
gsap.registerPlugin(ScrollTrigger);
const Stage = lazy(() => import("./Stage"));
class Guard extends Component<
  { children: ReactNode; failed: () => void },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.failed();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
const copy = {
  running: [
    "На старте",
    "В ритме группы",
    "Перекат стопы",
    "Амортизация • сетчатый верх",
    "Pace Flow",
  ],
  outdoor: [
    "Линия хребта",
    "Набор высоты",
    "Опора на камне",
    "Протектор • фиксация стопы",
    "Ridge High",
  ],
  football: [
    "Расстановка",
    "Выход к мячу",
    "Перед ударом",
    "Контроль мяча",
    "Strike FG",
  ],
};
function Story({ c }: { c: Chapter }) {
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0),
    [active, setActive] = useState(false),
    [loaded, setLoaded] = useState(false),
    [error, setError] = useState(false),
    [details, setDetails] = useState(false);
  const reduced = useRef(
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true,
  );
  const ready = useCallback(() => setLoaded(true), []),
    failed = useCallback(() => setError(true), []);
  useLayoutEffect(() => {
    const el = ref.current!;
    const update = () => {
      const r = el.getBoundingClientRect(),
        top = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const distance =
        r.height - (el.firstElementChild as HTMLElement).offsetHeight;
      setP(Math.max(0, Math.min(1, (top - r.top) / Math.max(1, distance))));
      setActive(r.top <= innerHeight * 0.5 && r.bottom > innerHeight * 0.5);
    };
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: update,
      onToggle: update,
      onRefresh: update,
    });
    update();
    return () => {
      trigger.kill();
    };
  }, []);
  useEffect(() => {
    if (!active) setLoaded(false);
    if (!active || loaded || error || reduced.current) return;
    const timer = setTimeout(failed, 15000);
    return () => clearTimeout(timer);
  }, [active, loaded, error, failed]);
  const stage =
    p < (c.id === "outdoor" ? 0.25 : 0.2)
      ? 0
      : p < (c.id === "outdoor" ? 0.45 : 0.4)
        ? 1
        : p < 0.6
          ? 2
          : p < (c.id === "football" ? 0.94 : 0.85)
            ? 3
            : 4;
  return (
    <section
      ref={ref}
      id={"story-" + c.id}
      className="story-track"
      aria-label={"История " + c.title}
      style={{ "--tone": c.accent } as CSSProperties}
    >
      <div className="story-screen">
        <div className="story-view">
          <ResponsiveImage
            loading="lazy"
            asset={stage === 4 ? c.product.photo : c.id}
            sizes="100vw"
            alt={c.ru}
          />
          {active && !reduced.current && !error && (
            <div className={"scene-canvas " + (loaded ? "visible" : "")}>
              <Guard failed={failed}>
                <Suspense fallback={null}>
                  <Stage id={c.id} progress={p} ready={ready} failed={failed} />
                </Suspense>
              </Guard>
            </div>
          )}
          <div className="scene-legend">
            <span className="meta">
              {c.index} / 03 · {c.terrain}
            </span>
            <h2>{c.title}</h2>
          </div>
        </div>
        <div className="story-info">
          <div>
            <span className="meta">
              {loaded && !error ? "3D" : "STORY"} / {Math.round(p * 100)}%
            </span>
            <h3>{copy[c.id][stage]}</h3>
          </div>
          {stage === 4 ? (
            <button className="story-open" onClick={() => setDetails(true)}>
              {price(c.product.price)} · Подробнее ↗
            </button>
          ) : (
            <a className="story-open" href="#collection">
              К коллекции ↗
            </a>
          )}
          <div
            className="scene-progress"
            style={{ transform: "scaleX(" + p + ")" }}
          />
        </div>
      </div>
      {details && <ProductDetails c={c} close={() => setDetails(false)} />}
    </section>
  );
}
export function Stories() {
  return (
    <>
      {chapters.map((c) => (
        <Story key={c.id} c={c} />
      ))}
    </>
  );
}
