"use client";

// A single hero object on a transparent canvas: a stamped gold bar, or a
// piece of gold-bearing ore. It turns slowly and leans toward the pointer.

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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

/* ---------------- ore specimen ---------------- */

// Gold-bearing quartz, as it comes out of the Migori reefs: milky quartz
// broken along flat fracture faces, stained with iron oxide, with raised
// veins and nuggets of native gold.

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lattice = (x: number, y: number, z: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
};

function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (i: number, j: number, k: number) => lattice(xi + i, yi + j, zi + k);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w
  );
}

function fbm(x: number, y: number, z: number, oct = 4) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let o = 0; o < oct; o++) {
    sum += a * noise3(x * f, y * f, z * f);
    norm += a;
    a *= 0.5;
    f *= 2.03;
  }
  return sum / norm;
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function oreGeometry() {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 70);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const pos = g.attributes.position as THREE.BufferAttribute;

  // Fracture planes: flat broken faces are what make a rock read as rock.
  const rand = rng(7);
  const planes = Array.from({ length: 9 }, () => {
    const n = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
    return { n, o: 0.62 + rand() * 0.22 };
  });

  const colors = new Float32Array(pos.count * 3);
  const goldness = new Float32Array(pos.count);
  const v = new THREE.Vector3();
  const quartz = new THREE.Color();
  const rust = new THREE.Color("#8d5a2b");
  const gold = new THREE.Color("#ffcf73");
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const d = v.clone();
    // overall lumpy, slightly flattened shape
    v.multiplyScalar(0.86 + 0.32 * fbm(d.x * 1.3 + 5, d.y * 1.3, d.z * 1.3, 3));
    v.set(v.x * 1.18, v.y * 0.84, v.z * 0.98);
    for (const p of planes) {
      const k = v.dot(p.n) - p.o;
      if (k > 0) v.addScaledVector(p.n, -k * 0.94);
    }

    // gold: thin veins along a warped noise isoline, plus a few nuggets
    const wx = d.x * 2.1 + fbm(d.y * 3, d.z * 3, d.x * 3) * 1.4;
    const vein = 1 - smooth(0.018, 0.06, Math.abs(fbm(wx, d.y * 2.1, d.z * 2.1, 3) - 0.5));
    const nug = smooth(0.74, 0.8, fbm(d.x * 4 + 11, d.y * 4, d.z * 4, 2));
    const au = Math.min(1, vein * smooth(0.35, 0.6, fbm(d.x * 1.5 + 3, d.y * 1.5, d.z * 1.5, 2)) + nug);

    // surface grain, with gold standing slightly proud of the quartz
    const grain = fbm(d.x * 9, d.y * 9, d.z * 9, 4);
    v.multiplyScalar(1 + (grain - 0.5) * 0.05 + au * 0.018);
    pos.setXYZ(i, v.x, v.y, v.z);

    // milky quartz with grey translucency and iron-oxide staining
    const milk = fbm(d.x * 3 + 20, d.y * 3, d.z * 3, 4);
    quartz.setRGB(0.42 + milk * 0.36, 0.41 + milk * 0.35, 0.4 + milk * 0.33);
    const stain = smooth(0.44, 0.66, fbm(d.x * 2.4 + 40, d.y * 2.4, d.z * 2.4, 4));
    c.copy(quartz).lerp(rust, stain * 0.9);
    // a little darkness right beside the gold, where sulphides sit
    c.multiplyScalar(1 - 0.35 * smooth(0, 1, vein) * (1 - au));
    c.lerp(gold, au);
    c.toArray(colors, i * 3);
    goldness[i] = au;
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.setAttribute("aGold", new THREE.BufferAttribute(goldness, 1));
  g.computeVertexNormals();
  return g;
}

// One material, two behaviours: quartz is a slightly glossy stone, the gold
// is polished metal. A per-vertex "aGold" value blends between them.
function oreMaterial() {
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 0,
    roughness: 0.48,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
    envMapIntensity: 1,
  });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGold;\nvarying float vGold;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGold = aGold;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGold;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, vGold);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1.0, vGold);");
  };
  return m;
}

function Ore() {
  const mesh = useRef<THREE.Mesh>(null);
  const geo = useMemo(oreGeometry, []);
  const mat = useMemo(oreMaterial, []);
  useFrame((state, dt) => {
    const m = mesh.current!;
    m.rotation.y += dt * 0.22;
    m.rotation.x += ((0.25 + pointer.y * 0.25) - m.rotation.x) * Math.min(1, dt * 2);
    m.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
  });
  return <mesh ref={mesh} geometry={geo} material={mat} scale={1.45} />;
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
      {kind === "ore" && (
        <>
          <hemisphereLight args={["#fff7ea", "#3a2e22", 0.55]} />
          <directionalLight position={[3, 4, 4]} intensity={2.1} color="#fff2dc" />
          <directionalLight position={[-4, 1, -2]} intensity={0.5} color="#d9c6a6" />
        </>
      )}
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
