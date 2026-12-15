"use client";

// A single hero object on a transparent canvas: a stamped gold bar, or a
// piece of gold-bearing ore. It turns slowly and leans toward the pointer.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";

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

function stampTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 448;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#fff";
  g.fillStyle = "#fff";
  g.lineWidth = 10;
  g.strokeRect(34, 34, c.width - 68, c.height - 68);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "600 112px Georgia, 'Times New Roman', serif";
  g.fillText("BASE AURUM", c.width / 2, 178);
  g.font = "500 54px 'Helvetica Neue', Arial, sans-serif";
  g.fillText("FINE GOLD  ·  Au", c.width / 2, 286);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

function Bar() {
  const group = useRef<THREE.Group>(null);
  const stamp = useMemo(stampTexture, []);
  useFrame((state, dt) => {
    const g = group.current!;
    const t = state.clock.elapsedTime;
    const ty = -0.35 + Math.sin(t * 0.35) * 0.16 + pointer.x * 0.3;
    const tx = 0.5 + pointer.y * 0.16;
    g.rotation.y += (ty - g.rotation.y) * Math.min(1, dt * 2.5);
    g.rotation.x += (tx - g.rotation.x) * Math.min(1, dt * 2.5);
    g.rotation.z = -0.5;
    g.position.y = Math.sin(t * 0.9) * 0.05;
  });
  return (
    <group ref={group} scale={1.35}>
      <RoundedBox args={[2.6, 0.62, 1.2]} radius={0.09} smoothness={5}>
        <meshStandardMaterial color="#f0b84a" metalness={1} roughness={0.2} envMapIntensity={1.7} />
      </RoundedBox>
      <mesh position={[0, 0.311, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 0.96]} />
        <meshStandardMaterial
          color="#7a5414"
          metalness={1}
          roughness={0.45}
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
      camera={{ position: [0, 0, 6], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} color="#fff3dc" />
      <directionalLight position={[-4, -2, 2]} intensity={0.5} color="#c9b48a" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#cdbb93"]} />
        <Lightformer form="rect" intensity={3.2} color="#fff6e4" position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#f3c46c" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#2a2620" position={[5, 0, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="circle" intensity={2.4} color="#ffffff" position={[2, 3, -4]} scale={2} />
      </Environment>
      {kind === "bar" ? <Bar /> : <Ore />}
    </Canvas>
  );
}
