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
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { EYE_BOTTOM, EYE_TOP } from "./LogoMark";

export type StackState = {
  /** continuous step: 0..N layers, N = lid, then the finale */
  steps: number;
  /** 0..1 progress of the finale (the shell encapsulating the stack) */
  finale: number;
};

/**
 * Scroll-driven stack of square frosted-glass slabs, one per service. Each slab carries an
 * etched drawing of what that layer does; the lid is etched with the LitOptix eye.
 * Finale: the lid (etched with the LitOptix eye) morphs into a frosted shell that grows
 * down and encompasses the whole stack, then clears a little so the layers read through.
 * The parent writes `state` on scroll; the canvas renders only when it changes.
 */

const SIZE = 2.4;
const THICK = 0.13;
const GAP = 0.3;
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
  state,
  draw,
  label,
  lid,
  keys,
}: {
  index: number;
  total: number;
  state: RefObject<StackState>;
  draw: Draw;
  label: string;
  /** raised glass sub-tiles on the slab's top face, one per label */
  keys?: string[];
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
    const steps = state.current?.steps ?? 0;
    const t = easeOut(clamp01(steps - index));
    g.position.y = index * GAP + (1 - t) * DROP;
    g.visible = t > 0.001 && !(lid && (state.current?.finale ?? 0) > 0.001);
    if (ink.current) {
      const newest = Math.min(Math.floor(steps), total - 1);
      const closed = clamp01(steps - (total - 1));
      ink.current.opacity = lid ? t * 0.85 : t * (index === newest ? 0.9 : 0.22) * (1 - closed * 0.7);
    }
  });

  return (
    <group ref={group}>
      <RoundedBox args={[SIZE, lid ? THICK * 1.5 : THICK, SIZE]} radius={0.06} smoothness={4}>
        <MeshTransmissionMaterial
          samples={lid ? 6 : 4}
          resolution={256}
          thickness={0.6}
          roughness={lid ? 0.26 : 0.18}
          ior={1.45}
          chromaticAberration={0.02}
          anisotropicBlur={0.15}
          distortion={0}
          clearcoat={1}
          clearcoatRoughness={0.15}
          color="#f6f6f6"
          attenuationColor="#d8dadd"
          attenuationDistance={2.2}
        />
      </RoundedBox>
      <mesh
        position={[0, (lid ? THICK * 0.75 : THICK / 2) + 0.004, 0]}
        rotation={[-Math.PI / 2, 0, lid ? -Math.PI / 4 : 0]}
        scale={lid ? 0.72 : 1}
      >
        <planeGeometry args={[SIZE * 0.96, SIZE * 0.96]} />
        <meshBasicMaterial ref={ink} map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {keys && <Keys labels={keys} y={(lid ? THICK * 0.75 : THICK / 2) + 0.004} />}
    </group>
  );
}

