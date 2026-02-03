'use client';

/**
 * 현재 위치 마커 컴포넌트
 * 사용자의 현재 위치를 펄스 효과로 표시
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'motion/react';
import { Navigation } from 'lucide-react';
import { latLonToVector3 } from '@/lib/three/coordinates';
import { useLocationStore } from '@/stores/use-location-store';
import { markerLabel } from '@/lib/motion';

interface CurrentLocationMarkerProps {
  earthRadius?: number;
}

/**
 * 현재 위치 펄스 마커
 */
export function CurrentLocationMarker({
  earthRadius = 2,
}: CurrentLocationMarkerProps) {
  const { userLocation } = useLocationStore();

  const innerRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  // 펄스 애니메이션
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;

    // 외부 링 회전
    if (outerRef.current) {
      outerRef.current.rotation.z = time * 0.5;
    }

    // 펄스 효과
    if (pulseRef.current) {
      const scale = 1 + 0.5 * Math.sin(time * 2);
      pulseRef.current.scale.setScalar(scale);

      const material = pulseRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.5 * (1 - (scale - 1) / 0.5);
    }

    // 내부 점 미세 움직임
    if (innerRef.current) {
      innerRef.current.scale.setScalar(1 + 0.1 * Math.sin(time * 3));
    }
  });

  // 위치 정보가 없으면 렌더링하지 않음
  if (!userLocation) {
    return null;
  }

  const position = latLonToVector3(
    userLocation.lat,
    userLocation.lon,
    earthRadius + 0.03
  );

  return (
    <group position={position}>
      {/* 펄스 링 */}
      <mesh ref={pulseRef}>
        <ringGeometry args={[0.04, 0.06, 32]} />
        <meshBasicMaterial
          color="#e5c76b"
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 외부 링 */}
      <mesh ref={outerRef}>
        <ringGeometry args={[0.025, 0.035, 32]} />
        <meshBasicMaterial
          color="#e5c76b"
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 내부 점 */}
      <mesh ref={innerRef}>
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshStandardMaterial
          color="#e5c76b"
          emissive="#e5c76b"
          emissiveIntensity={1}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* 라벨 */}
      <Html
        position={[0, 0.08, 0]}
        center
        distanceFactor={8}
        sprite
        style={{ pointerEvents: 'none' }}
      >
        <motion.div
          className="glass-card px-3 py-1.5 flex items-center gap-2 whitespace-nowrap"
          variants={markerLabel}
          initial="hidden"
          animate="visible"
        >
          <Navigation className="w-3.5 h-3.5 text-gold" />
          <span className="text-xs text-starlight font-medium">내 위치</span>
        </motion.div>
      </Html>
    </group>
  );
}

export default CurrentLocationMarker;
