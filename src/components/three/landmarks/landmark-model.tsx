'use client';

/**
 * 랜드마크 3D 모델 컴포넌트
 * useGLTF로 GLB 모델 로딩 (파일 없으면 폴백)
 */

import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getLandmarkById } from '@/lib/constants/landmarks';
import type { LandmarkModelProps } from '@/types/landmark';

// 폴백 모델 (로딩 실패시 또는 모델 없을 때)
export function FallbackModel() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 기념비 스타일 폴백 */}
      {/* 베이스 */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.6, 0.7, 0.2, 32]} />
        <meshStandardMaterial color="#2a2a4e" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* 기둥 */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 1.2, 8]} />
        <meshStandardMaterial color="#c9a85c" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* 상단 장식 */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#e5c76b" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 글로우 효과 */}
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshBasicMaterial
          color="#c9a85c"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

// 실제 GLB 모델 컴포넌트
function LoadedModel({ modelPath, landmark }: { modelPath: string; landmark: ReturnType<typeof getLandmarkById> }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(modelPath);

  // 모델 클론 (여러 인스턴스 사용 가능하도록)
  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  // 미세한 회전 애니메이션
  useFrame(({ clock }) => {
    if (groupRef.current) {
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

// 메인 컴포넌트: 모델 존재 여부 확인 후 렌더링
export function LandmarkModel({ cityId }: LandmarkModelProps) {
  const landmark = useMemo(() => getLandmarkById(cityId), [cityId]);
  const [modelExists, setModelExists] = useState<boolean | null>(null);

  // 모델 파일 존재 여부 확인
  useEffect(() => {
    const checkModel = async () => {
      try {
        const response = await fetch(landmark.modelPath, { method: 'HEAD' });
        setModelExists(response.ok);
      } catch {
        setModelExists(false);
      }
    };
    checkModel();
  }, [landmark.modelPath]);

  // 로딩 중
  if (modelExists === null) {
    return <FallbackModel />;
  }

  // 모델이 없으면 폴백
  if (!modelExists) {
    return <FallbackModel />;
  }

  // 모델이 있으면 로드
  return <LoadedModel modelPath={landmark.modelPath} landmark={landmark} />;
}

export default LandmarkModel;
