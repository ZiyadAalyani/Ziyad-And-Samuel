import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CameraPreset,
  LightingMode,
  Movie,
  RenderQuality,
  SeatCategory,
  SeatInfo,
} from '../types/cinema';
import { AUDITORIUM_SEATS } from '../data/seats';
import {
  createAcousticWallTexture,
  createCarpetTexture,
  createLeatherTextures,
  createMarbleFloorTexture,
  createWallScallopTexture,
} from './textures';
import { CinemaScreen } from './CinemaScreen';
import { AuditoriumShell } from './AuditoriumShell';
import { InstancedSeats } from './InstancedSeats';

interface AuditoriumSceneProps {
  movie: Movie;
  selectedSeatIds: string[];
  occupiedSeatIds: Set<string>;
  cameraPreset: CameraPreset;
  focusSeat: SeatInfo | null;
  highlightSegment?: SeatCategory | 'All';
  lightingMode: LightingMode;
  scrollProgress?: number;
  scrollDriven?: boolean;
  onSeatClick: (seat: SeatInfo) => void;
  onSeatHover: (seat: SeatInfo | null) => void;
  hoveredSeatId: string | null;
  quality: RenderQuality;
  compact?: boolean;
  onSwitchTo2D?: () => void;
}

/**
 * Exact camera compositions mirroring ascenta.studio's viral cinema video:
 * - 'overview' (00:00, 00:01, 00:17, 00:27): Symmetrical elevated view from the screen end looking UP across ALL 84 seats framed between both 5-spotlight scalloped walls!
 * - 'screen' (00:15, 00:18): Diagonal 3/4 view across the warm burgundy-cognac rows.
 * - 'closeup' (00:03, 00:12): Side aisle close-up of the 3-tier pillow leather backrest & dual recessed cup holders.
 * - 'pov' (00:04, 00:10, 00:22): Exact seated eye-level view facing the giant curved cinema screen.
 */
const PRESET_VIEWS: Record<
  Exclude<CameraPreset, 'pov'>,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [0, 9.6, -9.8], target: [0, 2.8, 5.4] },
  screen: { pos: [-7.4, 7.6, -4.4], target: [0.6, 2.2, 4.6] },
  closeup: { pos: [-5.1, 3.15, 3.9], target: [0.4, 2.45, 1.1] },
};

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

interface CameraRigProps {
  cameraPreset: CameraPreset;
  focusSeat: SeatInfo | null;
  scrollProgress: number;
  scrollDriven: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl>;
}

const CameraRig: React.FC<CameraRigProps> = ({
  cameraPreset,
  focusSeat,
  scrollProgress,
  scrollDriven,
  controlsRef,
}) => {
  const { camera } = useThree();
  const smoothScroll = useRef(scrollProgress);
  const manualOrbiting = useRef(false);

  const transitionRef = useRef<{
    active: boolean;
    elapsed: number;
    duration: number;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    midPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
  }>({
    active: false,
    elapsed: 0,
    duration: 1.25,
    startPos: new THREE.Vector3(...PRESET_VIEWS.overview.pos),
    endPos: new THREE.Vector3(...PRESET_VIEWS.overview.pos),
    midPos: new THREE.Vector3(...PRESET_VIEWS.overview.pos),
    startTarget: new THREE.Vector3(...PRESET_VIEWS.overview.target),
    endTarget: new THREE.Vector3(...PRESET_VIEWS.overview.target),
  });

  useEffect(() => {
    if (scrollDriven) {
      manualOrbiting.current = false;
      return;
    }
    manualOrbiting.current = false;
    const tr = transitionRef.current;
    tr.startPos.copy(camera.position);
    if (controlsRef.current) {
      tr.startTarget.copy(controlsRef.current.target);
    }

    if (cameraPreset === 'pov' && focusSeat) {
      const [sx, sy, sz] = focusSeat.position;
      tr.endPos.set(sx, sy + 1.32, sz + 0.06);
      tr.endTarget.set(0, 5.2, -10.5);
      tr.duration = 1.35;
    } else {
      const view =
        cameraPreset === 'pov' ? PRESET_VIEWS.overview : PRESET_VIEWS[cameraPreset];
      tr.endPos.set(...view.pos);
      tr.endTarget.set(...view.target);
      tr.duration = 1.05;
    }

    tr.midPos.copy(tr.startPos).lerp(tr.endPos, 0.5);
    tr.midPos.y += Math.min(1.6, tr.startPos.distanceTo(tr.endPos) * 0.1);
    tr.elapsed = 0;
    tr.active = true;
  }, [cameraPreset, focusSeat, scrollDriven, camera, controlsRef]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const onStart = () => {
      transitionRef.current.active = false;
      manualOrbiting.current = true;
    };
    controls.addEventListener('start', onStart);
    return () => {
      controls.removeEventListener('start', onStart);
    };
  }, [controlsRef]);

  useEffect(() => {
    if (scrollDriven) {
      manualOrbiting.current = false;
      transitionRef.current.active = false;
    }
  }, [scrollProgress, scrollDriven]);

  // Smooth continuous cinema crane rail matching video beats:
  // 0.00 Symmetrical Seat Overview -> 0.35 3/4 Row Sweep -> 0.68 Aisle Close-Up -> 1.00 Seat POV!
  const curvePair = useMemo(() => {
    const seat = focusSeat ?? AUDITORIUM_SEATS[54]; // E-06
    const [sx, sy, sz] = seat.position;
    const posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 9.6, -9.8),
      new THREE.Vector3(-7.4, 7.6, -4.4),
      new THREE.Vector3(-5.1, 3.15, 3.9),
      new THREE.Vector3(sx, sy + 1.24, sz + 0.08),
    ]);
    const targetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.8, 5.4),
      new THREE.Vector3(0.6, 2.2, 4.6),
      new THREE.Vector3(0.4, 2.45, 1.1),
      new THREE.Vector3(0, 5.0, -10.4),
    ]);
    return { posCurve, targetCurve };
  }, [focusSeat]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const dt = Math.min(delta, 0.05);

    if (scrollDriven && !manualOrbiting.current) {
      smoothScroll.current = THREE.MathUtils.lerp(
        smoothScroll.current,
        scrollProgress,
        Math.min(1, dt * 6.5)
      );
      const t = Math.max(0, Math.min(1, smoothScroll.current));
      camera.position.lerp(curvePair.posCurve.getPoint(t), Math.min(1, dt * 7.5));
      controlsRef.current.target.lerp(curvePair.targetCurve.getPoint(t), Math.min(1, dt * 7.5));
      controlsRef.current.update();
    } else if (transitionRef.current.active) {
      const tr = transitionRef.current;
      tr.elapsed += dt;
      const raw = Math.min(1, tr.elapsed / tr.duration);
      const u = easeInOutCubic(raw);
      const oneMinus = 1 - u;

      camera.position.set(
        oneMinus * oneMinus * tr.startPos.x + 2 * oneMinus * u * tr.midPos.x + u * u * tr.endPos.x,
        oneMinus * oneMinus * tr.startPos.y + 2 * oneMinus * u * tr.midPos.y + u * u * tr.endPos.y,
        oneMinus * oneMinus * tr.startPos.z + 2 * oneMinus * u * tr.midPos.z + u * u * tr.endPos.z
      );
      controlsRef.current.target.lerpVectors(tr.startTarget, tr.endTarget, u);
      controlsRef.current.update();

      if (raw >= 1) tr.active = false;
    }

    // HARD INTERIOR BOUNDARY CLAMP — camera can NEVER clip outside the auditorium walls!
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -9.4, 9.4);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.35, 10.1);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -9.9, 13.9);
  });

  return null;
};

