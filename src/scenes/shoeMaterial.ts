import { CanvasTexture, SRGBColorSpace } from "three";
import type { Discipline } from "../data/collection";
// The UV layout runs from heel to toe horizontally, around the upper vertically.
export function upperMap(id: Discipline) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = { running: "#ed6033", outdoor: "#86906b", football: "#b4da45" }[
    id
  ];
  g.fillRect(0, 0, 512, 256);
  for (let row = 0; row < 86; row++) {
    for (let col = 0; col < 128; col++) {
      g.fillStyle = (row + col) % 3 ? "#ffffff26" : "#1c281e48";
      g.fillRect(col * 4 + (row % 2) * 2, row * 3, 2, 1.5);
    }
  }
  for (const mirrored of [false, true]) {
    g.save();
    if (mirrored) {
      g.translate(0, 256);
      g.scale(1, -1);
    }
    g.fillStyle = id === "outdoor" ? "#394638" : "#302f2c";
    g.beginPath();
    g.moveTo(0, 8);
    g.lineTo(96, 4);
    g.lineTo(136, 38);
    g.lineTo(71, 69);
    g.lineTo(0, 94);
    g.fill();
    for (let n = 0; n < 3; n++) {
      const x = 155 + n * 30;
      g.fillStyle = n === 2 ? "#f2ecda" : "#353c33";
      g.beginPath();
      g.moveTo(x, 18);
      g.lineTo(x + 14, 18);
      g.lineTo(x + 82, 83);
      g.lineTo(x + 60, 81);
      g.fill();
    }
    g.strokeStyle = "#ebdfc6";
    g.lineWidth = 2;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(0, 13);
    g.bezierCurveTo(140, 2, 295, 23, 512, 15);
    g.stroke();
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
