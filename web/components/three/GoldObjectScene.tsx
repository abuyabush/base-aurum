"use client";

// A single hero object on a transparent canvas: a stamped gold bar, or a
// piece of gold-bearing ore. It turns slowly and leans toward the pointer.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

export type GoldKind = "bar" | "ore";

const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );
}

/* ---------------- cast bar ---------------- */

// A poured ingot: a tapered block (wider at the base, like a casting
// mould) with a narrow chamfer around the top face.
function castBarGeometry() {
  const rings: [number, number, number][] = [
    // [width, depth, y]
    [2.72, 1.26, -0.3],
    [2.3, 0.88, 0.268],
    [2.22, 0.8, 0.3],
  ];
  const corners = (w: number, d: number, y: number) => [
    new THREE.Vector3(-w / 2, y, -d / 2),
    new THREE.Vector3(w / 2, y, -d / 2),
    new THREE.Vector3(w / 2, y, d / 2),
    new THREE.Vector3(-w / 2, y, d / 2),
  ];
  const r = rings.map(([w, d, y]) => corners(w, d, y));
  const pos: number[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
    pos.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...d.toArray());
  };
  for (let k = 0; k < r.length - 1; k++) {
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(r[k][i], r[k + 1][i], r[k + 1][j], r[k][j]);
    }
  }
  const top = r[r.length - 1];
  quad(top[0], top[3], top[2], top[1]);
  const bot = r[0];
  quad(bot[0], bot[1], bot[2], bot[3]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// The stamp is pressed into the metal: a bump map for relief and a colour
// map that darkens the recesses slightly, as polishing does on real bars.
function stampMaps() {
  const draw = (bg: string, fg: string) => {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = 500;
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = fg;
    g.fillStyle = fg;
    g.lineWidth = 7;
    g.strokeRect(40, 40, c.width - 80, c.height - 80);
    g.lineWidth = 2;
    g.strokeRect(58, 58, c.width - 116, c.height - 116);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "500 132px 'Bodoni Moda', Didot, 'Bodoni 72', Georgia, serif";
    g.fillText("BASE AURUM", c.width / 2, 200);
    g.font = "600 46px 'Helvetica Neue', Arial, sans-serif";
    g.fillText("FINE GOLD   999.9   NAIROBI", c.width / 2, 318);
    g.font = "500 34px 'Helvetica Neue', Arial, sans-serif";
    g.fillText("1 KG", c.width / 2, 388);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    return t;
  };
  const bump = draw("#ffffff", "#000000");
  const color = draw("#ffffff", "#c9a16a");
  color.colorSpace = THREE.SRGBColorSpace;
  return { bump, color };
}

const GOLD = { color: "#ffd98c", metalness: 1, roughness: 0.13, envMapIntensity: 1 };

function Bar() {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(castBarGeometry, []);
  const maps = useMemo(stampMaps, []);
  useFrame((state, dt) => {
    const g = group.current!;
    const t = state.clock.elapsedTime;
    const ty = -0.28 + Math.sin(t * 0.3) * 0.12 + pointer.x * 0.22;
    const tx = 0.92 + pointer.y * 0.1;
    const k = Math.min(1, dt * 2.2);
    g.rotation.y += (ty - g.rotation.y) * k;
    g.rotation.x += (tx - g.rotation.x) * k;
    g.position.y = Math.sin(t * 0.8) * 0.04;
  });
  return (
    <group rotation={[0, 0, -0.52]}>
      <group ref={group} scale={1.05}>
        <mesh geometry={geo}>
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.3015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.1, 0.75]} />
          <meshPhysicalMaterial {...GOLD} map={maps.color} bumpMap={maps.bump} bumpScale={2.2} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

const hash3 = (x: number, y: number, z: number) => {
  const h = Math.sin(Math.round(x * 997) * 12.9898 + Math.round(y * 997) * 78.233 + Math.round(z * 997) * 37.719) * 43758.5453;
  return h - Math.floor(h);
};

function oreGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 4);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = hash3(v.x * 3, v.y * 3, v.z * 3);
    const d =
      1 +
      (n - 0.5) * 0.12 +
      0.16 * Math.sin(v.x * 3.1 + 1.3) * Math.cos(v.z * 2.7) +
      0.1 * Math.sin(v.y * 5.3 + v.x * 2.1);
    v.set(v.x * 1.15, v.y * 0.86, v.z);
    v.multiplyScalar(d);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  // Dark rock with veins of gold.
  const colors = new Float32Array(pos.count * 3);
  const rock = new THREE.Color();
  const gold = new THREE.Color("#d8a640");
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const vein = Math.abs(Math.sin(v.x * 4.2 + v.y * 6.1 + Math.sin(v.z * 3.3) * 1.6));
    const fleck = hash3(v.x * 7, v.y * 7, v.z * 7) > 0.93;
    if (vein < 0.12 || fleck) gold.toArray(colors, i * 3);
    else {
      rock.setHSL(0.08, 0.1, 0.13 + hash3(v.z, v.x, v.y) * 0.07);
      rock.toArray(colors, i * 3);
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g.toNonIndexed();
}

function Ore() {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useMemo(oreGeometry, []);
  useFrame((state, dt) => {
    const m = mesh.current!;
    m.rotation.y += dt * 0.25;
    m.rotation.x += ((0.3 + pointer.y * 0.25) - m.rotation.x) * Math.min(1, dt * 2);
    m.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.06;
  });
  return (
    <mesh ref={mesh} geometry={geo} scale={1.25}>
      <meshStandardMaterial vertexColors flatShading metalness={0.75} roughness={0.38} envMapIntensity={1.3} />
    </mesh>
  );
}

export default function GoldObjectScene({ kind, active }: { kind: GoldKind; active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 7], fov: 32 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.1} />
      {/* A dark studio. The face turned toward us mostly mirrors what is
          overhead, so the ceiling is a warm medium glow with one thin bright
          strip: a rich gold body with a single crisp highlight, and deep
          bronze on the sides. */}
      <Environment resolution={512} frames={1}>
        <color attach="background" args={["#1a1208"]} />
        {/* overhead: a big soft box plus close bands, so reflections shift
            across the flat top face the way they do on polished metal */}
        <Lightformer form="rect" intensity={0.5} color="#efe4d1" position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[16, 16, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#fff6e6" position={[0, 3, 1.6]} rotation-x={Math.PI / 2} scale={[14, 0.9, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#fbefdc" position={[0, 3, -0.6]} rotation-x={Math.PI / 2} scale={[14, 0.5, 1]} />
        <Lightformer form="rect" intensity={6} color="#ffffff" position={[-2.4, 3, 0.4]} rotation-x={Math.PI / 2} scale={[0.25, 14, 1]} />
        {/* front, key, fill and a warm floor bounce for the walls */}
        <Lightformer form="rect" intensity={0.5} color="#d8c7ab" position={[0, 0, 8]} scale={[14, 8, 1]} />
        <Lightformer form="rect" intensity={3} color="#fff6ea" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[0.5, 8, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#efe3cf" position={[6, 0, 1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#e8c48a" position={[0, -3, 3]} rotation-x={-Math.PI / 2.6} scale={[14, 3, 1]} />
      </Environment>
      {kind === "bar" ? <Bar /> : <Ore />}
    </Canvas>
  );
}