interface SceneContentProps
  extends Omit<AuditoriumSceneProps, 'quality' | 'compact' | 'onSwitchTo2D'> {
  ecoMode: boolean;
}

const SceneContent: React.FC<SceneContentProps> = ({
  movie,
  selectedSeatIds,
  occupiedSeatIds,
  cameraPreset,
  focusSeat,
  highlightSegment = 'All',
  lightingMode,
  scrollProgress = 0,
  scrollDriven = false,
  onSeatClick,
  onSeatHover,
  hoveredSeatId,
  ecoMode,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const seatGlowLightRef = useRef<THREE.PointLight>(null);

  const leatherTextures = useMemo(() => createLeatherTextures(), []);
  const acousticTextures = useMemo(() => createAcousticWallTexture(), []);
  const scallopMap = useMemo(() => createWallScallopTexture(), []);
  const marbleMap = useMemo(() => createMarbleFloorTexture(), []);
  const carpetMap = useMemo(() => createCarpetTexture(), []);

  useEffect(() => {
    return () => {
      leatherTextures.map.dispose();
      leatherTextures.bumpMap.dispose();
      leatherTextures.roughnessMap.dispose();
      acousticTextures.map.dispose();
      acousticTextures.bumpMap.dispose();
      scallopMap.dispose();
      marbleMap.dispose();
      carpetMap.dispose();
    };
  }, [leatherTextures, acousticTextures, scallopMap, marbleMap, carpetMap]);

  // Smooth transitions across the 3 exact video lighting states:
  // 'dim' (00:00), 'on' (00:17 bright warm architectural hall), 'movie' (00:22 dark cinema)
  useFrame((_, delta) => {
    const k = Math.min(1, delta * 3.4);
    const hemiTarget = lightingMode === 'on' ? 1.85 : lightingMode === 'dim' ? 0.72 : 0.2;
    const ambTarget = lightingMode === 'on' ? 0.92 : lightingMode === 'dim' ? 0.42 : 0.08;
    const keyTarget = lightingMode === 'on' ? 2.15 : lightingMode === 'dim' ? 1.05 : 0.25;

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(hemiRef.current.intensity, hemiTarget, k);
    }
    if (ambRef.current) {
      ambRef.current.intensity = THREE.MathUtils.lerp(ambRef.current.intensity, ambTarget, k);
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.lerp(keyRef.current.intensity, keyTarget, k);
    }

    // Local warm golden pointLight spilling off the focused selected seat onto neighboring armrests (00:02 & 00:03!)
    if (seatGlowLightRef.current) {
      const targetSeat = focusSeat ?? (selectedSeatIds[0] ? AUDITORIUM_SEATS.find((s) => s.id === selectedSeatIds[0]) : null);
      if (targetSeat && selectedSeatIds.includes(targetSeat.id)) {
        seatGlowLightRef.current.position.set(
          targetSeat.position[0],
          targetSeat.position[1] + 1.05,
          targetSeat.position[2]
        );
        seatGlowLightRef.current.intensity = THREE.MathUtils.lerp(
          seatGlowLightRef.current.intensity,
          lightingMode === 'on' ? 5 : 14,
          k
        );
      } else {
        seatGlowLightRef.current.intensity = THREE.MathUtils.lerp(
          seatGlowLightRef.current.intensity,
          0,
          k
        );
      }
    }
  });

  const bgHex = lightingMode === 'on' ? '#5e5249' : lightingMode === 'dim' ? '#141110' : '#060505';

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 24, 52]} />

      {!ecoMode && (
        <Environment
          resolution={128}
          frames={1}
          environmentIntensity={lightingMode === 'on' ? 0.9 : lightingMode === 'dim' ? 0.45 : 0.22}
        >
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#fff2dc"
            position={[0, 10, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[18, 12, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#f5d4a0"
            position={[-12, 5, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[16, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#f5d4a0"
            position={[12, 5, 2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[16, 4, 1]}
          />
        </Environment>
      )}

      <hemisphereLight ref={hemiRef} args={['#fff0d8', '#4b3324', 0.52]} />
      <ambientLight ref={ambRef} intensity={0.28} color="#f5e6d2" />

      <directionalLight
        ref={keyRef}
        position={[3.5, 13, 2]}
        intensity={0.85}
        color="#fff2db"
        castShadow={!ecoMode}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-radius={4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Real golden light spilling off the selected amber seat onto its neighbors! */}
      <pointLight
        ref={seatGlowLightRef}
        color="#ffbe28"
        intensity={12}
        distance={5.5}
        decay={2}
      />

      <CinemaScreen
        movie={movie}
        marbleMap={marbleMap}
        lightingMode={lightingMode}
        allowTrailerInteract={cameraPreset === 'pov' || scrollProgress >= 0.85}
        ecoMode={ecoMode}
      />
      <AuditoriumShell
        acousticMap={acousticTextures.map}
        acousticBump={acousticTextures.bumpMap}
        scallopMap={scallopMap}
        marbleMap={marbleMap}
        carpetMap={carpetMap}
        lightingMode={lightingMode}
        ecoMode={ecoMode}
      />
      <InstancedSeats
        seats={AUDITORIUM_SEATS}
        selectedSeatIds={selectedSeatIds}
        occupiedSeatIds={occupiedSeatIds}
        hoveredSeatId={hoveredSeatId}
        highlightSegment={highlightSegment}
        lightingMode={lightingMode}
        onSeatClick={onSeatClick}
        onSeatHover={onSeatHover}
        leatherTextures={leatherTextures}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.55}
        enableZoom={false}
        enablePan={false}
        minDistance={2.2}
        maxDistance={16.0}
        minPolarAngle={0.46}
        maxPolarAngle={Math.PI * 0.54}
        target={PRESET_VIEWS.overview.target}
      />

      <CameraRig
        cameraPreset={cameraPreset}
        focusSeat={focusSeat}
        scrollProgress={scrollProgress}
        scrollDriven={scrollDriven}
        controlsRef={controlsRef}
      />
    </>
  );
};

export const AuditoriumScene: React.FC<AuditoriumSceneProps> = (props) => {
  const { quality, compact = false, onSwitchTo2D } = props;
  const [contextLost, setContextLost] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const ecoMode = quality === 'eco';
  const dpr: [number, number] =
    quality === 'high' ? [1.2, 2] : quality === 'eco' ? [0.85, 1.1] : [1, 1.6];

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#0f0e0d] p-6 text-center">
        <p className="font-display text-2xl text-[#f4f1ea]">3D view paused</p>
        <p className="mt-2 max-w-sm text-sm text-[#9e978b]">
          Your browser temporarily reclaimed the WebGL context. Reload 3D or switch to the 2D plan.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setContextLost(false);
              setRetryKey((k) => k + 1);
            }}
            className="btn-primary px-5 py-2.5"
          >
            Reload 3D
          </button>
          {onSwitchTo2D && (
            <button type="button" onClick={onSwitchTo2D} className="btn-ghost px-5 py-2.5">
              2D Seating Plan
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <Canvas
      key={retryKey}
      shadows={ecoMode ? false : 'soft'}
      dpr={dpr}
      camera={{ position: PRESET_VIEWS.overview.pos, fov: compact ? 54 : 56, near: 0.2, far: 85 }}
      gl={{
        antialias: !ecoMode,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.16,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            setContextLost(true);
          },
          false
        );
        canvas.addEventListener('webglcontextrestored', () => setContextLost(false), false);
      }}
      className="h-full w-full"
    >
      <SceneContent {...props} ecoMode={ecoMode} />
    </Canvas>
  );
};

export default AuditoriumScene;
