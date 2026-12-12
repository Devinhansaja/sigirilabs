"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** Small seeded PRNG (mulberry32) — deterministic, so rendering stays pure. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Subtle floating gold dust rendered with Three.js / React Three Fiber.
 * A real-time 3D point field with depth parallax (the only real-time 3D in the
 * site — the architectural scenes are pre-rendered video sequences).
 * Loaded dynamically, only on capable desktop devices, only while in view.
 */
function Dust({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const random = rng(1977);
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (random() - 0.5) * 14;
      positions[i * 3 + 1] = (random() - 0.5) * 8;
      positions[i * 3 + 2] = (random() - 0.5) * 6;
      speeds[i] = 0.04 + random() * 0.12;
    }
    return { positions, speeds };
  }, [count]);

  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(184,140,81,1)");
    grd.addColorStop(0.4, "rgba(184,140,81,.45)");
    grd.addColorStop(1, "rgba(184,140,81,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame((state, delta) => {
    const p = points.current;
    if (!p) return;
    const arr = p.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * delta;
      arr[i * 3] += Math.sin(state.clock.elapsedTime * 0.3 + i) * 0.0015;
      if (arr[i * 3 + 1] > 4) arr[i * 3 + 1] = -4;
    }
    p.geometry.attributes.position.needsUpdate = true;
    // Gentle parallax with the pointer.
    p.rotation.y += (state.pointer.x * 0.08 - p.rotation.y) * 0.03;
    p.rotation.x += (-state.pointer.y * 0.05 - p.rotation.x) * 0.03;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} map={texture} transparent depthWrite={false} sizeAttenuation opacity={0.85} />
    </points>
  );
}

export default function GoldDust({ count = 200 }: { count?: number }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 50 }}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <Dust count={count} />
    </Canvas>
  );
}
