"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import { useEffect, useMemo, useRef, type RefObject } from "react";

/**
 * Scroll-driven stack of square liquid-glass slabs, one per service: clear, thick, very
 * rounded glass that bends what is behind it (a faint grid floor) at its edges, with
 * bright specular highlights and a hint of chromatic fringing. Each slab carries an etched
 * drawing of what that layer does; the lid is etched with the LitOptix eye.
 * `progress` (0..1) is written by the parent section on scroll.
 */

const SIZE = 2.4;
const THICK = 0.2;
const GAP = 0.36;
const DROP = 1.6;
const INK = "#1f1f1f";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

type Draw = (c: CanvasRenderingContext2D, s: number) => void;

const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

// Etched drawings, one per service (canvas is s × s, drawn in INK).
const DRAWINGS: Draw[] = [
  // Trial Exhibits: a 3 × 3 grid of exhibit cards, one called out
  (c, s) => {
    const n = 3, pad = s * 0.18, gap = s * 0.04;
    const w = (s - pad * 2 - gap * (n - 1)) / n;
    for (let i = 0; i < n * n; i++) {
      const x = pad + (i % n) * (w + gap), y = pad + Math.floor(i / n) * (w + gap);
      rr(c, x, y, w, w, w * 0.12);
      if (i === 4) { c.fill(); c.globalCompositeOperation = "destination-out"; }
      else c.stroke();
      for (let l = 0; l < 3; l++) {
        c.fillRect(x + w * 0.16, y + w * (0.3 + l * 0.18), w * (l === 0 ? 0.5 : 0.68), w * 0.05);
      }
      c.globalCompositeOperation = "source-over";
    }
  },
  // Courtroom Technology: three displays routed to one switcher
  (c, s) => {
    const sw = s * 0.2, sh = s * 0.13, y = s * 0.24;
    const xs = [s * 0.2, s * 0.5, s * 0.8];
    xs.forEach((x) => {
      rr(c, x - sw / 2, y, sw, sh, 10); c.stroke();
      c.beginPath(); c.moveTo(x, y + sh); c.lineTo(x, s * 0.52); c.lineTo(s * 0.5, s * 0.62); c.stroke();
    });
    rr(c, s * 0.38, s * 0.62, s * 0.24, s * 0.1, 12); c.fill();
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(s * (0.32 + i * 0.12), s * 0.82, s * 0.018, 0, Math.PI * 2); c.fill(); }
  },
  // Litigation Graphics: a timeline under a rising chart
  (c, s) => {
    const base = s * 0.66, x0 = s * 0.18, x1 = s * 0.82;
    const bars = [0.14, 0.22, 0.18, 0.3, 0.38];
    bars.forEach((h, i) => {
      const bw = (x1 - x0) / bars.length;
      rr(c, x0 + i * bw + bw * 0.18, base - s * h, bw * 0.64, s * h, 8); c.stroke();
    });
    c.beginPath(); c.moveTo(x0, base + s * 0.1); c.lineTo(x1, base + s * 0.1); c.stroke();
    for (let i = 0; i <= 5; i++) {
      c.beginPath(); c.arc(x0 + ((x1 - x0) / 5) * i, base + s * 0.1, s * 0.018, 0, Math.PI * 2); c.fill();
    }
  },
  // Trial Strategy Consulting: lines of argument converging on one point
  (c, s) => {
    const tx = s * 0.76, ty = s * 0.5;
    [0.22, 0.38, 0.62, 0.78].forEach((fy) => {
      c.beginPath(); c.arc(s * 0.24, s * fy, s * 0.03, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(s * 0.27, s * fy);
      c.bezierCurveTo(s * 0.5, s * fy, s * 0.52, ty, tx - s * 0.06, ty); c.stroke();
    });
    c.beginPath(); c.arc(tx, ty, s * 0.06, 0, Math.PI * 2); c.fill();
  },
  // Support for Legal Teams: one team around your case
  (c, s) => {
    const cx = s / 2, cy = s / 2, R = s * 0.27;
    c.beginPath(); c.arc(cx, cy, s * 0.08, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * s * 0.1, cy + Math.sin(a) * s * 0.1);
      c.lineTo(x - Math.cos(a) * s * 0.05, y - Math.sin(a) * s * 0.05); c.stroke();
      c.beginPath(); c.arc(x, y, s * 0.045, 0, Math.PI * 2); c.stroke();
    }
  },
];

