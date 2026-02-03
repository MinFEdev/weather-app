'use client';

/**
 * 비 파티클 효과 컴포넌트
 * 지구본 위에 비 내리는 효과
 */

import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useUIStore } from '@/stores/use-ui-store';

interface RainParticlesProps {
  count?: number;
  radius?: number;
  color?: string;
  speed?: number;
  opacity?: number;
}

// 디바이스에 따른 파티클 수 조정
function useParticleCount(desiredCount: number): number {
  const [count, setCount] = useState(desiredCount);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    setCount(isMobile ? Math.min(desiredCount, 1000) : desiredCount);
  }, [desiredCount]);

  return count;
}

/**
 * 비 파티클 효과
 */
export function RainParticles({
  count = 5000,
  radius = 3,
  color = '#4a8fa8',
  speed = 0.02,
  opacity = 0.6,
}: RainParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { isParticlesEnabled } = useUIStore();

  // 반응형 파티클 수
  const particleCount = useParticleCount(count);

  // 파티클 위치 초기화
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // 구 주변에 랜덤 배치
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius + Math.random() * 1;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // 속도 (약간의 랜덤성)
      vel[i] = speed * (0.5 + Math.random() * 0.5);
    }

    return { positions: pos, velocities: vel };
  }, [particleCount, radius, speed]);

  // 애니메이션
  useFrame(() => {
    if (!pointsRef.current || !isParticlesEnabled) return;

    const positionAttribute = pointsRef.current.geometry.attributes.position;
    const posArray = positionAttribute.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;

      // 지구 중심 방향으로 이동 (비가 떨어지는 효과)
      const x = posArray[idx];
      const y = posArray[idx + 1];
      const z = posArray[idx + 2];

      const distance = Math.sqrt(x * x + y * y + z * z);
      const direction = new THREE.Vector3(x, y, z).normalize();

      // 지구 표면에 닿으면 다시 위로
      if (distance < 2.1) {
        const newR = radius + Math.random() * 1;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        posArray[idx] = newR * Math.sin(phi) * Math.cos(theta);
        posArray[idx + 1] = newR * Math.cos(phi);
        posArray[idx + 2] = newR * Math.sin(phi) * Math.sin(theta);
      } else {
        // 중심 방향으로 이동
        posArray[idx] -= direction.x * velocities[i];
        posArray[idx + 1] -= direction.y * velocities[i];
        posArray[idx + 2] -= direction.z * velocities[i];
      }
    }

    positionAttribute.needsUpdate = true;
  });

  if (!isParticlesEnabled) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.02}
        transparent
        opacity={opacity}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default RainParticles;
