"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef, type RefObject } from "react";

/**
 * Scroll-driven stack of glass capsules. One capsule drops in per service;
 * a frosted lid carrying the LitOptix wordmark closes the stack at the end.
 * `progress` is a 0..1 ref written by the parent section on scroll.
 */

const LAYER_GAP = 0.3;
const DROP = 1.8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function stadiumGeometry(width: number, depth: number, thickness: number) {
  const r = depth / 2;
  const s = new THREE.Shape();
  s.moveTo(-width / 2 + r, -r);
  s.lineTo(width / 2 - r, -r);
  s.absarc(width / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-width / 2 + r, r);
  s.absarc(-width / 2 + r, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 8,
    curveSegments: 64,
  });
  geo.center();
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function labelTexture(text: string, opts: { size: number; weight: number; color: string }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  // next/font gives Satoshi a generated family name, so read it from the page.
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  const font = `${opts.weight} ${opts.size}px ${family}`;
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = opts.color;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  };
  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  // Redraw once Satoshi has loaded so labels match the site typeface.
  document.fonts?.load(font).then(() => {
    draw();
    tex.needsUpdate = true;
  });
  return tex;
}

type LayerProps = {
  index: number;
  label: string;
  geometry: THREE.BufferGeometry;
  progress: RefObject<number>;
  total: number;
  lid?: boolean;
};

function Layer({ index, label, geometry, progress, total, lid }: LayerProps) {
  const group = useRef<THREE.Group>(null);
  const labelMat = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(
    () =>
      labelTexture(label, lid
        ? { size: 120, weight: 500, color: "#2a2a2a" }
        : { size: 72, weight: 500, color: "#1c1c1c" }),
    [label, lid],
  );

  useFrame(() => {
    if (!group.current) return;
    const steps = (progress.current ?? 0) * (total + 0.5);
    const t = easeOut(clamp01(steps - index));
    const baseY = index * LAYER_GAP + (lid ? 0.04 : 0);
    group.current.position.y = baseY + (1 - t) * DROP;
    group.current.visible = t > 0.001;
    const s = 0.92 + 0.08 * t;
    group.current.scale.setScalar(s);
    if (labelMat.current) {
      // Older layers fade back so the newest one reads first.
      const newest = Math.min(Math.floor(steps), total - 2);
      const lidClosed = clamp01(steps - (total - 1));
      const target = lid ? t : t * (index === newest ? 1 : 0.28) * (1 - lidClosed * 0.85);
      labelMat.current.opacity = target;
    }
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} castShadow>
        <MeshTransmissionMaterial
          samples={6}
          resolution={512}
          thickness={0.22}
          roughness={lid ? 0.35 : 0}
          ior={1.5}
          chromaticAberration={0.12}
          anisotropicBlur={0.1}
          distortion={0}
          clearcoat={1}
          clearcoatRoughness={0}
          color={lid ? "#ffffff" : "#f7f8f9"}
          attenuationColor="#c9ced4"
          attenuationDistance={2}
        />
      </mesh>
      <mesh position={[0, (lid ? 0.1 : 0.07) + 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 0.8]} />
        <meshBasicMaterial ref={labelMat} map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Rig() {
  const { camera } = useThree();
  useFrame(() => camera.lookAt(0, 0.9, 0));
  return null;
}

export default function GlassStack({
  progress,
  labels,
}: {
  progress: RefObject<number>;
  labels: string[];
}) {
  const geometry = useMemo(() => stadiumGeometry(3.6, 1.5, 0.14), []);
  const lidGeometry = useMemo(() => stadiumGeometry(3.6, 1.5, 0.2), []);
  const stackRef = useRef<THREE.Group>(null);
  const total = labels.length + 1;

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [6.2, 6.4, 7.6], fov: 26 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      shadows
    >
      <color attach="background" args={["#ececec"]} />
      <StackGroup stackRef={stackRef} progress={progress}>
        {labels.map((label, i) => (
          <Layer key={label} index={i} label={label} geometry={geometry} progress={progress} total={total} />
        ))}
        <Layer index={labels.length} label="LitOptix" geometry={lidGeometry} progress={progress} total={total} lid />
      </StackGroup>
      <ContactShadows position={[0, -0.2, 0]} opacity={0.35} scale={9} blur={2.6} far={3} />
      <Environment resolution={256} frames={1}>
        <mesh scale={30}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#7a7a7a" side={THREE.BackSide} />
        </mesh>
        <Lightformer intensity={2.2} position={[0, 5, -2]} scale={[10, 3, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.4} position={[-5, 1, 1]} scale={[3, 8, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={1.1} position={[5, 1, -1]} scale={[3, 8, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer intensity={0.6} color="#ffd9b0" position={[0, 0.5, 6]} scale={[8, 1.2, 1]} />
      </Environment>
      <ambientLight intensity={0.4} />
      <Rig />
    </Canvas>
  );
}

function StackGroup({
  children,
  stackRef,
  progress,
}: {
  children: React.ReactNode;
  stackRef: RefObject<THREE.Group | null>;
  progress: RefObject<number>;
}) {
  const { pointer } = useThree();
  useFrame((_, dt) => {
    const g = stackRef.current;
    if (!g) return;
    const p = progress.current ?? 0;
    const targetY = -0.5 + p * 0.5 + pointer.x * 0.12;
    const targetX = pointer.y * -0.04;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 4, dt);
  });
  return <group ref={stackRef}>{children}</group>;
}
