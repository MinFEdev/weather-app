'use client';

/**
 * 지구본 컴포넌트
 * 텍스처가 적용된 회전하는 지구본
 */

import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import * as THREE from 'three';

interface EarthProps {
  radius?: number;
  autoRotate?: boolean;
  rotationSpeed?: number;
}

/**
 * 지구본 메쉬 컴포넌트
 */
export function Earth({
  radius = 2,
  autoRotate = true,
  rotationSpeed = 0.001,
}: EarthProps) {
  const earthRef = useRef<THREE.Mesh>(null);

  // 텍스처 로딩
  const [dayTexture, bumpTexture] = useLoader(TextureLoader, [
    '/textures/earth-day.jpg',
    '/textures/earth-topology.png',
  ]);

  // 텍스처 설정
  useMemo(() => {
    if (dayTexture) {
      dayTexture.colorSpace = THREE.SRGBColorSpace;
      dayTexture.anisotropy = 16;
    }
    if (bumpTexture) {
      bumpTexture.anisotropy = 16;
    }
  }, [dayTexture, bumpTexture]);

  // 회전 애니메이션
  useFrame((_, delta) => {
    if (earthRef.current && autoRotate) {
      earthRef.current.rotation.y += rotationSpeed * delta * 60;
    }
  });

  return (
    <mesh ref={earthRef} castShadow receiveShadow>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshStandardMaterial
        map={dayTexture}
        bumpMap={bumpTexture}
        bumpScale={0.05}
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  );
}

export default Earth;
