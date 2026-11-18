import { useEffect } from "react";
import { useIntro } from "./state";
export function useIntent() {
  const { phase, start, finish } = useIntro();
  useEffect(() => {
    if (phase !== "ready") return;
    if (
      window.scrollY > 4 ||
      (location.hash && !["#top", "#directions"].includes(location.hash))
    ) {
      finish();
      return;
    }
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    function play() {
      const device = navigator as Navigator & {
        connection?: { saveData?: boolean };
        deviceMemory?: number;
      };
      if (
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        device.connection?.saveData ||
        (device.deviceMemory !== undefined && device.deviceMemory <= 2)
      )
        finish();
      else start();
    }
    const initialY = scrollY;
    window.addEventListener(
      "scroll",
      () => {
        if (scrollY > initialY + 2) play();
      },
      options,
    );
    window.addEventListener(
      "wheel",
      (e) => {
        if (e.deltaY > 0 && !e.ctrlKey) play();
      },
      options,
    );
    let fingerY = 0;
    window.addEventListener(
      "touchstart",
      (e) => {
        fingerY = e.touches[0].clientY;
      },
      options,
    );
    window.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1 && fingerY - e.touches[0].clientY > 6)
          play();
      },
      options,
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          e.defaultPrevented ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.shiftKey ||
          (e.target instanceof Element &&
            e.target.closest(
              "button,input,textarea,select,[contenteditable=true]",
            ))
        )
          return;
        if (["ArrowDown", "PageDown", "End", " "].includes(e.key)) play();
      },
      options,
    );
    return () => controller.abort();
  }, [phase, start, finish]);
}
