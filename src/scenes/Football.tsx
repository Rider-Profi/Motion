import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
function turf() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#436839";
  ctx.fillRect(0, 0, 256, 256);
  let s = 91;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 15000; i++) {
    const x = rand() * 256,
      y = rand() * 256;
    ctx.fillStyle = i % 2 ? "#3f6539" : "#526f42";
    ctx.fillRect(x, y, 1, 2 + rand() * 3);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(17, 25);
  t.colorSpace = SRGBColorSpace;
  return t;
}
function Floodlight({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[0.075, 0.13, 8, 8]} />
        <meshStandardMaterial color="#869792" />
      </mesh>
      <mesh position={[0, 8, 0]}>
        <boxGeometry args={[2, 0.65, 0.25]} />
        <meshStandardMaterial color="#273936" />
      </mesh>
      {[-0.72, -0.24, 0.24, 0.72].map((n) => (
        <mesh key={n} position={[n, 8, 0.15]}>
          <planeGeometry args={[0.39, 0.4]} />
          <meshBasicMaterial color="#fff9d9" />
        </mesh>
      ))}
    </group>
  );
}
export default function Football() {
  const grass = useMemo(turf, []);
  return (
    <>
      <color attach="background" args={["#142321"]} />
      <fog attach="fog" args={["#223331", 14, 54]} />
      <hemisphereLight args={["#d3f7ec", "#283b29", 1.55]} />
      <directionalLight position={[6, 10, -5]} color="#eaffdf" intensity={3} />
      <directionalLight position={[-5, 5, 3]} color="#9fbecf" intensity={1.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 48]} />
        <meshStandardMaterial map={grass} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 11, 0.008, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.09, 35]} />
            <meshBasicMaterial color="#d6dfcf" />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} position={[side * (13 + i * 0.57), i * 0.32, 0]}>
              <boxGeometry args={[0.8, 0.52, 42]} />
              <meshStandardMaterial color={i % 3 ? "#3a514c" : "#79908a"} />
            </mesh>
          ))}
          <Floodlight x={side * 14} z={-13} />
          <Floodlight x={side * 14} z={10} />
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[22, 0.09]} />
        <meshBasicMaterial color="#d5decb" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[2.9, 2.97, 72]} />
        <meshBasicMaterial color="#d5decb" />
      </mesh>
      <group position={[0, 0, -15]}>
        {[-2.4, 2.4].map((x) => (
          <mesh key={x} position={[x, 1.05, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 2.1, 12]} />
            <meshStandardMaterial color="#e0e8dd" />
          </mesh>
        ))}
        <mesh position={[0, 2.1, 0]}>
          <boxGeometry args={[4.86, 0.09, 0.09]} />
          <meshStandardMaterial color="#e0e8dd" />
        </mesh>
        <mesh position={[0, 1.05, -0.65]}>
          <planeGeometry args={[4.8, 2.1, 22, 12]} />
          <meshBasicMaterial wireframe color="#7a8a82" />
        </mesh>
      </group>
    </>
  );
}
