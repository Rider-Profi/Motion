import { upperMap } from "./shoeMaterial";
import { useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, DoubleSide } from "three";
import type { Discipline } from "../data/collection";
function upperGeometry(id: Discipline) {
  const profile = [
    [-0.115, 0.025, 0.07],
    [-0.09, 0.049, 0.115],
    [-0.055, 0.055, id === "outdoor" ? 0.18 : 0.135],
    [0, 0.053, 0.107],
    [0.05, 0.058, 0.084],
    [0.105, 0.061, 0.067],
    [0.159, 0.05, 0.051],
    [0.19, 0.012, 0.045],
  ];
  const verts: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (const [z, width, height] of profile) {
    for (let i = 0; i <= 14; i++) {
      const a = (i * Math.PI) / 14;
      uv.push((z + 0.115) / 0.305, i / 14);
      verts.push(width * Math.cos(a), 0.026 + Math.sin(a) * height, z);
    }
  }
  for (let j = 0; j < profile.length - 1; j++)
    for (let i = 0; i < 14; i++) {
      const k = j * 15 + i;
      indices.push(k, k + 15, k + 1, k + 1, k + 15, k + 16);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(verts, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export function SampleShoe({ id }: { id: Discipline }) {
  const upper = useMemo(() => upperGeometry(id), [id]);
  const texture = useMemo(() => upperMap(id), [id]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      <mesh geometry={upper}>
        <meshStandardMaterial
          side={DoubleSide}
          map={texture}
          roughness={0.69}
        />
      </mesh>
      <mesh position={[0, 0.025, 0.032]} scale={[0.063, 0.03, 0.161]}>
        <sphereGeometry args={[1, 28, 12]} />
        <meshStandardMaterial
          color={id === "outdoor" ? "#353c31" : "#e8e2d2"}
        />
      </mesh>
      <mesh
        position={[0, id === "outdoor" ? 0.197 : 0.158, -0.055]}
        rotation={[-0.11, 0, 0]}
        scale={[0.031, 0.005, 0.029]}
      >
        <sphereGeometry args={[1, 24, 10]} />
        <meshStandardMaterial color="#262a25" />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[0, 0.147 - i * 0.009, -0.013 + i * 0.018]}
          rotation={[0, (i % 2 ? 1 : -1) * 0.18, 0]}
        >
          <boxGeometry args={[0.069, 0.005, 0.007]} />
          <meshStandardMaterial color="#e8e3d5" />
        </mesh>
      ))}
      {id !== "running" &&
        [-0.032, 0.032].flatMap((x) =>
          [-0.065, 0.025, 0.112].map((z) => (
            <mesh key={x + ":" + z} position={[x, 0.002, z]}>
              <cylinderGeometry
                args={[0.014, 0.009, id === "football" ? 0.032 : 0.016, 6]}
              />
              <meshStandardMaterial color="#313733" />
            </mesh>
          )),
        )}
    </group>
  );
}
