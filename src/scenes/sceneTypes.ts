import type { Discipline } from "../data/collection";
export type Props = {
  id: Discipline;
  progress: number;
  ready: () => void;
  failed: () => void;
};
export const smooth = (a: number, b: number, p: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const courseHeight = (id: Discipline, z: number) =>
  id === "outdoor" ? z * 0.17 : 0;
