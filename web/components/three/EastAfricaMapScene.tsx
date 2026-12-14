"use client";

/**
 * Stylised, extruded map of the five countries in Base Aurum's network, with
 * glowing nodes for HQ, leaching sites and sourcing regions. Completed sites
 * are solid gold, sites in development are hollow rings, sourcing regions are
 * small green dots. Hover / tap a node for its card; the list beside the map
 * drives the same selection for keyboard and screen-reader users.
 */

import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html, PerformanceMonitor } from "@react-three/drei";
import { COUNTRIES, SITES, STATUS_LABEL, type Site } from "@/content/sites";
import type { Quality } from "./capability";

// Simple equirectangular projection centred on the region.
const LON0 = 31.5;
const LAT0 = 4.5;
const K = 0.24;
const project = (lon: number, lat: number): [number, number] => [(lon - LON0) * K, -(lat - LAT0) * K];
const DEPTH = 0.16;

function Country({ ring, highlight }: { ring: [number, number][]; highlight: boolean }) {
  const { geo, edges } = useMemo(() => {
    const shape = new THREE.Shape();
    ring.forEach(([lon, lat], i) => {
      const [x, z] = project(lon, lat);
      // Shapes live in the XY plane; we rotate the mesh so Y becomes -Z.
      if (i === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 1,
    });
    const edges = new THREE.EdgesGeometry(geo, 30);
    return { geo, edges };
  }, [ring]);
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={highlight ? "#2a2620" : "#1a1a1c"} roughness={0.7} metalness={0.15} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#c6a15b" transparent opacity={highlight ? 0.7 : 0.35} />
      </lineSegments>
    </group>
  );
}

function Node({
  site,
  selected,
  onSelect,
}: {
  site: Site;
  selected: boolean;
  onSelect: (id: string | null) => void;
}) {
  const [x, z] = project(site.lon, site.lat);
  const y = DEPTH + 0.03;
  const halo = useRef<THREE.Mesh>(null);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!halo.current) return;
    const t = state.clock.elapsedTime + phase;
    const s = 1 + ((t * 0.6) % 1) * 1.6;
    halo.current.scale.setScalar(s);
    (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - ((t * 0.6) % 1));
  });

  const isSite = site.status === "completed" || site.status === "hq";
  const isDev = site.status === "development";
  const base = site.status === "sourcing" ? 0.045 : 0.075;
  const r = selected ? base * 1.5 : base;

  const enter = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    onSelect(site.id);
  };
  const leave = () => {
    document.body.style.cursor = "";
  };

  return (
    <group position={[x, y, z]}>
      {/* a generous invisible hit area, easier to tap on phones */}
      <mesh
        onPointerOver={enter}
        onPointerOut={leave}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(site.id);
        }}
      >
        <sphereGeometry args={[0.22, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {isDev ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r * 0.7, r, 32]} />
          <meshBasicMaterial color="#e8cf8f" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ) : (
        <mesh>
          <sphereGeometry args={[r, 20, 20]} />
          <meshBasicMaterial color={site.status === "sourcing" ? "#b9b2a4" : "#ffd27a"} toneMapped={false} />
        </mesh>
      )}

      {isSite && (
        <>
          <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 1.2, r * 1.45, 40]} />
            <meshBasicMaterial color="#e8cf8f" transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          {/* light beam */}
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.7, 6]} />
            <meshBasicMaterial color="#e8cf8f" transparent opacity={0.55} />
          </mesh>
        </>
      )}

      {selected && (
        <Html position={[0, 0.1, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="map-card" role="status">
            <b>{site.name}</b>
            <span>{site.country}</span>
            <div>
              <span className={`badge ${site.status === "completed" || site.status === "hq" ? "done" : "dev"}`}>
                {STATUS_LABEL[site.status]}
              </span>
            </div>
            <span>{site.line}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

/** Gentle orbit with a cursor tilt; frames the map for wide or tall boxes. */
function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = group.current!;
    const { pointer, viewport, camera } = state;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.x * 0.18 + Math.sin(state.clock.elapsedTime * 0.15) * 0.05, 0.04);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pointer.y * 0.06, 0.04);
    const tall = viewport.aspect < 1;
    // Frame Kenya, Uganda and Tanzania; Sudan and DR Congo run off the edges.
    camera.position.set(0.7, tall ? 6.6 : 5.4, tall ? 6.6 : 5.6);
    camera.lookAt(0.7, 0, 1.1);
  });
  return <group ref={group}>{children}</group>;
}

export default function EastAfricaMapScene({
  selected,
  onSelect,
  quality,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
  quality: Quality;
}) {
  const [dpr, setDpr] = useState(quality === "high" ? 1.75 : 1.25);
  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 7.2, 5.4], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => onSelect(null)}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 5]} intensity={1.3} color="#fff1d6" />
      <directionalLight position={[-6, 3, -4]} intensity={0.5} color="#8a7a5c" />
      <Rig>
        {COUNTRIES.map((c) => (
          <Country
            key={c.name}
            ring={c.ring}
            highlight={c.name === "Kenya" || SITES.some((s) => s.id === selected && s.country === c.name)}
          />
        ))}
        {SITES.map((s) => (
          <Node key={s.id} site={s} selected={selected === s.id} onSelect={onSelect} />
        ))}
      </Rig>
    </Canvas>
  );
}
