import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { FLAVOR_MAP, type Flavor, type FlavorId } from "../data";

export interface DragState {
  dragging: boolean;
  rot: number;
  vel: number;
  px: number;
  py: number;
}

/* ---------- label texture ---------- */
const texCache = new Map<string, THREE.CanvasTexture>();

function drawFruit(g: CanvasRenderingContext2D, f: Flavor, cx: number, cy: number, r: number) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = f.ink;
  if (f.fruit === "berry") {
    [
      [-r * 0.42, r * 0.25],
      [r * 0.42, r * 0.25],
      [0, -r * 0.45],
    ].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, r * 0.5, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = f.bg;
    [
      [-r * 0.5, r * 0.15],
      [r * 0.34, r * 0.15],
      [-r * 0.08, -r * 0.55],
    ].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, r * 0.1, 0, Math.PI * 2);
      g.fill();
    });
  } else if (f.fruit === "guava") {
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = f.bg;
    g.beginPath();
    g.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = f.ink;
    g.beginPath();
    g.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = f.bg;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.beginPath();
      g.arc(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28, r * 0.06, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    const segs = f.fruit === "lime" ? 8 : 10;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = f.bg;
    g.beginPath();
    g.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = f.ink;
    g.lineWidth = r * 0.1;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      g.stroke();
    }
    g.fillStyle = f.ink;
    g.beginPath();
    g.arc(0, 0, r * 0.14, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function setSpacing(g: CanvasRenderingContext2D, px: number) {
  (g as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
}

function makeLabel(f: Flavor, quality: number): THREE.CanvasTexture {
  const key = f.id + quality;
  const hit = texCache.get(key);
  if (hit) return hit;
  const W = 1024 * quality;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = 512 * quality;
  const g = c.getContext("2d")!;
  g.scale(quality, quality);
  const DISPLAY = '"Unbounded", "Arial Black", sans-serif';
  const MONO = '"Space Mono", monospace';

  g.fillStyle = f.bg;
  g.fillRect(0, 0, 1024, 512);

  // bubbles pattern on the sides
  g.strokeStyle = f.ink;
  g.globalAlpha = 0.22;
  g.lineWidth = 3;
  for (let i = 0; i < 38; i++) {
    const x = (i * 197) % 1024;
    const y = (i * 131) % 512;
    const r = 6 + ((i * 17) % 26);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.globalAlpha = 1;

  // stripes
  g.fillStyle = f.ink;
  g.fillRect(0, 0, 1024, 30);
  g.fillRect(0, 482, 1024, 30);

  // side text (rotated)
  [256, 768].forEach((x, i) => {
    g.save();
    g.translate(x, 256);
    g.rotate(-Math.PI / 2);
    g.fillStyle = f.ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 70px ${DISPLAY}`;
    setSpacing(g, -2);
    g.globalAlpha = 0.95;
    g.fillText(i === 0 ? "CRACK A COLOR." : f.tagline.toUpperCase(), 0, 0);
    g.restore();
  });

  // front
  g.fillStyle = f.ink;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.font = `700 15px ${MONO}`;
  setSpacing(g, 3);
  g.fillText("SMALL-BATCH SPARKLING SODA", 512, 74);
  g.font = `900 112px ${DISPLAY}`;
  setSpacing(g, -5);
  g.fillText("FIZZ", 512, 176);
  g.fillText("LAB", 512, 270);
  drawFruit(g, f, 512, 352, 44);
  // flavor pill
  g.font = `800 29px ${DISPLAY}`;
  setSpacing(g, -1);
  const label = f.name.toUpperCase();
  const tw = Math.min(g.measureText(label).width + 44, 340);
  g.fillStyle = f.ink;
  g.beginPath();
  g.roundRect(512 - tw / 2, 408, tw, 44, 22);
  g.fill();
  g.fillStyle = f.bg;
  g.textBaseline = "middle";
  g.fillText(label, 512, 431, tw - 30);
  g.textBaseline = "alphabetic";
  g.fillStyle = f.ink;
  g.font = `700 14px ${MONO}`;
  setSpacing(g, 2);
  g.fillText(`330 ML · ${f.kcal} KCAL`, 512, 474);

  // back (draw at both seam edges)
  [0, 1024].forEach((cx) => {
    g.fillStyle = f.ink;
    g.fillRect(cx - 150, 70, 300, 360);
    g.fillStyle = f.bg;
    g.textAlign = "center";
    g.font = `900 30px ${DISPLAY}`;
    setSpacing(g, -1);
    g.fillText("FACTS", cx, 122);
    g.fillRect(cx - 120, 136, 240, 3);
    g.font = `700 17px ${MONO}`;
    setSpacing(g, 1);
    g.textAlign = "left";
    const rows: [string, string][] = [
      ["JUICE", `${f.juice}%`],
      ["SUGAR", `${f.sugar} G`],
      ["ENERGY", `${f.kcal} KCAL`],
      ["FIZZ", `${f.fizz}/5`],
      ["ACID", `${f.acidity}/5`],
    ];
    rows.forEach(([a, b], i) => {
      g.textAlign = "left";
      g.fillText(a, cx - 120, 176 + i * 38);
      g.textAlign = "right";
      g.fillText(b, cx + 120, 176 + i * 38);
    });
    g.textAlign = "center";
    g.font = `700 13px ${MONO}`;
    g.fillText("LOUD ON FLAVOR. QUIET ON SUGAR.", cx, 400);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.offset.x = 0.5;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/* ---------- model ---------- */
const R = 0.72;
const H = 2.3;

function Can({
  flavorId,
  drag,
  mode,
  autoRotate,
  reduce,
  quality,
  onFrame,
}: {
  flavorId: FlavorId;
  drag: MutableRefObject<DragState>;
  mode: "hero" | "element";
  autoRotate: boolean;
  reduce: boolean;
  quality: number;
  onFrame: () => void;
}) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const [shown, setShown] = useState<FlavorId>(flavorId);
  const swap = useRef({ spin: 0, target: 0, pop: 0, first: true });
  const framed = useRef(false);

  // swap with spin
  useEffect(() => {
    if (shown === flavorId) return;
    if (reduce) {
      setShown(flavorId);
      return;
    }
    swap.current.target += Math.PI * 2;
    swap.current.pop = 1;
    const t = setTimeout(() => setShown(flavorId), 260);
    return () => clearTimeout(t);
  }, [flavorId, shown, reduce]);

  const tex = useMemo(() => makeLabel(FLAVOR_MAP[shown], quality), [shown, quality]);

  const alu = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dfe3e8", metalness: 1, roughness: 0.26, side: THREE.DoubleSide }), []);
  const topGeo = useMemo(() => {
    const p: [number, number][] = [
      [R, H / 2],
      [R * 0.975, H / 2 + 0.05],
      [R * 0.9, H / 2 + 0.11],
      [R * 0.8, H / 2 + 0.16],
      [R * 0.75, H / 2 + 0.19],
      [R * 0.77, H / 2 + 0.215],
      [R * 0.79, H / 2 + 0.235],
      [R * 0.76, H / 2 + 0.25],
      [R * 0.7, H / 2 + 0.235],
      [R * 0.68, H / 2 + 0.2],
      [R * 0.66, H / 2 + 0.185],
      [0, H / 2 + 0.185],
    ];
    return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  }, []);
  const botGeo = useMemo(() => {
    const p: [number, number][] = [
      [R, -H / 2],
      [R * 0.97, -H / 2 - 0.03],
      [R * 0.88, -H / 2 - 0.06],
      [R * 0.8, -H / 2 - 0.03],
      [R * 0.78, -H / 2 + 0.06],
      [R * 0.5, -H / 2 + 0.12],
      [0, -H / 2 + 0.14],
    ];
    return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  }, []);

  useFrame((state, dt) => {
    const d = drag.current;
    const o = outer.current;
    const n = inner.current;
    if (!o || !n) return;
    if (!framed.current) {
      framed.current = true;
      onFrame();
    }
    if (!d.dragging) {
      d.rot += d.vel;
      d.vel *= 0.93;
      if (autoRotate && !reduce) d.rot += dt * 0.55;
    }
    const sw = swap.current;
    sw.spin = THREE.MathUtils.damp(sw.spin, sw.target, 3.2, dt);
    sw.pop = THREE.MathUtils.damp(sw.pop, 0, 4, dt);

    let p: number;
    if (mode === "hero") {
      p = THREE.MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1.4);
    } else {
      const r = state.gl.domElement.getBoundingClientRect();
      p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
    }
    // hero starts on the front label; the detail can faces front when it is in view
    const scrollRot = reduce
      ? 0
      : mode === "hero"
        ? p * Math.PI * 1.6
        : (p - 0.5) * Math.PI * 2;
    n.rotation.y = d.rot + sw.spin + scrollRot;
    const t = state.clock.elapsedTime;
    o.rotation.x = THREE.MathUtils.damp(o.rotation.x, reduce ? 0 : -d.py * 0.2 + 0.05, 4, dt);
    o.rotation.z = THREE.MathUtils.damp(o.rotation.z, reduce ? 0.12 : -d.px * 0.14 + 0.12 + Math.sin(sw.pop * 6) * 0.1, 4, dt);
    const baseY = mode === "hero" ? -THREE.MathUtils.clamp(p, 0, 1) * 1.3 : 0;
    o.position.y = baseY + (reduce ? 0 : Math.sin(t * 1.2) * 0.06) + sw.pop * 0.25;
    const sc = (mode === "hero" ? 1 - Math.min(p, 1) * 0.12 : 1) + sw.pop * 0.08;
    o.scale.setScalar(sc);
  });

  return (
    <group ref={outer}>
      <group ref={inner}>
        <mesh>
          <cylinderGeometry args={[R, R, H, 96, 1, true]} />
          <meshStandardMaterial map={tex} metalness={0.4} roughness={0.34} envMapIntensity={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={topGeo} material={alu} />
        <mesh geometry={botGeo} material={alu} />
        {/* pull tab */}
        <group position={[0, H / 2 + 0.2, 0.02]}>
          <mesh material={alu} position={[0, 0.005, 0.02]}>
            <boxGeometry args={[R * 0.78, 0.014, R * 0.34]} />
          </mesh>
          <mesh material={alu} position={[0, 0.005, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.05, 0.12, 24]} />
          </mesh>
          <mesh position={[0, 0.012, -0.05]}>
            <cylinderGeometry args={[0.05, 0.05, 0.01, 16]} />
            <meshStandardMaterial color="#8b9097" metalness={1} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function CanScene({
  flavorId,
  drag,
  mode,
  autoRotate,
  reduce,
  active,
  low,
  onFrame,
}: {
  flavorId: FlavorId;
  drag: MutableRefObject<DragState>;
  mode: "hero" | "element";
  autoRotate: boolean;
  reduce: boolean;
  active: boolean;
  low: boolean;
  onFrame: () => void;
}) {
  const [fontsOk, setFontsOk] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.all([
      document.fonts.load('900 100px "Unbounded"'),
      document.fonts.load('700 15px "Space Mono"'),
    ])
      .catch(() => {})
      .finally(() => alive && setFontsOk(true));
    return () => {
      alive = false;
    };
  }, []);
  if (!fontsOk) return null;
  return (
    <Canvas
      dpr={[1, low ? 1.25 : 2]}
      camera={{ position: [0, 0, 8.2], fov: 30 }}
      gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
      flat
      frameloop={active ? "always" : "never"}
      style={{ position: "absolute", inset: 0 }}
      aria-label="Interactive 3D soda can. Drag to spin."
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, -1, 3]} intensity={0.5} color="#ffffff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3.2} position={[-4, 2, 3]} scale={[3, 7, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.4} position={[4, 1, 2]} scale={[2, 6, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.6} position={[0, 5, -2]} scale={[8, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.8} position={[0, -4, 3]} scale={[8, 2, 1]} color="#ffffff" />
      </Environment>
      <Can flavorId={flavorId} drag={drag} mode={mode} autoRotate={autoRotate} reduce={reduce} quality={low ? 1 : 1.5} onFrame={onFrame} />
    </Canvas>
  );
}
