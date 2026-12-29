import React, { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { LightingMode, SeatCategory, SeatInfo } from '../types/cinema';
import { SEGMENT_MAP } from '../data/seats';

interface InstancedSeatsProps {
  seats: SeatInfo[];
  selectedSeatIds: string[];
  occupiedSeatIds: Set<string>;
  hoveredSeatId: string | null;
  highlightSegment: SeatCategory | 'All';
  lightingMode: LightingMode;
  onSeatClick: (seat: SeatInfo) => void;
  onSeatHover: (seat: SeatInfo | null) => void;
  leatherTextures: {
    map: THREE.CanvasTexture;
    bumpMap: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
  };
}

const COLOR_OCCUPIED = new THREE.Color('#271c1e');
const COLOR_SELECTED = new THREE.Color('#ffbf24'); // Bright glowing amber-gold matching video 00:00, 00:02, 00:03, 00:17!
const COLOR_HOVER = new THREE.Color('#ffda7a');
const COLOR_DIM = new THREE.Color('#342a28');

export const InstancedSeats: React.FC<InstancedSeatsProps> = ({
  seats,
  selectedSeatIds,
  occupiedSeatIds,
  hoveredSeatId,
  highlightSegment,
  lightingMode,
  onSeatClick,
  onSeatHover,
  leatherTextures,
}) => {
  const lightsOn = lightingMode === 'on';
  const count = seats.length;

  // Guard against accidental seat click while orbiting/dragging the camera
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);

  // Sculpted 3-tier pillow backrest + bolsters + knee-roll cushion matching video frames 00:03 & 00:11!
  const geometries = useMemo(() => {
    const base = new RoundedBoxGeometry(0.78, 0.34, 0.72, 2, 0.04);
    const footrest = new RoundedBoxGeometry(0.72, 0.16, 0.26, 2, 0.055);
    const shell = new RoundedBoxGeometry(0.86, 0.86, 0.12, 2, 0.04);
    const cushion = new RoundedBoxGeometry(0.74, 0.2, 0.68, 2, 0.075);
    // 3 stacked horizontal plush backrest cushions (lumbar + mid-back + headrest roll!)
    const lumbar = new RoundedBoxGeometry(0.68, 0.22, 0.22, 2, 0.085);
    const midback = new RoundedBoxGeometry(0.7, 0.26, 0.23, 2, 0.09);
    const headrest = new RoundedBoxGeometry(0.66, 0.24, 0.23, 2, 0.095);
    // Twin side wing bolsters hugging the backrest
    const bolster = new RoundedBoxGeometry(0.11, 0.56, 0.22, 2, 0.048);
    // Wide sculpted armrests
    const arm = new RoundedBoxGeometry(0.18, 0.28, 0.84, 2, 0.055);
    const cupRim = new THREE.TorusGeometry(0.052, 0.011, 8, 16);
    const cupWell = new THREE.CylinderGeometry(0.048, 0.044, 0.045, 12);
    return {
      base,
      footrest,
      shell,
      cushion,
      lumbar,
      midback,
      headrest,
      bolster,
      arm,
      cupRim,
      cupWell,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const baseRef = useRef<THREE.InstancedMesh>(null);
  const footrestRef = useRef<THREE.InstancedMesh>(null);
  const shellRef = useRef<THREE.InstancedMesh>(null);
  const cushionRef = useRef<THREE.InstancedMesh>(null);
  const lumbarRef = useRef<THREE.InstancedMesh>(null);
  const midbackRef = useRef<THREE.InstancedMesh>(null);
  const headrestRef = useRef<THREE.InstancedMesh>(null);
  const bolsterLeftRef = useRef<THREE.InstancedMesh>(null);
  const bolsterRightRef = useRef<THREE.InstancedMesh>(null);
  const armLeftRef = useRef<THREE.InstancedMesh>(null);
  const armRightRef = useRef<THREE.InstancedMesh>(null);
  const cupRimLeftRef = useRef<THREE.InstancedMesh>(null);
  const cupRimRightRef = useRef<THREE.InstancedMesh>(null);
  const cupWellLeftRef = useRef<THREE.InstancedMesh>(null);
  const cupWellRightRef = useRef<THREE.InstancedMesh>(null);
  const ledBtnRef = useRef<THREE.InstancedMesh>(null);
  const tierTrimRef = useRef<THREE.InstancedMesh>(null);
  const glowSeatRef = useRef<THREE.InstancedMesh>(null);
  const haloRef = useRef<THREE.InstancedMesh>(null);

  const luxuryIndices = useMemo(
    () =>
      seats
        .map((s, idx) =>
          s.category === 'Gold Premier' || s.category === 'Royal Sovereign' ? idx : -1
        )
        .filter((i) => i >= 0),
    [seats]
  );

  useEffect(() => {
    const dummy = new THREE.Object3D();

    const applyLocal = (
      mesh: THREE.InstancedMesh | null,
      seatIdx: number,
      lx: number,
      ly: number,
      lz: number,
      rx = 0,
      ry = 0,
      rz = 0
    ) => {
      if (!mesh) return;
      const seat = seats[seatIdx];
      const basePos = new THREE.Vector3(seat.position[0], seat.position[1], seat.position[2]);
      const localOffset = new THREE.Vector3(lx, ly, lz).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        seat.rotationY
      );
      dummy.position.copy(basePos).add(localOffset);
      dummy.rotation.set(rx, seat.rotationY + ry, rz, 'YXZ');
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(seatIdx, dummy.matrix);
    };

    for (let i = 0; i < count; i += 1) {
      applyLocal(baseRef.current, i, 0, 0.21, -0.05);
      applyLocal(footrestRef.current, i, 0, 0.25, -0.45, -0.26);
      applyLocal(shellRef.current, i, 0, 0.71, 0.35, 0.21);
      applyLocal(cushionRef.current, i, 0, 0.45, -0.1, -0.05);
      // 3 stacked horizontal plush pillows (matches video 00:03!)
      applyLocal(lumbarRef.current, i, 0, 0.62, 0.14, 0.24);
      applyLocal(midbackRef.current, i, 0, 0.85, 0.21, 0.21);
      applyLocal(headrestRef.current, i, 0, 1.09, 0.26, 0.14);
      // Twin side bolsters hugging the backrest
      applyLocal(bolsterLeftRef.current, i, -0.35, 0.79, 0.17, 0.21, 0.16);
      applyLocal(bolsterRightRef.current, i, 0.35, 0.79, 0.17, 0.21, -0.16);
      // Wide sculpted armrests + dual recessed cup holder console
      applyLocal(armLeftRef.current, i, -0.46, 0.56, -0.02);
      applyLocal(armRightRef.current, i, 0.46, 0.56, -0.02);
      applyLocal(cupWellLeftRef.current, i, -0.46, 0.685, -0.33);
      applyLocal(cupWellRightRef.current, i, 0.46, 0.685, -0.33);
      applyLocal(cupRimLeftRef.current, i, -0.46, 0.706, -0.33, Math.PI / 2);
      applyLocal(cupRimRightRef.current, i, 0.46, 0.706, -0.33, Math.PI / 2);
      applyLocal(ledBtnRef.current, i, 0.38, 0.61, -0.22);
    }

    if (tierTrimRef.current) {
      luxuryIndices.forEach((seatIdx, pIdx) => {
        const seat = seats[seatIdx];
        const basePos = new THREE.Vector3(seat.position[0], seat.position[1], seat.position[2]);
        const localOffset = new THREE.Vector3(0, 1.22, 0.28).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          seat.rotationY
        );
        dummy.position.copy(basePos).add(localOffset);
        dummy.rotation.set(0.14, seat.rotationY, 0, 'YXZ');
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tierTrimRef.current!.setMatrixAt(pIdx, dummy.matrix);
      });
      tierTrimRef.current.instanceMatrix.needsUpdate = true;
    }

    [
      baseRef,
      footrestRef,
      shellRef,
      cushionRef,
      lumbarRef,
      midbackRef,
      headrestRef,
      bolsterLeftRef,
      bolsterRightRef,
      armLeftRef,
      armRightRef,
      cupWellLeftRef,
      cupWellRightRef,
      cupRimLeftRef,
      cupRimRightRef,
      ledBtnRef,
    ].forEach((ref) => {
      if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    });
  }, [seats, count, luxuryIndices]);

  // Instant color updates for segments, selection, hover, occupancy
  useEffect(() => {
    const selectedSet = new Set(selectedSeatIds);

    for (let i = 0; i < count; i += 1) {
      const seat = seats[i];
      const seg = SEGMENT_MAP[seat.category];
      // Warm rich terracotta/oxblood leather matching video 00:11, 00:15, 00:17!
      let target = new THREE.Color(
        lightingMode === 'on' ? '#a65047' : lightingMode === 'dim' ? seg.leatherHex : '#572826'
      );

      if (occupiedSeatIds.has(seat.id)) {
        target = COLOR_OCCUPIED;
      } else if (selectedSet.has(seat.id)) {
        target = COLOR_SELECTED;
      } else if (hoveredSeatId === seat.id) {
        target = COLOR_HOVER;
      } else if (highlightSegment !== 'All' && seat.category !== highlightSegment) {
        target = COLOR_DIM;
      }

      cushionRef.current?.setColorAt(i, target);
      lumbarRef.current?.setColorAt(i, target);
      midbackRef.current?.setColorAt(i, target);
      headrestRef.current?.setColorAt(i, target);
      footrestRef.current?.setColorAt(i, target);
      bolsterLeftRef.current?.setColorAt(i, target);
      bolsterRightRef.current?.setColorAt(i, target);
    }

    [
      cushionRef,
      lumbarRef,
      midbackRef,
      headrestRef,
      footrestRef,
      bolsterLeftRef,
      bolsterRightRef,
    ].forEach((ref) => {
      if (ref.current?.instanceColor) ref.current.instanceColor.needsUpdate = true;
    });
  }, [seats, count, selectedSeatIds, occupiedSeatIds, hoveredSeatId, highlightSegment, lightingMode]);

  // Animated bright golden-amber selected seat aura shell + floor beacon ring (matches video!)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const dummy = new THREE.Object3D();
    const pulse = 1 + Math.sin(t * 3.6) * 0.06;

    if (haloRef.current) {
      selectedSeatIds.slice(0, 16).forEach((seatId, idx) => {
        const seat = seats.find((s) => s.id === seatId);
        if (!seat) return;
        dummy.position.set(seat.position[0], seat.position[1] + 0.04, seat.position[2] - 0.06);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(pulse, pulse, 1);
        dummy.updateMatrix();
        haloRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      for (let j = selectedSeatIds.length; j < 16; j += 1) {
        dummy.position.set(0, -50, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
        dummy.updateMatrix();
        haloRef.current.setMatrixAt(j, dummy.matrix);
      }
      haloRef.current.instanceMatrix.needsUpdate = true;
    }

    if (glowSeatRef.current) {
      selectedSeatIds.slice(0, 16).forEach((seatId, idx) => {
        const seat = seats.find((s) => s.id === seatId);
        if (!seat) return;
        const localOffset = new THREE.Vector3(0, 0.84, 0.14).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          seat.rotationY
        );
        dummy.position.set(
          seat.position[0] + localOffset.x,
          seat.position[1] + localOffset.y,
          seat.position[2] + localOffset.z
        );
        dummy.rotation.set(0.18, seat.rotationY, 0, 'YXZ');
        dummy.scale.set(1.03, 1.02, 1.04);
        dummy.updateMatrix();
        glowSeatRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      for (let j = selectedSeatIds.length; j < 16; j += 1) {
        dummy.position.set(0, -50, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
        dummy.updateMatrix();
        glowSeatRef.current.setMatrixAt(j, dummy.matrix);
      }
      glowSeatRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Ignore accidental click if user dragged to orbit the camera!
    if (pointerDownRef.current) {
      const dist = Math.hypot(
        e.clientX - pointerDownRef.current.x,
        e.clientY - pointerDownRef.current.y
      );
      if (dist > 6) return;
    }
    if (e.instanceId === undefined) return;
    const seat = seats[e.instanceId];
    if (!seat || occupiedSeatIds.has(seat.id)) return;
    onSeatClick(seat);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId === undefined) return;
    const seat = seats[e.instanceId];
    if (!seat) return;
    if (hoveredSeatId !== seat.id) onSeatHover(seat);
    document.body.style.cursor = occupiedSeatIds.has(seat.id) ? 'not-allowed' : 'pointer';
  };

  const handlePointerOut = () => {
    onSeatHover(null);
    document.body.style.cursor = 'auto';
  };

  const leatherMatProps = {
    color: '#ffffff',
    map: leatherTextures.map,
    bumpMap: leatherTextures.bumpMap,
    bumpScale: 0.036,
    roughnessMap: leatherTextures.roughnessMap,
    roughness: lightsOn ? 0.36 : 0.44,
    metalness: 0.05,
    clearcoat: 0.28,
    clearcoatRoughness: 0.45,
  };

  const interactiveEvents = {
    onPointerDown: handlePointerDown,
    onClick: handleClick,
    onPointerMove: handlePointerMove,
    onPointerOut: handlePointerOut,
  };

  return (
    <group>
      <instancedMesh ref={baseRef} args={[geometries.base, undefined, count]} receiveShadow>
        <meshStandardMaterial color="#1a1412" roughness={0.68} metalness={0.22} />
      </instancedMesh>

      <instancedMesh
        ref={footrestRef}
        args={[geometries.footrest, undefined, count]}
        castShadow
        receiveShadow
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>

      <instancedMesh ref={shellRef} args={[geometries.shell, undefined, count]}>
        <meshStandardMaterial color="#151111" roughness={0.5} metalness={0.45} />
      </instancedMesh>

      <instancedMesh
        ref={cushionRef}
        args={[geometries.cushion, undefined, count]}
        castShadow
        receiveShadow
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>

      {/* 3-tier horizontal tufted backrest pillows */}
      <instancedMesh
        ref={lumbarRef}
        args={[geometries.lumbar, undefined, count]}
        castShadow
        receiveShadow
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>
      <instancedMesh
        ref={midbackRef}
        args={[geometries.midback, undefined, count]}
        castShadow
        receiveShadow
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>
      <instancedMesh
        ref={headrestRef}
        args={[geometries.headrest, undefined, count]}
        castShadow
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>

      {/* Twin side bolsters */}
      <instancedMesh
        ref={bolsterLeftRef}
        args={[geometries.bolster, undefined, count]}
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>
      <instancedMesh
        ref={bolsterRightRef}
        args={[geometries.bolster, undefined, count]}
        {...interactiveEvents}
      >
        <meshPhysicalMaterial {...leatherMatProps} />
      </instancedMesh>

      {/* Sculpted dark leather armrests */}
      <instancedMesh ref={armLeftRef} args={[geometries.arm, undefined, count]}>
        <meshStandardMaterial color="#382219" roughness={0.4} metalness={0.18} />
      </instancedMesh>
      <instancedMesh ref={armRightRef} args={[geometries.arm, undefined, count]}>
        <meshStandardMaterial color="#382219" roughness={0.4} metalness={0.18} />
      </instancedMesh>

      {/* Dual recessed matte-black cup holder wells + brushed brass rims */}
      <instancedMesh ref={cupWellLeftRef} args={[geometries.cupWell, undefined, count]}>
        <meshStandardMaterial color="#070606" roughness={0.85} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={cupWellRightRef} args={[geometries.cupWell, undefined, count]}>
        <meshStandardMaterial color="#070606" roughness={0.85} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={cupRimLeftRef} args={[geometries.cupRim, undefined, count]}>
        <meshStandardMaterial color="#dfc062" roughness={0.18} metalness={0.95} />
      </instancedMesh>
      <instancedMesh ref={cupRimRightRef} args={[geometries.cupRim, undefined, count]}>
        <meshStandardMaterial color="#dfc062" roughness={0.18} metalness={0.95} />
      </instancedMesh>

      {/* Subtle warm recline button indicator */}
      <instancedMesh ref={ledBtnRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.032, 0.036, 0.09]} />
        <meshBasicMaterial color="#ffcb63" toneMapped={false} />
      </instancedMesh>

      {/* Gold headrest trim bar for Gold Premier & Royal Sovereign */}
      <instancedMesh ref={tierTrimRef} args={[undefined, undefined, luxuryIndices.length]}>
        <boxGeometry args={[0.58, 0.044, 0.046]} />
        <meshStandardMaterial
          color="#f7dca0"
          emissive="#d4af37"
          emissiveIntensity={lightsOn ? 0.35 : 0.72}
          roughness={0.18}
          metalness={0.95}
        />
      </instancedMesh>

      {/* Soft translucent amber glow halo hugging selected seats (especially striking in Lights OFF mode!) */}
      <instancedMesh ref={glowSeatRef} args={[undefined, undefined, 16]}>
        <boxGeometry args={[0.78, 0.86, 0.42]} />
        <meshBasicMaterial
          color="#ffba33"
          transparent
          opacity={lightsOn ? 0.14 : 0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>

      {/* Floor beacon ring beneath selected seats */}
      <instancedMesh ref={haloRef} args={[undefined, undefined, 16]}>
        <ringGeometry args={[0.42, 0.56, 28]} />
        <meshBasicMaterial
          color="#ffbe2e"
          transparent
          opacity={0.92}
          side={THREE.DoubleSide}
          toneMapped={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    </group>
  );
};