// The LitOptix eye, from the logo geometry (498 × 498 units).
const drawEye: Draw = (c, s) => {
  const k = (s * 0.42) / 498, ox = (s - 498 * k) / 2, oy = (s - 498 * k) / 2;
  c.save(); c.translate(ox, oy); c.scale(k, k);
  c.fill(new Path2D("M0 0H498V142.08L446.1 123.72C389.83 107.43 322.01 97.92 249 97.92C175.99 97.92 108.17 107.43 51.9 123.72L0 142.08Z"));
  c.fill(new Path2D("M498 355.92V498H0V355.92L51.9 374.28C108.17 390.57 175.99 400.08 249 400.08C322.01 400.08 389.83 390.57 446.1 374.28L498 355.92Z"));
  c.beginPath(); c.arc(249.5, 249.5, 105.5, 0, Math.PI * 2); c.fill();
  c.restore();
};

function etching(draw: Draw, label: string, family: string) {
  const s = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = s;
  const c = canvas.getContext("2d")!;
  c.strokeStyle = c.fillStyle = INK;
  c.lineWidth = 7;
  c.lineCap = c.lineJoin = "round";
  draw(c, s);
  if (label) {
    c.font = `500 34px ${family}`;
    c.textBaseline = "alphabetic";
    c.fillText(label, s * 0.08, s * 0.94);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function Slab({
  index,
  total,
  progress,
  draw,
  label,
  lid,
}: {
  index: number;
  total: number;
  progress: RefObject<number>;
  draw: Draw;
  label: string;
  lid?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const ink = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(() => {
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    return etching(draw, label, family);
  }, [draw, label]);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const steps = (progress.current ?? 0) * (total + 0.5);
    const t = easeOut(clamp01(steps - index));
    g.position.y = index * GAP + (1 - t) * DROP;
    g.visible = t > 0.001;
    if (ink.current) {
      const newest = Math.min(Math.floor(steps), total - 1);
      const closed = clamp01(steps - (total - 1));
      ink.current.opacity = lid ? t * 0.85 : t * (index === newest ? 0.9 : 0.16) * (1 - closed * 0.75);
    }
  });

  return (
    <group ref={group}>
      <RoundedBox args={[SIZE, lid ? THICK * 1.3 : THICK, SIZE]} radius={lid ? 0.125 : 0.095} smoothness={6}>
        <MeshTransmissionMaterial
          samples={6}
          resolution={256}
          backside
          backsideThickness={0.25}
          thickness={1.1}
          roughness={lid ? 0.08 : 0.02}
          ior={1.5}
          chromaticAberration={0.14}
          anisotropicBlur={0.06}
          distortion={0.12}
          distortionScale={0.35}
          temporalDistortion={0}
          clearcoat={1}
          clearcoatRoughness={0}
          color="#ffffff"
          attenuationColor="#e6ebf0"
          attenuationDistance={3}
        />
      </RoundedBox>
      <mesh
        position={[0, (lid ? THICK * 0.65 : THICK / 2) + 0.004, 0]}
        rotation={[-Math.PI / 2, 0, lid ? -Math.PI / 4 : 0]}
        scale={lid ? 0.72 : 1}
      >
        <planeGeometry args={[SIZE * 0.96, SIZE * 0.96]} />
        <meshBasicMaterial ref={ink} map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stack({ progress, labels }: { progress: RefObject<number>; labels: string[] }) {
  const g = useRef<THREE.Group>(null);
  const { pointer, camera, invalidate } = useThree();
  const total = labels.length + 1;
  useFrame((_, delta) => {
    camera.lookAt(0, 0.95, 0);
    if (!g.current) return;
    const dt = Math.min(delta, 1 / 30);
    const p = progress.current ?? 0;
    const ty = Math.PI / 4 - 0.25 + p * 0.25 + pointer.x * 0.08;
    const tx = pointer.y * -0.03;
    const r = g.current.rotation;
    r.y = THREE.MathUtils.damp(r.y, ty, 5, dt);
    r.x = THREE.MathUtils.damp(r.x, tx, 5, dt);
    // keep drawing frames only while the stack is still easing
    if (Math.abs(r.y - ty) > 2e-3 || Math.abs(r.x - tx) > 2e-3) invalidate();
  });
  return (
    <group ref={g}>
      {labels.map((label, i) => (
        <Slab
          key={label}
          index={i}
          total={total}
          progress={progress}
          draw={DRAWINGS[i % DRAWINGS.length]}
          label={`0${i + 1}  ${label}`}
        />
      ))}
      <Slab index={labels.length} total={total} progress={progress} draw={drawEye} label="" lid />
    </group>
  );
}

/** A faint grid floor fading into the background: gives the glass something to bend. */
function Floor() {
  const tex = useMemo(() => {
    const s = 1024;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f1f1ef";
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "rgba(0,0,0,0.075)";
    g.lineWidth = 2;
    const step = s / 16;
    for (let i = 0; i <= 16; i++) {
      g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, s); g.stroke();
      g.beginPath(); g.moveTo(0, i * step); g.lineTo(s, i * step); g.stroke();
    }
    const fade = g.createRadialGradient(s / 2, s / 2, s * 0.1, s / 2, s / 2, s * 0.36);
    fade.addColorStop(0, "rgba(241,241,239,0)");
    fade.addColorStop(1, "rgba(241,241,239,1)");
    g.fillStyle = fade;
    g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <mesh position={[0, -0.14, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
      <planeGeometry args={[9, 9]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/** Renders a frame only when something changes, and never while the stack is off screen. */
function Invalidator() {
  const { invalidate, gl } = useThree();
  useEffect(() => {
    let inView = false;
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) invalidate();
    });
    io.observe(gl.domElement);
    const kick = () => inView && invalidate();
    window.addEventListener("litoptix:progress", kick);
    window.addEventListener("pointermove", kick, { passive: true });
    document.fonts?.ready.then(kick);
    return () => {
      io.disconnect();
      window.removeEventListener("litoptix:progress", kick);
      window.removeEventListener("pointermove", kick);
    };
  }, [invalidate, gl]);
  return null;
}

export default function GlassStack({
  progress,
  labels,
}: {
  progress: RefObject<number>;
  labels: string[];
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 7.4, 9.6], fov: 23 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <Invalidator />
      <color attach="background" args={["#f1f1ef"]} />
      <Stack progress={progress} labels={labels} />
      <Floor />
      <ContactShadows position={[0, -0.13, 0]} opacity={0.26} scale={10} blur={2.8} far={3} resolution={256} />
      {/* Dark surround gives the slabs crisp dark edges; soft white boxes light the faces. */}
      <Environment resolution={256} frames={1}>
        <mesh scale={30}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#4a4a4a" side={THREE.BackSide} />
        </mesh>
        <Lightformer intensity={2.6} position={[0, 6, 0]} scale={[12, 12, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={4} position={[-5, 2, 3]} scale={[0.6, 10, 1]} rotation-y={Math.PI / 2.5} />
        <Lightformer intensity={4} position={[5, 2, 3]} scale={[0.6, 10, 1]} rotation-y={-Math.PI / 2.5} />
        <Lightformer intensity={2} position={[0, 1.2, 8]} scale={[12, 0.8, 1]} />
        <Lightformer intensity={1.5} form="ring" position={[0, 5, 4]} scale={2} />
      </Environment>
      <ambientLight intensity={0.5} />
    </Canvas>
  );
}
