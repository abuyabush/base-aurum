"use client";

/**
 * "From Pit to Bar": one continuous scene driven by scroll progress (0..1).
 *
 *   0.00  a stamped doré bar turns slowly over the stage (hero)
 *   0.10  the bar melts away and raw ore chunks settle in
 *   0.31  the ore shatters into a fine particle field   (crush & mill)
 *   0.58  the particles swirl through a leach tank       (leach)
 *   0.74  they coalesce and glow molten                  (carbon & smelt)
 *   0.90  the finished bar re-forms and cools            (certified bar)
 *
 * Nothing here loads a remote asset: the bar, ore and lighting are all
 * procedural, so the scene works offline and costs one JS chunk.
 */

import { useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { dustSprite, type Quality } from "./capability";

type Progress = MutableRefObject<number>;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const hash3 = (x: number, y: number, z: number) => {
  const h = Math.sin(Math.round(x * 997) * 12.9898 + Math.round(y * 997) * 78.233 + Math.round(z * 997) * 37.719) * 43758.5453;
  return h - Math.floor(h);
};

/* ---------------- ore ---------------- */

const ROCKS: { p: [number, number, number]; r: number }[] = [
  { p: [-1.1, 0.05, 0.2], r: 0.62 },
  { p: [0.45, -0.15, 0.5], r: 0.7 },
  { p: [1.3, 0.3, -0.4], r: 0.5 },
  { p: [-0.25, 0.55, -0.6], r: 0.45 },
  { p: [-1.7, -0.35, -0.55], r: 0.38 },
  { p: [0.15, -0.45, -0.35], r: 0.42 },
];

function rockGeometry(r: number, seed: number) {
  const g = new THREE.IcosahedronGeometry(r, 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = hash3(v.x + seed, v.y, v.z);
    const d = 1 + (n - 0.5) * 0.32 + 0.1 * Math.sin(v.x * 4 + seed) * Math.cos(v.z * 5);
    v.multiplyScalar(d * (v.y < 0 ? 0.82 : 1));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  // Mostly dark rock, with the odd face of gold-bearing quartz.
  const rand = seeded(seed * 101 + 3);
  const colors = new Float32Array(pos.count * 3);
  const dark = new THREE.Color();
  const gold = new THREE.Color("#b8902f");
  for (let f = 0; f < pos.count / 3; f++) {
    const isGold = rand() > 0.9;
    dark.setHSL(0.09, 0.12 + rand() * 0.08, 0.17 + rand() * 0.08);
    const c = isGold ? gold : dark;
    for (let k = 0; k < 3; k++) c.toArray(colors, (f * 3 + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

function Ore({ progress }: { progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const geos = useMemo(() => ROCKS.map((r, i) => rockGeometry(r.r, i + 1)), []);
  useFrame((_, dt) => {
    const p = progress.current;
    const s = smooth(0.08, 0.17, p) * (1 - smooth(0.29, 0.34, p));
    const g = group.current!;
    g.visible = s > 0.002;
    g.scale.setScalar(Math.max(s, 0.001));
    g.rotation.y += dt * 0.12;
  });
  return (
    <group ref={group}>
      {ROCKS.map((r, i) => (
        <mesh key={i} geometry={geos[i]} position={r.p} rotation={[i, i * 2, 0]}>
          <meshStandardMaterial vertexColors flatShading roughness={0.85} metalness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------- the bar ---------------- */

function stampTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 448;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#fff";
  g.fillStyle = "#fff";
  g.lineWidth = 12;
  g.strokeRect(30, 30, c.width - 60, c.height - 60);
  g.lineWidth = 4;
  g.strokeRect(54, 54, c.width - 108, c.height - 108);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 118px 'Helvetica Neue', Arial, sans-serif";
  g.fillText("BASE AURUM", c.width / 2, 170);
  g.font = "600 64px 'Helvetica Neue', Arial, sans-serif";
  g.fillText("Au  ·  999.9 FINE GOLD", c.width / 2, 270);
  g.font = "500 40px 'Helvetica Neue', Arial, sans-serif";
  g.fillText("NAIROBI  ·  KENYA", c.width / 2, 345);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

function Bar({ progress }: { progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const stamp = useMemo(stampTexture, []);
  useFrame((state) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const vis = 1 - smooth(0.05, 0.14, p) + smooth(0.86, 0.95, p);
    const g = group.current!;
    g.visible = vis > 0.002;
    // The bar is the hero: shown large up top, a touch smaller at the finale.
    const s = Math.max(vis, 0.001) * (p < 0.5 ? 1.32 : 1.2);
    g.scale.set(s, s, s);
    // Hero: a slow turn. Finale: a calmer, hero-angle settle.
    const spin = p < 0.5 ? t * 0.35 : -0.5 + Math.sin(t * 0.4) * 0.25;
    g.rotation.set(0.42 + Math.sin(t * 0.5) * 0.04, spin, -0.08);
    g.position.y = Math.sin(t * 0.8) * 0.06;
    // Re-formed bar glows hot, then cools to metal.
    const heat = smooth(0.84, 0.9, p) * (1 - smooth(0.92, 1, p));
    mat.current!.emissiveIntensity = heat * 1.8;
  });
  return (
    <group ref={group}>
      <RoundedBox args={[2.6, 0.55, 1.2]} radius={0.08} smoothness={4}>
        <meshStandardMaterial
          ref={mat}
          color="#d6a742"
          metalness={1}
          roughness={0.2}
          emissive="#ff6a14"
          emissiveIntensity={0}
          envMapIntensity={1.25}
        />
      </RoundedBox>
      <mesh position={[0, 0.2765, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.25, 0.98]} />
        <meshStandardMaterial
          color="#6e4d12"
          metalness={1}
          roughness={0.5}
          alphaMap={stamp}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
    </group>
  );
}

/* ---------------- particles: ore → mill → leach → molten → bar ---------------- */

const KEYS = [0.31, 0.44, 0.58, 0.74, 0.9];
const KEY_COLORS = ["#8f7f5c", "#c4ad78", "#e6c46a", "#ffb24a", "#ffd27a"].map((c) => new THREE.Color(c));

function Journey({ progress, count }: { progress: Progress; count: number }) {
  const points = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const sprite = useMemo(() => new THREE.CanvasTexture(dustSprite()), []);

  const data = useMemo(() => {
    const r = seeded(7);
    const A = new Float32Array(count * 3); // inside the ore
    const B = new Float32Array(count * 3); // milled field
    const V = new Float32Array(count * 3); // vortex params: radius, angle, y
    const D = new Float32Array(count * 3); // molten blob
    const E = new Float32Array(count * 3); // bar volume
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const rock = ROCKS[i % ROCKS.length];
      const u = r() * Math.PI * 2;
      const w = Math.acos(2 * r() - 1);
      const rr = Math.cbrt(r()) * rock.r * 0.75;
      A[k] = rock.p[0] + rr * Math.sin(w) * Math.cos(u);
      A[k + 1] = rock.p[1] + rr * Math.cos(w);
      A[k + 2] = rock.p[2] + rr * Math.sin(w) * Math.sin(u);

      const ang = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 3.4;
      B[k] = Math.cos(ang) * rad;
      B[k + 1] = (r() - 0.5) * 0.5 - 0.25 + Math.sin(ang * 3) * 0.1;
      B[k + 2] = Math.sin(ang) * rad * 0.7;

      const y = (r() - 0.5) * 2.1;
      V[k] = (0.2 + r() * 1.25) * (0.55 + 0.45 * ((y + 1.05) / 2.1));
      V[k + 1] = r() * Math.PI * 2;
      V[k + 2] = y;

      const dr = Math.cbrt(r()) * 0.6;
      const du = r() * Math.PI * 2;
      const dw = Math.acos(2 * r() - 1);
      D[k] = dr * Math.sin(dw) * Math.cos(du) * 1.5;
      D[k + 1] = dr * Math.cos(dw) * 0.7;
      D[k + 2] = dr * Math.sin(dw) * Math.sin(du);

      E[k] = (r() - 0.5) * 2.5;
      E[k + 1] = (r() - 0.5) * 0.5;
      E[k + 2] = (r() - 0.5) * 1.1;
    }
    return { A, B, V, D, E, pos: new Float32Array(A) };
  }, [count]);

  const color = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const opacity = smooth(0.28, 0.33, p) * (1 - smooth(0.9, 0.97, p));
    const pts = points.current!;
    pts.visible = opacity > 0.002;
    if (!pts.visible) return;

    // Which two keyframes are we between?
    let seg = 0;
    while (seg < KEYS.length - 2 && p > KEYS[seg + 1]) seg++;
    const local = smooth(KEYS[seg], KEYS[seg + 1], p);

    const { A, B, V, D, E, pos } = data;
    const src = (key: number, i: number, out: number[]) => {
      const k = i * 3;
      switch (key) {
        case 0:
          out[0] = A[k]; out[1] = A[k + 1]; out[2] = A[k + 2];
          return;
        case 1: {
          const a = t * 0.08;
          const c = Math.cos(a), s = Math.sin(a);
          out[0] = B[k] * c - B[k + 2] * s;
          out[1] = B[k + 1] + Math.sin(t * 1.3 + i) * 0.03;
          out[2] = B[k] * s + B[k + 2] * c;
          return;
        }
        case 2: {
          const rad = V[k];
          const ang = V[k + 1] + t * (1.1 / (rad + 0.25));
          out[0] = Math.cos(ang) * rad;
          out[1] = V[k + 2] + Math.sin(t * 0.7 + i * 0.1) * 0.05;
          out[2] = Math.sin(ang) * rad;
          return;
        }
        case 3: {
          const boil = 1 + Math.sin(t * 3 + i * 0.37) * 0.06;
          out[0] = D[k] * boil; out[1] = D[k + 1] * boil; out[2] = D[k + 2] * boil;
          return;
        }
        default:
          out[0] = E[k]; out[1] = E[k + 1]; out[2] = E[k + 2];
      }
    };

    const a = [0, 0, 0];
    const b = [0, 0, 0];
    const from = p <= KEYS[0] ? 0 : seg;
    const to = p <= KEYS[0] ? 0 : seg + 1;
    for (let i = 0; i < count; i++) {
      src(from, i, a);
      src(to, i, b);
      const k = i * 3;
      pos[k] = lerp(a[0], b[0], local);
      pos[k + 1] = lerp(a[1], b[1], local);
      pos[k + 2] = lerp(a[2], b[2], local);
    }
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    attr.needsUpdate = true;

    color.copy(KEY_COLORS[from]).lerp(KEY_COLORS[to], local);
    const m = mat.current!;
    m.color.copy(color);
    m.opacity = opacity;
    const hot = smooth(0.66, 0.74, p) * (1 - smooth(0.82, 0.9, p));
    m.size = 0.045 + hot * 0.035;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={mat}
        size={0.035}
        map={sprite}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** Thin gold rings that sketch the leach tank while the vortex runs. */
function LeachTank({ progress }: { progress: Progress }) {
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.MeshBasicMaterial[]>([]);
  useFrame((_, dt) => {
    const p = progress.current;
    const vis = smooth(0.48, 0.56, p) * (1 - smooth(0.64, 0.7, p));
    group.current!.visible = vis > 0.002;
    group.current!.rotation.y += dt * 0.2;
    mats.current.forEach((m) => (m.opacity = vis * 0.45));
  });
  const ys = [-1.05, -0.35, 0.35, 1.05];
  return (
    <group ref={group}>
      {ys.map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55 - (i === 0 ? 0.3 : 0), 0.006, 6, 96]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            color="#d8c49c"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Ambient gold-dust motes drifting upward through the whole journey. */
function Motes({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const sprite = useMemo(() => new THREE.CanvasTexture(dustSprite()), []);
  const pos = useMemo(() => {
    const r = seeded(99);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (r() - 0.5) * 14;
      a[i * 3 + 1] = (r() - 0.5) * 8;
      a[i * 3 + 2] = (r() - 0.5) * 6 - 1;
    }
    return a;
  }, [count]);
  useFrame((state, dt) => {
    const attr = points.current!.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      arr[k + 1] += dt * (0.05 + (i % 7) * 0.01);
      arr[k] += Math.sin(t * 0.3 + i) * dt * 0.02;
      if (arr[k + 1] > 4) arr[k + 1] = -4;
    }
    attr.needsUpdate = true;
  });
  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        map={sprite}
        color="#d8c49c"
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Frames the action: right of the hero copy on desktop, below it on phones. */
function Rig({ progress, children }: { progress: Progress; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const p = progress.current;
    const { pointer, viewport, camera } = state;
    const narrow = viewport.aspect < 0.9;
    const g = group.current!;
    const intoJourney = smooth(0.06, 0.16, p);
    const x = narrow ? 0 : lerp(1.75, 1.1, intoJourney);
    const y = narrow ? lerp(1.35, 0.55, intoJourney) : 0.05;
    const s = narrow ? Math.min(0.72, Math.max(0.42, viewport.aspect * 1.05)) : Math.min(1, Math.max(0.72, viewport.aspect / 1.75));
    g.position.x = lerp(g.position.x, x, 0.08);
    g.position.y = lerp(g.position.y, y, 0.08);
    g.scale.setScalar(lerp(g.scale.x, s, 0.08));
    // Subtle response to the cursor (or the finger, on touch).
    g.rotation.y = lerp(g.rotation.y, pointer.x * 0.25, 0.05);
    g.rotation.x = lerp(g.rotation.x, -pointer.y * 0.12, 0.05);
    camera.position.z = 6.4 - 0.9 * smooth(0.6, 0.8, p) + 0.5 * smooth(0.86, 1, p);
    camera.lookAt(0, 0, 0);
  });
  return <group ref={group}>{children}</group>;
}

export default function PitToBarScene({
  progress,
  quality,
  active,
}: {
  progress: Progress;
  quality: Quality;
  active: boolean;
}) {
  const high = quality === "high";
  const [dpr, setDpr] = useState<number>(high ? 1.75 : 1.25);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.4, 6.4], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff1d6" />
      <directionalLight position={[-4, -2, -3]} intensity={0.4} color="#6f9c86" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff4dc" position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#f0c26a" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1} color="#2f6b54" position={[5, 0, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="circle" intensity={2} color="#ffffff" position={[2, 3, -4]} scale={2} />
      </Environment>
      <Rig progress={progress}>
        <Bar progress={progress} />
        <Ore progress={progress} />
        <Journey progress={progress} count={high ? 3200 : 1300} />
        <LeachTank progress={progress} />
      </Rig>
      <Motes count={high ? 260 : 110} />
      {high && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.82} luminanceSmoothing={0.2} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
