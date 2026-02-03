'use client';

/**
 * 대기 효과 컴포넌트
 * Fresnel 효과를 활용한 지구 대기 글로우
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphereProps {
  radius?: number;
  color?: string;
  coefficient?: number;
  power?: number;
  opacity?: number;
}

// Fresnel 셰이더 - 대기 효과
const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  uniform vec3 uColor;
  uniform float uCoefficient;
  uniform float uPower;
  uniform float uOpacity;

  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    // 뷰 방향 계산
    vec3 viewDirection = normalize(-vPosition);

    // Fresnel 효과 계산
    float fresnel = uCoefficient + (1.0 - uCoefficient) * pow(1.0 - dot(viewDirection, vNormal), uPower);

    // 가장자리로 갈수록 밝아지는 효과
    gl_FragColor = vec4(uColor, fresnel * uOpacity);
  }
`;

/**
 * 대기 글로우 효과 컴포넌트
 */
export function Atmosphere({
  radius = 2,
  color = '#4a8fa8',
  coefficient = 0.5,
  power = 3.0,
  opacity = 0.8,
}: AtmosphereProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // 셰이더 머티리얼 생성
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uCoefficient: { value: coefficient },
        uPower: { value: power },
        uOpacity: { value: opacity },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, [color, coefficient, power, opacity]);

  return (
    <mesh ref={meshRef} scale={1.15}>
      <sphereGeometry args={[radius, 64, 64]} />
      <primitive object={shaderMaterial} attach="material" />
    </mesh>
  );
}

/**
 * 내부 글로우 효과 (선택적)
 */
export function InnerGlow({
  radius = 2,
  color = '#e5c76b',
  intensity = 0.3,
}: {
  radius?: number;
  color?: string;
  intensity?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  // 부드럽게 깜빡이는 효과
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = intensity * (0.8 + 0.2 * Math.sin(clock.elapsedTime * 0.5));
    }
  });

  return (
    <mesh ref={meshRef} scale={1.02}>
      <sphereGeometry args={[radius, 32, 32]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={intensity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default Atmosphere;
