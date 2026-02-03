'use client';

/**
 * 구름 레이어 컴포넌트
 * 지구 위에 떠 있는 구름 텍스처
 */

import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import * as THREE from 'three';

interface CloudsProps {
  radius?: number;
  autoRotate?: boolean;
  rotationSpeed?: number;
  opacity?: number;
}

/**
 * 구름 레이어 컴포넌트
 * 지구본과 약간 다른 속도로 회전하여 자연스러운 효과
 */
export function Clouds({
  radius = 2,
  autoRotate = true,
  rotationSpeed = 0.0003,
  opacity = 0.4,
}: CloudsProps) {
  const cloudsRef = useRef<THREE.Mesh>(null);

  // 구름 텍스처 로딩
  const cloudsTexture = useLoader(TextureLoader, '/textures/clouds.png');

  // 텍스처 설정
  useMemo(() => {
    if (cloudsTexture) {
      cloudsTexture.colorSpace = THREE.SRGBColorSpace;
      cloudsTexture.anisotropy = 8;
    }
  }, [cloudsTexture]);

  // 회전 애니메이션 (지구보다 느리게)
  useFrame((_, delta) => {
    if (cloudsRef.current && autoRotate) {
      cloudsRef.current.rotation.y += rotationSpeed * delta * 60;
      // 약간의 축 기울기 변화
      cloudsRef.current.rotation.x =
        Math.sin(cloudsRef.current.rotation.y * 0.5) * 0.01;
    }
  });

  return (
    <mesh ref={cloudsRef} scale={1.01}>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshStandardMaterial
        map={cloudsTexture}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </mesh>
  );
}

export default Clouds;
