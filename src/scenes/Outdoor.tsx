import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, Color } from "three";
const fract = (n: number) => n - Math.floor(n);
function terrain() {
  const pos: number[] = [],
    colors: number[] = [];
  const tint = new Color();
  function point(i: number, j: number) {
    const x = i * 1.5,
      z = j * 1.5;
    const d = Math.max(0, Math.abs(x) - 2);
    const noise = Math.sin(x * 0.33 + z * 0.27) * Math.cos(z * 0.39 - x * 0.1);
    const mountain =
      Math.max(0, Math.abs(x) - 9) *
      0.65 *
      (1 + Math.sin(z * 0.13 + x * 0.09) * 0.42);
    const y =
      0.17 * z - Math.min(d * 1.25, 7) + mountain + noise * Math.min(d, 2.2);
    return [x, y, z];
  }
  for (let j = -34; j < 24; j++)
    for (let i = -38; i < 38; i++) {
      const a = point(i, j),
        b = point(i + 1, j),
        c = point(i, j + 1),
        d = point(i + 1, j + 1);
      for (const tri of [
        [a, c, b],
        [b, c, d],
      ]) {
        const salt = fract(Math.sin(i * 87.19 + j * 31.17 + tri[0][0]) * 783.4);
        tint
          .set(
            Math.abs(i) < 2
              ? "#8c806a"
              : a[1] > 9
                ? "#c4d6cf"
                : salt > 0.65
                  ? "#76857b"
                  : "#65766e",
          )
          .multiplyScalar(0.83 + 0.25 * salt);
        for (const p of tri) {
          pos.push(...p);
          colors.push(tint.r, tint.g, tint.b);
        }
      }
    }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
export default function Outdoor() {
  const ridge = useMemo(terrain, []);
  return (
    <>
      <color attach="background" args={["#c2d9cf"]} />
      <fog attach="fog" args={["#a9c4b9", 8, 65]} />
      <hemisphereLight args={["#d5f2e6", "#787164", 1.9]} />
      <directionalLight position={[-8, 9, 4]} intensity={3.1} color="#fff0cc" />
      <mesh geometry={ridge}>
        <meshStandardMaterial vertexColors flatShading />
      </mesh>
      {Array.from({ length: 64 }, (_, i) => {
        const z = -28 + ((i * 1.39) % 44);
        const x = (i % 2 === 0 ? -1 : 1) * (0.8 + ((i * 1.79) % 1.5));
        const s = 0.09 + (i % 5) * 0.055;
        return (
          <mesh
            key={i}
            position={[x, z * 0.17 - 0.04, z]}
            scale={[s * 1.4, s * 0.7, s]}
            rotation={[i * 0.26, i * 0.49, 0.2]}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={i % 2 ? "#928f7d" : "#756e62"}
              flatShading
            />
          </mesh>
        );
      })}
      <mesh position={[0.12, 0.15, 0.95]} scale={[0.32, 0.13, 0.31]}>
        <dodecahedronGeometry args={[1]} />
        <meshStandardMaterial color="#8b8472" flatShading />
      </mesh>
    </>
  );
}
