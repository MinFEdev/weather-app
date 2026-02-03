'use client';

/**
 * 랜드마크 베이스 플랫폼 컴포넌트
 * 원형 플랫폼 + 장식 링
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LandmarkBaseProps } from '@/types/landmark';

export function LandmarkBase({
  radius = 1.5,
  color = '#1a1a2e',
}: LandmarkBaseProps) {
  const ringRef = useRef<THREE.Mesh>(null);

  // 외부 링 회전 애니메이션
  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.elapsedTime * 0.2;
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* 메인 플랫폼 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.1, 64]} />
        <meshStandardMaterial
          color={color}
          metalness={0.2}
          roughness={0.8}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* 외부 장식 링 (Brass) */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[radius - 0.02, radius + 0.02, 64]} />
        <meshStandardMaterial
          color="#c9a85c"
          metalness={0.8}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 내부 장식 링 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[radius * 0.6, radius * 0.62, 64]} />
        <meshStandardMaterial
          color="#c9a85c"
          metalness={0.8}
          roughness={0.2}
          side={THREE.DoubleSide}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* 그리드 패턴 (옵션) */}
      <gridHelper
        args={[radius * 2, 20, '#c9a85c', '#2a2a4e']}
        position={[0, 0.07, 0]}
        rotation={[0, 0, 0]}
      />
    </group>
  );
}

export default LandmarkBase;
