'use client';

/**
 * 눈 파티클 효과 컴포넌트
 * 지구본 위에 눈 내리는 효과
 */

import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useUIStore } from '@/stores/use-ui-store';

interface SnowParticlesProps {
  count?: number;
  radius?: number;
  color?: string;
  speed?: number;
  opacity?: number;
  wobble?: number;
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
 * 눈 파티클 효과
 */
export function SnowParticles({
  count = 3000,
  radius = 3,
  color = '#e0f2f7',
  speed = 0.008,
  opacity = 0.8,
  wobble = 0.01,
}: SnowParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { isParticlesEnabled } = useUIStore();

  // 반응형 파티클 수
  const particleCount = useParticleCount(count);

  // 파티클 위치와 속성 초기화
  const { positions, velocities, phases, sizes } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount);
    const pha = new Float32Array(particleCount);
    const siz = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // 구 주변에 랜덤 배치
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius + Math.random() * 1.5;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // 속도 (눈은 비보다 느림)
      vel[i] = speed * (0.3 + Math.random() * 0.7);

      // 흔들림 위상 (각 눈송이마다 다른 패턴)
      pha[i] = Math.random() * Math.PI * 2;

      // 크기 (눈송이 크기 다양성)
      siz[i] = 0.015 + Math.random() * 0.025;
    }

    return { positions: pos, velocities: vel, phases: pha, sizes: siz };
  }, [particleCount, radius, speed]);

  // 시간 참조
  const timeRef = useRef(0);

  // 애니메이션
  useFrame((_, delta) => {
    if (!pointsRef.current || !isParticlesEnabled) return;

    timeRef.current += delta;

    const positionAttribute = pointsRef.current.geometry.attributes.position;
    const posArray = positionAttribute.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;

      const x = posArray[idx];
      const y = posArray[idx + 1];
      const z = posArray[idx + 2];

      const distance = Math.sqrt(x * x + y * y + z * z);
      const direction = new THREE.Vector3(x, y, z).normalize();

      // 지구 표면에 닿으면 다시 위로
      if (distance < 2.1) {
        const newR = radius + Math.random() * 1.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        posArray[idx] = newR * Math.sin(phi) * Math.cos(theta);
        posArray[idx + 1] = newR * Math.cos(phi);
        posArray[idx + 2] = newR * Math.sin(phi) * Math.sin(theta);
      } else {
        // 중심 방향으로 이동 + 좌우 흔들림
        const wobbleX = Math.sin(timeRef.current * 2 + phases[i]) * wobble;
        const wobbleZ = Math.cos(timeRef.current * 2 + phases[i] + 1) * wobble;

        posArray[idx] -= direction.x * velocities[i] + wobbleX;
        posArray[idx + 1] -= direction.y * velocities[i];
        posArray[idx + 2] -= direction.z * velocities[i] + wobbleZ;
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
        size={0.03}
        transparent
        opacity={opacity}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default SnowParticles;
