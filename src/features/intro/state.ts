import { create } from "zustand";
const key = "motion.hero.v1";
function visited() {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
interface Intro {
  phase: "ready" | "playing" | "done";
  start: () => void;
  finish: () => void;
}
export const useIntro = create<Intro>((set, get) => ({
  phase: visited() ? "done" : "ready",
  start: () => {
    if (get().phase === "ready") set({ phase: "playing" });
  },
  finish: () => {
    try {
      sessionStorage.setItem(key, "1");
    } catch {
      /* Keep in-memory state when storage is unavailable. */
    }
    set({ phase: "done" });
  },
}));
