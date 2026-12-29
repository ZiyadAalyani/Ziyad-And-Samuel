import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingMode, Movie } from '../types/cinema';
import { createProjectorScreenTexture } from './textures';

interface CinemaScreenProps {
  movie: Movie;
  marbleMap: THREE.CanvasTexture;
  lightingMode: LightingMode;
  muted: boolean;
}

const TMP_COLOR = new THREE.Color();

/**
 * Real Cinema Projector Screen:
 * - Lights ON ('on'): Completely BLANK ordinary matte-white micro-perforated woven projector screen.
 * - Lights OFF ('off'): Plays ONLY the real brand-free HTML5 <video> clip (NO static poster picture,
 *   NO YouTube UI/branding!) with a crisp buffering ring while loading and live Mute/Unmute control.
 */
export const CinemaScreen: React.FC<CinemaScreenProps> = ({
  movie,
  marbleMap,
  lightingMode,
  muted,
}) => {
  const lightRef = useRef<THREE.PointLight>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading' | 'playing' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);

  const isLightsOn = lightingMode === 'on';
  const screenTex = useMemo(() => createProjectorScreenTexture(), []);
  const screenGeo = useMemo(() => new THREE.PlaneGeometry(18.6, 8.6, 1, 1), []);
  const beamGeo = useMemo(() => new THREE.ConeGeometry(7.2, 26.5, 16, 1, true), []);

  useEffect(() => {
    setStatus('loading');
  }, [movie.trailerMp4, isLightsOn, retryKey]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = muted;
    if (!isLightsOn) {
      vid.play().catch(() => {
        // Autoplay may wait briefly for data or gesture
      });
    }
  }, [muted, isLightsOn, movie.trailerMp4, retryKey]);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
      beamGeo.dispose();
      screenTex.dispose();
    };
  }, [screenGeo, beamGeo, screenTex]);

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 5);
    if (lightRef.current) {
      const target = isLightsOn ? 6 : 26;
      lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, target, k);
      TMP_COLOR.set(isLightsOn ? '#fff2dc' : movie.accentColor);
      lightRef.current.color.lerp(TMP_COLOR, k);
    }
  });

  return (
    <group position={[0, 5.25, -10.5]}>
      {/* Blank ordinary woven matte-white projector screen when Lights ON; dark matte when OFF */}
      <mesh geometry={screenGeo} position={[0, 0, 0.1]}>
        <meshStandardMaterial
          map={screenTex}
          color={isLightsOn ? '#e8e5df' : '#09090b'}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Pure brand-free HTML5 <video> clip ONLY (NO static picture poster, NO YouTube UI!) */}
      {!isLightsOn && (
        <Html
          transform
          distanceFactor={10}
          zIndexRange={[5, 0]}
          position={[0, 0, 0.15]}
          style={{
            width: '744px',
            height: '344px',
            backgroundColor: '#000',
            overflow: 'hidden',
            pointerEvents: status === 'error' ? 'auto' : 'none',
            borderRadius: '1px',
            position: 'relative',
          }}
        >
          <video
            ref={videoRef}
            key={`${movie.trailerMp4}-${retryKey}`}
            src={movie.trailerMp4}
            autoPlay
            loop
            muted={muted}
            playsInline
            preload="auto"
            onPlaying={() => setStatus('playing')}
            onCanPlay={() => setStatus('playing')}
            onWaiting={() => setStatus('loading')}
            onError={() => setStatus('error')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              backgroundColor: '#000',
              opacity: status === 'playing' ? 1 : 0,
              transition: 'opacity 0.35s ease',
            }}
          />

          {/* Subtle clean loading spinner while clip buffers — NO static image */}
          {status === 'loading' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: '#050507',
                color: '#a1a1aa',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '12px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '9999px',
                  border: '2px solid rgba(255,106,0,0.22)',
                  borderTopColor: '#FF6A00',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <span>Loading Clip…</span>
            </div>
          )}

          {/* Minimal offline/blocked error state with retry — NO static image */}
          {status === 'error' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: '#050507',
                color: '#e4e4e7',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              }}
            >
              <span style={{ color: '#a1a1aa', fontSize: '13px' }}>
                Could not stream clip on this network.
              </span>
              <button
                type="button"
                onClick={() => setRetryKey((k) => k + 1)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  border: '1px solid #FF6A00',
                  background: 'rgba(255,106,0,0.16)',
                  color: '#fff',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Retry Clip
              </button>
            </div>
          )}
        </Html>
      )}

      {/* Subtle volumetric light beam from rear projection booth when Lights OFF */}
      {!isLightsOn && (
        <mesh
          geometry={beamGeo}
          position={[0, 1.5, 13.4]}
          rotation={[Math.PI / 2 - 0.12, 0, 0]}
        >
          <meshBasicMaterial
            color="#fff0d6"
            transparent
            opacity={0.032}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* Deep matte velvet masking bezel & aluminum inner trim */}
      <mesh position={[0, 0, -0.35]}>
        <boxGeometry args={[22.8, 11.4, 0.55]} />
        <meshStandardMaterial color="#0e0e10" roughness={0.94} metalness={0.06} />
      </mesh>
      <mesh position={[0, 4.58, 0.36]}>
        <boxGeometry args={[19.9, 0.58, 0.66]} />
        <meshStandardMaterial color="#121215" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh position={[0, -4.58, 0.36]}>
        <boxGeometry args={[19.9, 0.58, 0.66]} />
        <meshStandardMaterial color="#121215" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh position={[-9.58, 0, 0.44]}>
        <boxGeometry args={[0.58, 9.6, 0.72]} />
        <meshStandardMaterial color="#121215" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh position={[9.58, 0, 0.44]}>
        <boxGeometry args={[0.58, 9.6, 0.72]} />
        <meshStandardMaterial color="#121215" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh position={[0, 4.29, 0.16]}>
        <boxGeometry args={[18.66, 0.05, 0.12]} />
        <meshStandardMaterial color="#27272c" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, -4.29, 0.16]}>
        <boxGeometry args={[18.66, 0.05, 0.12]} />
        <meshStandardMaterial color="#27272c" roughness={0.35} metalness={0.75} />
      </mesh>

      <pointLight
        ref={lightRef}
        position={[0, -0.2, 4.4]}
        color={isLightsOn ? '#fff2dc' : movie.accentColor}
        intensity={isLightsOn ? 6 : 26}
        distance={26}
        decay={1.6}
      />

      <group position={[0, -5.05, 2.35]}>
        <mesh>
          <boxGeometry args={[22.2, 0.46, 4.7]} />
          <meshStandardMaterial map={marbleMap} color="#242428" roughness={0.55} metalness={0.14} />
        </mesh>
        <mesh position={[0, -0.22, 2.82]}>
          <boxGeometry args={[22.8, 0.24, 0.92]} />
          <meshStandardMaterial map={marbleMap} color="#1d1d21" roughness={0.58} metalness={0.12} />
        </mesh>
      </group>
    </group>
  );
};