// Litigation Graphics carries raised sub-tiles: the deliverables it produces.
const GRAPHICS = 2;
const GRAPHICS_KEYS = [
  "Timelines",
  "Chronologies",
  "Medical Illustration",
  "3D Animation",
  "Accident Reconstruction",
  "Financial Charts",
  "Technical Diagrams",
  "Demonstratives",
  "Callouts",
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** One label per key, drawn on its top face. */
function keyTexture(text: string, family: string) {
  const s = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = s;
  const c = canvas.getContext("2d")!;
  c.fillStyle = INK;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `500 30px ${family}`;
  const words = text.split(" ");
  const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [text];
  lines.forEach((l, i) => c.fillText(l, s / 2, s / 2 + (i - (lines.length - 1) / 2) * 34));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Raised glass sub-tiles in a 3 × 3 grid (cheap shared transmission, not per-key buffers). */
function Keys({ labels, y }: { labels: string[]; y: number }) {
  const n = 3;
  const pad = SIZE * 0.07;
  const gap = SIZE * 0.035;
  const k = (SIZE - pad * 2 - gap * (n - 1)) / n;
  const textures = useMemo(() => {
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    return labels.map((l) => keyTexture(l, family));
  }, [labels]);
  const h = 0.075;
  return (
    <group position={[0, y, 0]}>
      {labels.slice(0, n * n).map((label, i) => {
        const x = -SIZE / 2 + pad + k / 2 + (i % n) * (k + gap);
        const z = -SIZE / 2 + pad + k / 2 + Math.floor(i / n) * (k + gap);
        return (
          <group key={label} position={[x, h / 2, z]}>
            <RoundedBox args={[k, h, k]} radius={0.03} smoothness={3}>
              <meshPhysicalMaterial
                color="#f4f5f6"
                transmission={1}
                thickness={0.25}
                roughness={0.22}
                ior={1.4}
                clearcoat={1}
                clearcoatRoughness={0.1}
              />
            </RoundedBox>
            <mesh position={[0, h / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[k * 0.9, k * 0.9]} />
              <meshBasicMaterial map={textures[i]} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/** The LitOptix eye as a solid (extruded) object, for setting inside the glowing shell. */
function useEyeGeometry(width: number) {
  return useMemo(() => {
    const loader = new SVGLoader();
    const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${EYE_TOP}"/><path d="${EYE_BOTTOM}"/></svg>`);
    const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
    const pupil = new THREE.Shape();
    pupil.absarc(1771.5, 591.5, 105.5, 0, Math.PI * 2, false);
    shapes.push(pupil);
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 12, bevelEnabled: true, bevelThickness: 2, bevelSize: 1.5, bevelSegments: 2, curveSegments: 32 });
    geo.translate(-1771, -591, 0);
    const k = width / 498;
    geo.scale(k, -k, k); // svg y runs down
    return geo;
  }, [width]);
}

const WHITE = new THREE.Color("#ffffff");
const TINT = new THREE.Color("#cbd1d9"); // cool grey glass after the tint change
const METAL = new THREE.Color("#8a9098"); // the eye while the shell is milky
const METAL_SIDE = new THREE.Color("#6c7179");
const TINT_SIDE = new THREE.Color("#7f8690");

/**
 * The lid morphs into a frosted shell: from the lid's own size and position it grows down
 * and slightly wider until it encompasses the whole stack, keeping the etched eye on top.
 * (The real lid hides while the shell is showing.)
 */
function Shell({ state, layers }: { state: RefObject<StackState>; layers: number }) {
  const g = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const decal = useRef<THREE.MeshBasicMaterial>(null);
  const eyeMat = useRef<THREE.MeshBasicMaterial>(null);
  const eyeGeo = useEyeGeometry(SIZE * 0.38);
  const eyeSide = useRef<THREE.MeshBasicMaterial>(null);
  const eye = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => {
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    return etching(drawEye, "", family);
  }, []);
  const lidH = THICK * 1.5;
  const lidY = layers * GAP;
  const lidTop = lidY + lidH / 2;
  const lidBottom = lidY - lidH / 2;
  const endTop = lidTop + 0.08;
  const endBottom = -THICK / 2 - 0.08;
  const H = endTop - endBottom; // geometry is built at full size and scaled down to the lid
  const W = SIZE * 1.1;

  useFrame(() => {
    const grp = g.current;
    if (!grp) return;
    const f = clamp01(state.current?.finale ?? 0);
    // phases (from the reference): the lid grows into the shell (0–0.4) and turns luminous,
    // milky white, hiding the layers, with the eye inside in metallic grey; then the tint
    // shifts (0.62–0.95) to clearer, cooler grey glass, the layers read through, the eye turns white.
    const m = easeInOut(clamp01(f / 0.4));
    grp.visible = f > 0.001;
    const top = THREE.MathUtils.lerp(lidTop, endTop, m);
    const bottom = THREE.MathUtils.lerp(lidBottom, endBottom, m);
    const xz = THREE.MathUtils.lerp(SIZE / W, 1, m);
    grp.scale.set(xz, (top - bottom) / H, xz);
    grp.position.y = (top + bottom) / 2;
    const milky = easeInOut(clamp01((f - 0.25) / 0.25));
    const tint = easeInOut(clamp01((f - 0.62) / 0.33));
    if (mat.current) {
      mat.current.roughness = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.26, 0.4, milky), 0.19, tint);
      mat.current.emissiveIntensity = 0.4 * milky * (1 - tint);
      mat.current.color.lerpColors(WHITE, TINT, tint);
    }
    if (decal.current) decal.current.opacity = 0.85 * (1 - milky);
    if (eyeMat.current) {
      eyeMat.current.opacity = milky;
      eyeMat.current.color.lerpColors(METAL, WHITE, tint);
    }
    // crisp at the surface while milky (embossed), then it sinks into the glass with the tint
    if (eye.current) eye.current.position.y = H / 2 + 0.012 - 0.075 * tint;
    if (eyeSide.current) {
      eyeSide.current.opacity = milky;
      eyeSide.current.color.lerpColors(METAL_SIDE, TINT_SIDE, tint);
    }
  });

  return (
    <group ref={g} visible={false}>
      <RoundedBox args={[W, H, W]} radius={0.16} smoothness={6}>
        <MeshTransmissionMaterial
          ref={mat as never}
          samples={6}
          resolution={256}
          thickness={0.35}
          roughness={0.26}
          ior={1.2}
          chromaticAberration={0.015}
          anisotropicBlur={0.1}
          distortion={0}
          clearcoat={1}
          clearcoatRoughness={0.25}
          envMapIntensity={0.55}
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0}
          attenuationColor="#ffffff"
          attenuationDistance={40}
        />
      </RoundedBox>
      {/* the lid's etched eye, carried on the shell's top face */}
      <mesh position={[0, H / 2 + 0.004, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 4]} scale={0.72}>
        <planeGeometry args={[SIZE * 0.96, SIZE * 0.96]} />
        <meshBasicMaterial ref={decal} map={texture} transparent depthWrite={false} toneMapped={false} opacity={0.85} />
      </mesh>
      {/* glow phase: the eye as a solid white object just under the frosted top */}
      <mesh ref={eye} geometry={eyeGeo} position={[0, H / 2 + 0.012, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 4]}>
        {/* face is pure white; the extruded sides are grey so the eye reads as a solid shape */}
        <meshBasicMaterial attach="material-0" ref={eyeMat} color="#ffffff" transparent opacity={0} toneMapped={false} />
        <meshBasicMaterial attach="material-1" ref={eyeSide} color="#8d939c" transparent opacity={0} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Stack({ state, labels }: { state: RefObject<StackState>; labels: string[] }) {
  const g = useRef<THREE.Group>(null);
  const { pointer, camera, invalidate } = useThree();
  const total = labels.length + 1;

  useFrame((_, delta) => {
    camera.lookAt(0, 0.95, 0);
    const grp = g.current;
    if (!grp) return;
    const dt = Math.min(delta, 1 / 30);
    const p = clamp01((state.current?.steps ?? 0) / total);
    const ty = Math.PI / 4 - 0.25 + p * 0.25 + pointer.x * 0.08;
    const tx = pointer.y * -0.03;
    const r = grp.rotation;
    r.y = THREE.MathUtils.damp(r.y, ty, 5, dt);
    r.x = THREE.MathUtils.damp(r.x, tx, 5, dt);
    if (Math.abs(r.y - ty) > 2e-3 || Math.abs(r.x - tx) > 2e-3) invalidate();
  });

  return (
    <group ref={g}>
      {labels.map((label, i) => (
        <Slab
          key={label}
          index={i}
          total={total}
          state={state}
          draw={i === GRAPHICS ? () => {} : DRAWINGS[i % DRAWINGS.length]}
          label={`0${i + 1}  ${label}`}
          keys={i === GRAPHICS ? GRAPHICS_KEYS : undefined}
        />
      ))}
      <Slab index={labels.length} total={total} state={state} draw={drawEye} label="" lid />
      <Shell state={state} layers={labels.length} />
      <ContactShadows position={[0, -0.14, 0]} opacity={0.28} scale={10} blur={2.8} far={3} resolution={256} />
    </group>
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
  state,
  labels,
}: {
  state: RefObject<StackState>;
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
      <Stack state={state} labels={labels} />
      {/* Dark surround gives the slabs crisp dark edges; soft white boxes light the faces. */}
      <Environment resolution={256} frames={1}>
        <mesh scale={30}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="#4a4a4a" side={THREE.BackSide} />
        </mesh>
        <Lightformer intensity={3} position={[0, 6, 0]} scale={[12, 12, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.6} position={[-6, 1.5, 2]} scale={[2, 10, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={1.6} position={[6, 1.5, 2]} scale={[2, 10, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer intensity={1.2} position={[0, 1, 8]} scale={[10, 2, 1]} />
      </Environment>
      <ambientLight intensity={0.5} />
    </Canvas>
  );
}
