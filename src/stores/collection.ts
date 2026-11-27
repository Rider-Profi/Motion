import { create } from "zustand";
import type { Discipline } from "../data/collection";
interface State {
  lookId: string;
  selectLook: (id: string) => void;
  filter: Discipline | "all";
  select: (id: State["filter"]) => void;
}
export const useCollection = create<State>((set) => ({
  filter: "all",
  lookId: "",
  selectLook: (lookId) => set({ lookId, filter: "all" }),
  select: (filter) => set({ filter, lookId: "" }),
}));
