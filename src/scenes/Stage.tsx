import { Canvas, createPortal, useThree, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  Fragment,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  lazy,
  useLayoutEffect,
} from "react";
import {
  AnimationMixer,
  Group,
  Mesh,
  Vector3,
  MeshStandardMaterial,
  Bone,
} from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { SampleShoe } from "./SampleShoe";
import { courseHeight, smooth, type Props } from "./sceneTypes";
import type { Discipline } from "../data/collection";
const environments = {
  running: lazy(() => import("./Running")),
  outdoor: lazy(() => import("./Outdoor")),
  football: lazy(() => import("./Football")),
};
function Athlete({
  index,
  id,
  leadFoot,
}: {
  index: number;
  id: Discipline;
  leadFoot: (bone: Bone) => void;
}) {
  const asset = useGLTF("/models/athlete.glb");
  const figure = useMemo(() => {
    const root = clone(asset.scene);
    const tint =
      id === "running" ? "#f1703b" : id === "outdoor" ? "#a9bd83" : "#b4e954";
    const materials = [
      new MeshStandardMaterial({ color: "#252e31", roughness: 0.7 }),
      new MeshStandardMaterial({
        color: index === 0 ? tint : "#b1b4b1",
        roughness: 0.58,
        metalness: 0.21,
      }),
    ];
    root.traverse((o) => {
      if (o instanceof Mesh)
        o.material = materials[o.name.includes("Joints") ? 0 : 1];
    });
    const mixer = new AnimationMixer(root);
    const clip = asset.animations.find(
      (c) => c.name === (id === "outdoor" ? "walk" : "run"),
    )!;
    mixer.clipAction(clip).play();
    const bone = (key: string) =>
      root.getObjectByName("mixamorig" + key) as Bone;
    return {
      root,
      mixer,
      clip,
      materials,
      length: clip.duration,
      left: bone("LeftFoot"),
      right: bone("RightFoot"),
      leg: bone("RightUpLeg"),
      knee: bone("RightLeg"),
    };
  }, [asset, id, index]);
  useEffect(() => {
    figure.mixer.clipAction(figure.clip).play();
    return () => {
      figure.mixer.stopAllAction();
      figure.mixer.uncacheRoot(figure.root);
      figure.materials.forEach((m) => m.dispose());
      figure.root.traverse((o) => {
        if ("skeleton" in o)
          (o as import("three").SkinnedMesh).skeleton.dispose();
      });
    };
  }, [figure]);
  const group = useRef<Group>(null);
  useFrame(() => {
    const p = group.current!.parent!.userData.progress as number;
    const approach = smooth(id === "football" ? 0.2 : 0, 0.58, p);
    const stride =
      (id === "football"
        ? Math.max(0, Math.min(0.6, p) - 0.2) + Math.max(0, p - 0.9)
        : Math.min(p, 0.59)) * 6;
    figure.mixer.setTime(((stride + index * 0.19 + 0.11) % 1) * figure.length);
    if (id === "football" && index === 0) {
      figure.leg.rotateX(
        0.68 * smooth(0.4, 0.6, p) - 1.45 * smooth(0.9, 0.97, p),
      );
      figure.knee.rotateX(
        -0.6 * smooth(0.4, 0.6, p) + 0.7 * smooth(0.9, 0.97, p),
      );
    }
    const z = -2.8 + approach * 3.7 - (index === 0 ? 0 : 1 + index * 0.72);
    group.current!.position.set(
      (id === "football"
        ? [0, -3.1, 3.6, -1.7, 2.3]
        : [0, -1.15, 1.34, -0.53, 1.9])[index],
      courseHeight(id, z),
      z,
    );
    if (index === 0) {
      group.current!.updateMatrixWorld(true);
      leadFoot(figure.right);
    }
  }, -2);
  return (
    <group ref={group}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0]}
        scale={[0.23, 0.37, 1]}
      >
        <circleGeometry args={[1, 24]} />
        <meshBasicMaterial
          transparent
          opacity={0.18}
          depthWrite={false}
          color="#131916"
        />
      </mesh>
      <primitive object={figure.root} />
      {[figure.left, figure.right].map(
        (bone, i) =>
          bone && (
            <Fragment key={i}>
              {createPortal(
                <group scale={100} position={[0, -8, 0]}>
                  <SampleShoe id={id} />
                </group>,
                bone,
              )}
            </Fragment>
          ),
      )}
    </group>
  );
}
function World({ id, progress, ready }: Props) {
  const stage = useRef<Group>(null),
    foot = useRef<Bone | null>(null),
    solo = useRef<Group>(null),
    ball = useRef<Group>(null);
  const { invalidate } = useThree();
  useLayoutEffect(() => {
    invalidate();
  }, [progress, invalidate]);
  const vectors = useMemo(
    () => Array.from({ length: 5 }, () => new Vector3()),
    [],
  );
  useFrame(({ camera, size }) => {
    const [target, pos, ankle, detail, offset] = vectors;
    if (!foot.current) return;
    foot.current.getWorldPosition(ankle);
    const p = progress,
      track = smooth(id === "outdoor" ? 0.25 : 0.2, 0.4, p),
      zoom = smooth(0.4, 0.6, p);
    const wide = size.width / size.height < 0.95 ? 1.35 : 1,
      z = -2.8 + 3.7 * smooth(id === "football" ? 0.2 : 0, 0.58, p);
    target
      .set(0, 0.96 + courseHeight(id, z), z - 0.7)
      .lerp(detail.set(0, 1.2 + courseHeight(id, z), z), track);
    pos
      .set(
        (id === "outdoor" ? -3.4 : id === "football" ? 2.7 : 4.4) * wide,
        id === "football" ? 3.9 : 2.45,
        z + 5.9 * wide,
      )
      .lerp(detail.set(1.95 * wide, 1.49, z + 2.4 * wide), track);
    target.lerp(ankle, zoom);
    const angle = 0.95 + smooth(0.6, 0.83, p) * 1.45;
    pos.lerp(
      offset
        .set(Math.sin(angle) * 0.67 * wide, 0.19, Math.cos(angle) * 0.67 * wide)
        .add(ankle),
      zoom,
    );
    const lift = smooth(id === "football" ? 0.94 : 0.82, 1, p);
    if (id === "football") {
      const back = smooth(0.8, 0.9, p);
      pos.lerp(detail.set(3, 1.4, z + 3.4), back);
      target.lerp(detail.set(0, 0.65, z), back);
      ball.current!.position.set(
        0.1 + smooth(0.91, 1, p) * 1.8,
        0.115 + smooth(0.92, 1, p) * 1.4,
        1.28 + smooth(0.91, 1, p) * 5,
      );
    }
    solo.current!.visible = lift > 0.001;
    stage.current!.visible = lift < 0.72;
    solo
      .current!.position.copy(ankle)
      .add(offset.set(0.45 * lift, 0.55 * lift, 0));
    solo.current!.rotation.y = -lift * 0.65;
    target.lerp(solo.current!.position, lift);
    pos.lerp(
      detail.set(0.57 * wide, 0.15, 0.39).add(solo.current!.position),
      lift,
    );
    camera.position.copy(pos);
    camera.lookAt(target);
  }, -1);
  useEffect(() => {
    ready();
  }, [ready]);
  const Env = environments[id];
  return (
    <>
      <Env />
      <group ref={stage} userData={{ progress }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Athlete
            key={i}
            index={i}
            id={id}
            leadFoot={(b) => {
              foot.current = b;
            }}
          />
        ))}
      </group>
      <group ref={solo} visible={false}>
        <SampleShoe id={id} />
      </group>
      {id === "football" && (
        <group ref={ball}>
          <mesh>
            <icosahedronGeometry args={[0.115, 1]} />
            <meshStandardMaterial color="#f2ebd9" flatShading />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[0.116, 0]} />
            <meshBasicMaterial wireframe color="#26352c" />
          </mesh>
        </group>
      )}
    </>
  );
}
function ContextMonitor({ failed }: { failed: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", failed);
    return () => canvas.removeEventListener("webglcontextlost", failed);
  }, [failed, gl]);
  return null;
}
export default function Stage(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: 39, near: 0.025, far: 120 }}
      gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
    >
      <ContextMonitor failed={props.failed} />
      <Suspense fallback={null}>
        <World {...props} />
      </Suspense>
    </Canvas>
  );
}
