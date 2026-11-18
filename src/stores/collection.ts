import { create } from "zustand";
import type { Discipline } from "../data/collection";
interface State {
  filter: Discipline | "all";
  select: (id: State["filter"]) => void;
}
export const useCollection = create<State>((set) => ({
  filter: "all",
  select: (filter) => set({ filter }),
}));
