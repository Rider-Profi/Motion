import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { useIntro } from "../../features/intro/state";
import { useIntent } from "../../features/intro/useIntent";
import { Shoe, rectangle, silhouette } from "./Shoe";
export function Transformation({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const { phase, finish } = useIntro();
  useIntent();
  useLayoutEffect(() => {
    if (phase !== "playing" || !host.current || !frame.current) return;
    const box = host.current,
      layer = frame.current;
    const r = box.getBoundingClientRect(),
      dock = document
        .querySelector(".mast .logo-slot")!
        .getBoundingClientRect();
    const w = Math.min(innerWidth * 0.75, 500),
      h = w / 2;
    const x = (innerWidth - w) / 2,
      y = Math.max(70, (innerHeight - h) / 2);
    const ctx = gsap.context(() => {
      gsap.set(box, { height: r.height });
      gsap.set(layer, {
        position: "fixed",
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        zIndex: 15,
        pointerEvents: "none",
      });
      const path = layer.querySelector("[data-mask]")!;
      const lanes = layer.querySelector<HTMLElement>(".lanes")!;
      const mix = gsap.utils.interpolate(rectangle, silhouette),
        morph = { t: 0 };
      // The photograph mask and the illustrated upper share the same interpolated outline.
      function draw() {
        const d = mix(morph.t);
        path.setAttribute("d", d);
        const sx = layer.clientWidth / 100,
          sy = layer.clientHeight / 50;
        let index = 0;
        const px = d.replace(/-?\d+(?:\.\d+)?/g, (n) =>
          String(Number(n) * (index++ % 2 ? sy : sx)),
        );
        lanes.style.clipPath = 'path("' + px + '")';
      }
      const timeline = gsap.timeline({ onComplete: finish });
      timeline
        .to(
          layer,
          {
            left: x,
            top: y,
            width: w,
            height: h,
            duration: 0.8,
            ease: "power2.inOut",
          },
          0,
        )
        .to(
          morph,
          { t: 1, onUpdate: draw, duration: 0.8, ease: "power2.inOut" },
          0,
        )
        .to(".lane-copy,.lane-end", { opacity: 0, duration: 0.25 }, 0)
        .fromTo(
          "[data-skin]",
          { opacity: 0 },
          { opacity: 1, duration: 0.4 },
          0.4,
        )
        .set("[data-fitted]", { opacity: 1 }, 0.8)
        .fromTo(
          "[data-sole]",
          { opacity: 0, y: 3 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.15 },
          0.8,
        )
        .fromTo(
          "[data-terrain] path",
          { opacity: 0, y: 2 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.12 },
          1.5,
        )
        .to("[data-terrain]", { opacity: 0, duration: 0.18 }, 2.1)
        .to(
          layer,
          {
            left: dock.left,
            top: dock.top,
            width: dock.width,
            height: dock.height,
            duration: 0.5,
            ease: "power3.inOut",
          },
          2.1,
        )
        .set(lanes, { visibility: "hidden" }, 2.1);
    }, box);
    window.addEventListener("resize", finish);
    return () => {
      window.removeEventListener("resize", finish);
      ctx.revert();
      layer
        .querySelector<HTMLElement>(".lanes")
        ?.style.removeProperty("clip-path");
    };
  }, [phase, finish]);
  return (
    <div className="intro-host" ref={host}>
      <div className="intro-frame" ref={frame}>
        {children}
        {phase === "playing" && <Shoe animated />}
      </div>
    </div>
  );
}
