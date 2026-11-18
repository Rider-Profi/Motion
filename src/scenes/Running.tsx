function Building({
  x,
  z,
  h,
  w,
}: {
  x: number;
  z: number;
  h: number;
  w: number;
}) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, 3.6]} />
        <meshStandardMaterial color={z % 2 ? "#63585b" : "#605e68"} />
      </mesh>
      {Array.from({ length: Math.floor(h / 1.15) }, (_, i) => (
        <mesh key={i} position={[0, 1 + i * 1.15, 1.81]}>
          <boxGeometry args={[w * 0.8, 0.16, 0.02]} />
          <meshStandardMaterial color="#ebaa7b" emissive="#77513d" />
        </mesh>
      ))}
    </group>
  );
}
export default function Running() {
  return (
    <>
      <color attach="background" args={["#e4ab8c"]} />
      <fog attach="fog" args={["#dcac96", 9, 55]} />
      <hemisphereLight args={["#ffe0be", "#8592a1", 2.2]} />
      <directionalLight position={[-9, 7, -9]} color="#ffbd82" intensity={4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 130]} />
        <meshStandardMaterial color="#494749" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          {Array.from({ length: 14 }, (_, i) => (
            <Building
              key={i}
              x={side * (7 + (i % 3))}
              z={-45 + i * 5}
              h={4 + ((i * 7) % 13)}
              w={3 + (i % 3)}
            />
          ))}
          <mesh position={[side * 4.8, 0.1, -8]}>
            <boxGeometry args={[1.4, 0.2, 95]} />
            <meshStandardMaterial color="#aaa196" />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 25 }, (_, i) => (
        <mesh
          key={i}
          position={[-1.9, 0.008, -45 + i * 3]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.085, 1.1]} />
          <meshStandardMaterial color="#e3d8bf" />
        </mesh>
      ))}
    </>
  );
}
