import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingMode } from '../types/cinema';
import { ROW_LABELS } from '../data/seats';

interface AuditoriumShellProps {
  acousticMap: THREE.CanvasTexture;
  acousticBump: THREE.CanvasTexture;
  scallopMap: THREE.CanvasTexture;
  marbleMap: THREE.CanvasTexture;
  carpetMap: THREE.CanvasTexture;
  lightingMode: LightingMode;
  ecoMode: boolean;
}

function getStairSlopeY(z: number): number {
  const rowFloat = (z + 1.6) / 2.02;
  return 0.24 + rowFloat * 0.56;
}

/**
 * Symmetrical warm architectural cinema shell directly mirroring the ascenta.studio video:
 * - Matte warm taupe/espresso plaster bays divided by crisp vertical pilasters
 * - 5 BRIGHT PARABOLIC WALL-WASH SPOTLIGHT SCALLOPS on each side wall (00:00, 00:07, 00:14, 00:25!)
 * - Clean stepped aisles with subtle warm LED riser strips & slim sloped brass/cream handrails
 * - ZERO cheap blue or neon crossed sticks!
 */
export const AuditoriumShell: React.FC<AuditoriumShellProps> = ({
  acousticMap,
  acousticBump,
  scallopMap,
  marbleMap,
  carpetMap,
  lightingMode,
}) => {
  const scallopMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const bulbMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const wallMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const wallColorDim = useMemo(() => new THREE.Color('#2c2623'), []);
  const wallColorOn = useMemo(() => new THREE.Color('#a39386'), []);
  const wallColorMovie = useMemo(() => new THREE.Color('#1a1615'), []);

  // Exact stair-aligned sloped handrail metrics
  const railLength = useMemo(() => {
    const dz = 13.8 - -5.0;
    const dy = getStairSlopeY(13.8) - getStairSlopeY(-5.0);
    return Math.hypot(dz, dy);
  }, []);

  const railAngleX = useMemo(() => {
    const dz = 13.8 - -5.0;
    const dy = getStairSlopeY(13.8) - getStairSlopeY(-5.0);
    return -Math.atan2(dy, dz);
  }, []);

  const railMidZ = (-5.0 + 13.8) / 2;
  const railMidBaseY = (getStairSlopeY(-5.0) + getStairSlopeY(13.8)) / 2;

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 3.5);
    if (scallopMatRef.current) {
      const target = lightingMode === 'on' ? 0.62 : lightingMode === 'dim' ? 0.92 : 0.08;
      scallopMatRef.current.opacity = THREE.MathUtils.lerp(
        scallopMatRef.current.opacity,
        target,
        k
      );
    }
    if (bulbMatRef.current) {
      const target = lightingMode === 'on' ? 1.0 : lightingMode === 'dim' ? 1.0 : 0.12;
      const cur = bulbMatRef.current.color.r;
      const next = THREE.MathUtils.lerp(cur, target, k);
      bulbMatRef.current.color.setRGB(next, next * 0.94, next * 0.8);
    }
    if (wallMatRef.current) {
      const targetColor =
        lightingMode === 'on'
          ? wallColorOn
          : lightingMode === 'dim'
          ? wallColorDim
          : wallColorMovie;
      wallMatRef.current.color.lerp(targetColor, k);
    }
  });

  // 5 dramatic scalloped wall-wash spotlights matching video frames 00:00, 00:14, 00:17, 00:25!
  const spotZs = [-5.2, -0.8, 3.6, 8.0, 12.4];

  return (
    <group>
      {/* Base floor */}
      <mesh position={[0, -0.05, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 32]} />
        <meshStandardMaterial color="#181413" roughness={0.85} metalness={0.08} />
      </mesh>

      {/* Stepped stadium terraces — clean non-overlapping decks (ZERO z-fighting!) */}
      {ROW_LABELS.map((label, r) => {
        const z = -1.6 + r * 2.02;
        const y = 0.24 + r * 0.56;
        const height = y + 0.05;
        return (
          <group key={label}>
            {/* Row carpet deck (strictly spans center seat width, top exact at y) */}
            <mesh position={[0, height / 2 - 0.05, z + 0.08]} receiveShadow>
              <boxGeometry args={[17.8, height, 2.02]} />
              <meshStandardMaterial map={carpetMap} roughness={0.86} metalness={0.04} />
            </mesh>
            {/* Central left/right aisle stone tread plates lifted cleanly ABOVE carpet deck */}
            <mesh position={[-3.78, y + 0.011, z - 0.8]} receiveShadow>
              <boxGeometry args={[1.12, 0.022, 0.26]} />
              <meshStandardMaterial map={marbleMap} roughness={0.48} metalness={0.18} />
            </mesh>
            <mesh position={[3.78, y + 0.011, z - 0.8]} receiveShadow>
              <boxGeometry args={[1.12, 0.022, 0.26]} />
              <meshStandardMaterial map={marbleMap} roughness={0.48} metalness={0.18} />
            </mesh>
            {/* Subtle warm champagne step-edge LED guide sitting flush in front of riser */}
            <mesh position={[-3.78, y - 0.01, z - 0.94]}>
              <boxGeometry args={[1.08, 0.026, 0.024]} />
              <meshBasicMaterial
                color={lightingMode === 'movie' ? '#4a3d25' : '#f5dfa6'}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[3.78, y - 0.01, z - 0.94]}>
              <boxGeometry args={[1.08, 0.026, 0.024]} />
              <meshBasicMaterial
                color={lightingMode === 'movie' ? '#4a3d25' : '#f5dfa6'}
                toneMapped={false}
              />
            </mesh>
            {/* Outer stepped terrazzo stairs (separated cleanly outside x=±8.9 so zero overlap with carpet!) */}
            <mesh position={[-10.05, height / 2 - 0.05, z + 0.08]} receiveShadow>
              <boxGeometry args={[2.3, height, 2.02]} />
              <meshStandardMaterial map={marbleMap} roughness={0.42} metalness={0.16} />
            </mesh>
            <mesh position={[10.05, height / 2 - 0.05, z + 0.08]} receiveShadow>
              <boxGeometry args={[2.3, height, 2.02]} />
              <meshStandardMaterial map={marbleMap} roughness={0.42} metalness={0.16} />
            </mesh>
          </group>
        );
      })}

      {/* Shared matte architectural wall material (transitions smoothly between dim / bright taupe / movie dark!) */}
      <meshStandardMaterial
        ref={wallMatRef}
        visible={false}
        map={acousticMap}
        bumpMap={acousticBump}
        bumpScale={0.08}
        color={wallColorDim}
        roughness={0.9}
        metalness={0.06}
      />
      <meshBasicMaterial
        ref={scallopMatRef}
        visible={false}
        map={scallopMap}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
      <meshBasicMaterial ref={bulbMatRef} visible={false} color="#fff4d6" toneMapped={false} />

      {/* Rear projection wall behind Row G */}
      <mesh position={[0, 6.4, 15.8]} receiveShadow>
        <boxGeometry args={[25.0, 14.0, 0.8]} />
        <meshStandardMaterial
          map={acousticMap}
          bumpMap={acousticBump}
          bumpScale={0.06}
          color={lightingMode === 'on' ? '#928276' : lightingMode === 'dim' ? '#26201e' : '#141110'}
          roughness={0.88}
          metalness={0.06}
        />
      </mesh>
      {/* Subtle projection booth glass window on rear wall */}
      <mesh position={[0, 8.6, 15.35]}>
        <boxGeometry args={[3.2, 0.72, 0.1]} />
        <meshStandardMaterial color="#161414" roughness={0.1} metalness={0.92} />
      </mesh>

      {/* Left & Right matte architectural walls with 5 dramatic scalloped wall-wash lights! */}
      {([-1, 1] as const).map((side) => {
        const wallX = side * 11.35;
        return (
          <group key={side}>
            {/* Main matte plaster / acoustic side wall */}
            <mesh
              position={[wallX, 6.1, 2.2]}
              rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
              receiveShadow
            >
              <planeGeometry args={[30.0, 13.4]} />
              <meshStandardMaterial
                map={acousticMap}
                bumpMap={acousticBump}
                bumpScale={0.07}
                color={lightingMode === 'on' ? '#a69688' : lightingMode === 'dim' ? '#3f3632' : '#181413'}
                roughness={0.92}
                metalness={0.05}
              />
            </mesh>

            {/* Sleek sloped handrail flanking the aisle stairs (00:07, 00:08, 00:11, 00:14!) */}
            <mesh
              position={[wallX - side * 0.42, railMidBaseY + 1.12, railMidZ]}
              rotation={[railAngleX, 0, 0]}
            >
              <boxGeometry args={[0.048, 0.048, railLength]} />
              <meshStandardMaterial color="#d8c39c" roughness={0.28} metalness={0.85} />
            </mesh>
            {/* Subtle lower handrail mounting stringer */}
            <mesh
              position={[wallX - side * 0.18, railMidBaseY + 0.42, railMidZ]}
              rotation={[railAngleX, 0, 0]}
            >
              <boxGeometry args={[0.08, 0.18, railLength]} />
              <meshStandardMaterial color="#24201e" roughness={0.55} metalness={0.35} />
            </mesh>

            {/* 5 Scalloped Spotlight Bays separated by slim vertical pilasters (EXACTLY like video!) */}
            {spotZs.map((z, i) => (
              <group key={`${side}-${z}`} position={[wallX - side * 0.05, 0, z]}>
                {/* Signature BRIGHT PARABOLIC WALL-WASH LIGHT SCALLOP decal */}
                <mesh
                  position={[-side * 0.04, 7.35, 0]}
                  rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[4.6, 7.8]} />
                  <meshBasicMaterial
                    map={scallopMap}
                    color="#fff0d0"
                    transparent
                    opacity={lightingMode === 'on' ? 0.65 : lightingMode === 'dim' ? 1.0 : 0.1}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>

                {/* Bright ceiling-edge downlight fixture cylinder */}
                <mesh position={[-side * 0.24, 11.12, 0]}>
                  <cylinderGeometry args={[0.19, 0.24, 0.2, 16]} />
                  <meshBasicMaterial
                    color={lightingMode === 'movie' ? '#2e251a' : '#fff5de'}
                    toneMapped={false}
                  />
                </mesh>

                {/* Slim vertical architectural pilaster separating bays (matches 00:10, 00:11, 00:14!) */}
                {i < spotZs.length - 1 && (
                  <mesh position={[-side * 0.14, 6.1, 2.2]}>
                    <boxGeometry args={[0.24, 12.6, 0.26]} />
                    <meshStandardMaterial
                      color={lightingMode === 'on' ? '#8b7c70' : '#211c1a'}
                      roughness={0.78}
                      metalness={0.14}
                    />
                  </mesh>
                )}
              </group>
            ))}
          </group>
        );
      })}

      {/* Warm matte dark ceiling */}
      <mesh position={[0, 11.3, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[25.0, 30.0]} />
        <meshStandardMaterial
          color={lightingMode === 'on' ? '#584e47' : '#141211'}
          roughness={0.9}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
};
