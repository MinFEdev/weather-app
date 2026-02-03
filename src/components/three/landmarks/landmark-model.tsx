'use client';

/**
 * 랜드마크 3D 모델 컴포넌트
 * useGLTF로 GLB 모델 로딩
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getLandmarkById } from '@/lib/constants/landmarks';
import type { LandmarkModelProps } from '@/types/landmark';

export function LandmarkModel({ cityId }: LandmarkModelProps) {
  const landmark = useMemo(() => getLandmarkById(cityId), [cityId]);
  const groupRef = useRef<THREE.Group>(null);

  // GLB 모델 로딩
  const { scene } = useGLTF(landmark.modelPath);

  // 모델 클론 (여러 인스턴스 사용 가능하도록)
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    // 그림자 설정
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  // 미세한 회전 애니메이션 (좌우 흔들림)
  useFrame(({ clock }) => {
    if (groupRef.current) {
      // 부드러운 좌우 회전 (약 ±6도)
      groupRef.current.rotation.y =
        (landmark.rotation?.[1] || 0) + Math.sin(clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group
      ref={groupRef}
      scale={landmark.scale || 1}
      position={landmark.position || [0, 0, 0]}
      rotation={landmark.rotation || [0, 0, 0]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

// 폴백 모델 (로딩 실패시)
export function FallbackModel() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.elapsedTime * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0.5, 0]}>
      <boxGeometry args={[0.5, 1, 0.5]} />
      <meshStandardMaterial color="#c9a85c" metalness={0.3} roughness={0.7} />
    </mesh>
  );
}

export default LandmarkModel;
