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
import { Clouds } from './earth/clouds';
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

// 조명 설정
function Lighting() {
  return (
    <>
      {/* 환경광 - 전체적인 부드러운 조명 */}
      <ambientLight intensity={0.15} color="#c9a85c" />

      {/* 주 조명 - 태양광 시뮬레이션 */}
      <directionalLight
        position={[5, 3, 5]}
        intensity={1.5}
        color="#fff5e6"
        castShadow
      />

      {/* 보조 조명 - 그림자 부분을 살짝 밝게 */}
      <directionalLight position={[-5, -3, -5]} intensity={0.3} color="#4a8fa8" />

      {/* 포인트 라이트 - 약간의 반사광 */}
      <pointLight position={[0, 5, 0]} intensity={0.2} color="#e5c76b" />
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

      {/* 지구본 그룹 */}
      <group>
        <Earth autoRotate={autoRotate} />
        <Atmosphere />
        <Clouds autoRotate={autoRotate} />
      </group>

      {/* 추가 마커 등 */}
      {children}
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
