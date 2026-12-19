"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import * as THREE from "three";

const COLS = 140;
const ROWS = 70;
const SPACING = 0.22;

/** A field of points moving like the open ocean: Aazhi means "ocean". */
function Waves({ color, animate }: { color: string; animate: boolean }) {
  const points = useRef<THREE.Points>(null);

  const { positions, base } = useMemo(() => {
    const positions = new Float32Array(COLS * ROWS * 3);
    const base = new Float32Array(COLS * ROWS * 2);
    let i = 0;
    for (let x = 0; x < COLS; x++) {
      for (let z = 0; z < ROWS; z++) {
        const px = (x - COLS / 2) * SPACING;
        const pz = (z - ROWS / 2) * SPACING;
        positions[i * 3] = px;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = pz;
        base[i * 2] = px;
        base[i * 2 + 1] = pz;
        i++;
      }
    }
    return { positions, base };
  }, []);

  const writeWaves = (t: number) => {
    const geom = points.current?.geometry;
    if (!geom) return;
    const arr = geom.attributes.position.array as Float32Array;
    for (let i = 0; i < COLS * ROWS; i++) {
      const x = base[i * 2];
      const z = base[i * 2 + 1];
      arr[i * 3 + 1] =
        Math.sin(x * 0.55 + t * 0.9) * 0.35 +
        Math.sin(z * 0.8 + t * 0.6) * 0.25 +
        Math.sin((x + z) * 0.3 + t * 0.4) * 0.2;
    }
    geom.attributes.position.needsUpdate = true;
  };

  useFrame(({ clock, pointer, camera }) => {
    writeWaves(animate ? clock.getElapsedTime() : 1.5);
    if (animate) {
      // Gentle parallax following the pointer
      camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.03;
      camera.position.y += (2.4 + pointer.y * 0.4 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.045} sizeAttenuation transparent opacity={0.85} />
    </points>
  );
}

export default function OceanScene() {
  const { resolvedTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const color = resolvedTheme === "dark" ? "#22d3ee" : "#0e7490";

  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.4, 7], fov: 55 }}
      frameloop={reduceMotion ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <fog attach="fog" args={[resolvedTheme === "dark" ? "#07162b" : "#f4f8fa", 4, 14]} />
      <Waves color={color} animate={!reduceMotion} />
    </Canvas>
  );
}
