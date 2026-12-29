import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingMode, Movie } from '../types/cinema';

interface CinemaScreenProps {
  movie: Movie;
  marbleMap: THREE.CanvasTexture;
  lightingMode: LightingMode;
  allowTrailerInteract: boolean;
  ecoMode: boolean;
}

/**
 * Real Hollywood Trailer Cinema Screen:
 * - When lights are ON ('on') or DIM ('dim'): projects the selected movie's official YouTube
 *   trailer live onto the 3D screen surface using Drei <Html transform>, backed by the movie still!
 * - When lights are turned OFF ('movie'): turns completely BLANK matte black (#050506) as requested!
 */
export const CinemaScreen: React.FC<CinemaScreenProps> = ({
  movie,
  marbleMap,
  lightingMode,
  allowTrailerInteract,
}) => {
  const lightRef = useRef<THREE.PointLight>(null);
  const screenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const [sceneTex, setSceneTex] = useState<THREE.Texture | null>(null);

  const isBlank = lightingMode === 'movie';

  const screenGeo = useMemo(() => new THREE.PlaneGeometry(18.6, 8.6, 1, 1), []);

  useEffect(() => {
    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.load(movie.sceneImage, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      setSceneTex((prev) => {
        prev?.dispose();
        return tex;
      });
    });
    return () => {
      disposed = true;
    };
  }, [movie.sceneImage]);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
    };
  }, [screenGeo]);

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 3.5);
    if (lightRef.current) {
      const target = isBlank ? 0 : lightingMode === 'on' ? 12 : 20;
      lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, target, k);
    }
    if (screenMatRef.current) {
      const targetColor = isBlank ? 0.025 : 0.85;
      screenMatRef.current.color.lerp(
        new THREE.Color(targetColor, targetColor * 0.98, targetColor * 0.96),
        k
      );
    }
  });

  const embedUrl = `https://www.youtube-nocookie.com/embed/${movie.trailerId}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${movie.trailerId}&controls=${allowTrailerInteract ? 1 : 0}`;

  return (
    <group position={[0, 5.25, -10.5]}>
      {/* Base screen mesh: shows movie still backing when ON/DIM, pitch BLANK black when Lights Off! */}
      <mesh geometry={screenGeo} position={[0, 0, 0.1]}>
        <meshStandardMaterial
          ref={screenMatRef}
          color={isBlank ? '#060607' : '#d8d4ce'}
          map={!isBlank ? sceneTex ?? undefined : undefined}
          emissive={isBlank ? '#000000' : movie.accentColor}
          emissiveIntensity={isBlank ? 0 : 0.18}
          roughness={isBlank ? 0.98 : 0.72}
          metalness={0.02}
        />
      </mesh>

      {/* Live Official Hollywood YouTube Trailer EXACTLY fitted inside the 18.6x8.6 3D cinema screen!
          Formula: 744px * (distanceFactor=10 / 400) = 18.6m wide; 344px * (10 / 400) = 8.6m tall */}
      {!isBlank && (
        <Html
          transform
          distanceFactor={10}
          zIndexRange={[5, 0]}
          position={[0, 0, 0.16]}
          style={{
            width: '744px',
            height: '344px',
            backgroundColor: '#050507',
            overflow: 'hidden',
            pointerEvents: allowTrailerInteract ? 'auto' : 'none',
            borderRadius: '2px',
          }}
        >
          <iframe
            key={movie.trailerId}
            src={embedUrl}
            title={`${movie.title} Official Trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              display: 'block',
            }}
          />
        </Html>
      )}

      {/* Recessed black velvet cinema border frame */}
      <mesh position={[0, 0, -0.35]}>
        <boxGeometry args={[22.8, 11.4, 0.55]} />
        <meshStandardMaterial color="#0e0d0d" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh position={[0, 4.55, 0.35]}>
        <boxGeometry args={[19.8, 0.52, 0.65]} />
        <meshStandardMaterial color="#141313" roughness={0.85} metalness={0.12} />
      </mesh>
      <mesh position={[0, -4.55, 0.35]}>
        <boxGeometry args={[19.8, 0.52, 0.65]} />
        <meshStandardMaterial color="#141313" roughness={0.85} metalness={0.12} />
      </mesh>
      <mesh position={[-9.55, 0, 0.48]}>
        <boxGeometry args={[0.56, 9.5, 0.72]} />
        <meshStandardMaterial color="#141313" roughness={0.85} metalness={0.12} />
      </mesh>
      <mesh position={[9.55, 0, 0.48]}>
        <boxGeometry args={[0.56, 9.5, 0.72]} />
        <meshStandardMaterial color="#141313" roughness={0.85} metalness={0.12} />
      </mesh>

      {/* Screen bounce light (drops cleanly to 0 when screen turns blank in Lights Off mode!) */}
      <pointLight
        ref={lightRef}
        position={[0, -0.2, 4.4]}
        color={movie.accentColor}
        intensity={12}
        distance={26}
        decay={1.6}
      />

      {/* Matte dark stone stage apron */}
      <group position={[0, -5.05, 2.35]}>
        <mesh receiveShadow>
          <boxGeometry args={[22.2, 0.46, 4.7]} />
          <meshStandardMaterial map={marbleMap} color="#262220" roughness={0.5} metalness={0.14} />
        </mesh>
        <mesh position={[0, -0.22, 2.82]} receiveShadow>
          <boxGeometry args={[22.8, 0.24, 0.92]} />
          <meshStandardMaterial map={marbleMap} color="#1f1c1a" roughness={0.55} metalness={0.12} />
        </mesh>
      </group>
    </group>
  );
};
