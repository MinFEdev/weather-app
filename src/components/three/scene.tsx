'use client';

/**
 * 3D 씬 컴포넌트
 * Three.js Canvas 설정 + 조명 + OrbitControls
 */

import { Suspense, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { useCameraStore } from '@/stores/use-camera-store';
import { useUIStore } from '@/stores/use-ui-store';
import { Earth } from './earth/earth';
import { Atmosphere } from './earth/atmosphere';
import { LoadingSpinner } from '@/components/layout/loading-state';

interface SceneProps {
  children?: React.ReactNode;
}

// 카메라 애니메이션 컨트롤러
function CameraController() {
  const { camera, targetCamera, isAnimating, setCamera, setAnimating } =
    useCameraStore();
  const { camera: threeCamera } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  // 카메라 애니메이션
  useFrame(() => {
    if (isAnimating && targetCamera) {
      const currentPos = new THREE.Vector3(...camera.position);
      const targetPos = new THREE.Vector3(...targetCamera.position);

      // 부드러운 보간
      const newPos = currentPos.lerp(targetPos, 0.05);

      // 거의 도달했으면 애니메이션 종료
      if (currentPos.distanceTo(targetPos) < 0.01) {
        setCamera(targetCamera);
        setAnimating(false);
      } else {
        setCamera({
          ...camera,
          position: [newPos.x, newPos.y, newPos.z],
        });
      }
    }
  });

  // 카메라 위치 동기화
  useEffect(() => {
    threeCamera.position.set(...camera.position);
    threeCamera.lookAt(new THREE.Vector3(...camera.target));
  }, [camera, threeCamera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      enableRotate={true}
      minDistance={3}
      maxDistance={12}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
      dampingFactor={0.05}
      enableDamping
    />
  );
}

// 조명 설정 (균일 조명 - 낮/밤 효과 없음)
function Lighting() {
  return (
    <>
      {/* 주 환경광 - 전체적으로 균일하게 */}
      <ambientLight intensity={1.2} color="#ffffff" />

      {/* 반구광 - 하늘/땅 색상 그라데이션으로 자연스러운 입체감 */}
      <hemisphereLight
        color="#fff5e6"
        groundColor="#4a8fa8"
        intensity={0.6}
      />
    </>
  );
}

// 배경 별 효과
function SpaceBackground() {
  return (
    <Stars
      radius={100}
      depth={50}
      count={5000}
      factor={4}
      saturation={0}
      fade
      speed={0.5}
    />
  );
}

// 지구본 + 마커 그룹 (함께 회전)
function EarthGroup({
  autoRotate,
  children,
}: {
  autoRotate: boolean;
  children?: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const rotationSpeed = 0.001;

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += rotationSpeed * delta * 60;
    }
  });

  return (
    <group ref={groupRef}>
      <Earth autoRotate={false} />
      <Atmosphere />
      {/* 구름은 그룹 회전 대비 상대적으로 느리게 보이도록 역방향 회전 */}
      {/* <Clouds autoRotate={true} rotationSpeed={-0.0007} /> */}
      {/* 마커들도 지구본과 함께 회전 */}
      {children}
    </group>
  );
}

// 3D 씬 내용물
function SceneContent({ children }: { children?: React.ReactNode }) {
  const { autoRotate } = useCameraStore();
  const { is3DEnabled } = useUIStore();

  if (!is3DEnabled) {
    return null;
  }

  return (
    <>
      <Lighting />
      <SpaceBackground />
      <CameraController />

      {/* 지구본 그룹 (마커 포함) */}
      <EarthGroup autoRotate={autoRotate}>{children}</EarthGroup>
    </>
  );
}

/**
 * 메인 3D 씬 컴포넌트
 */
export function Scene({ children }: SceneProps) {
  return (
    <div className="fixed inset-0 z-0">
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-background">
            <LoadingSpinner message="3D 씬 로딩 중..." size="lg" />
          </div>
        }
      >
        <Canvas
          camera={{
            position: [0, 0, 6],
            fov: 45,
            near: 0.1,
            far: 1000,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          dpr={[1, 2]}
        >
          <SceneContent>{children}</SceneContent>
          <Preload all />
        </Canvas>
      </Suspense>
    </div>
  );
}

export default Scene;
