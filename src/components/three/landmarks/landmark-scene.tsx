'use client';

/**
 * 랜드마크 3D 씬 컴포넌트
 * 도시 상세 페이지의 배경으로 사용 (최적화 버전)
 */

import { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useUIStore } from '@/stores/use-ui-store';
import { LandmarkModel, FallbackModel } from './landmark-model';
import { LandmarkBase } from './landmark-base';
import { LoadingSpinner } from '@/components/layout/loading-state';
import type { LandmarkSceneProps } from '@/types/landmark';

// 조명 설정 (단순화)
function LandmarkLighting() {
  return (
    <>
      <ambientLight intensity={0.8} color="#ffffff" />
      <directionalLight
        position={[5, 8, 5]}
        color="#e5c76b"
        intensity={1}
      />
      <hemisphereLight color="#fff5e6" groundColor="#1a1a2e" intensity={0.3} />
    </>
  );
}

// 카메라 컨트롤
function CameraControls() {
  return (
    <OrbitControls
      autoRotate
      autoRotateSpeed={0.5}
      enablePan={false}
      enableZoom={true}
      enableRotate={true}
      minDistance={2}
      maxDistance={8}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.2}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
    />
  );
}

// 3D 씬 내용물
function LandmarkSceneContent({ cityId }: { cityId: string }) {
  return (
    <>
      <LandmarkLighting />
      <CameraControls />

      <Suspense fallback={<FallbackModel />}>
        <LandmarkModel cityId={cityId} />
      </Suspense>

      <LandmarkBase />
    </>
  );
}

/**
 * 랜드마크 3D 씬 메인 컴포넌트
 */
export function LandmarkScene({ cityId, className = '' }: LandmarkSceneProps) {
  const { is3DEnabled } = useUIStore();
  const [mounted, setMounted] = useState(false);

  // 클라이언트 사이드에서만 렌더링
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!is3DEnabled || !mounted) {
    return null;
  }

  return (
    <div className={`fixed inset-0 z-0 ${className}`}>
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-background">
            <LoadingSpinner message="3D 로딩 중..." size="lg" />
          </div>
        }
      >
        <Canvas
          camera={{
            position: [0, 2, 5],
            fov: 45,
            near: 0.1,
            far: 100,
          }}
          gl={{
            antialias: false,
            alpha: true,
            powerPreference: 'low-power',
            failIfMajorPerformanceCaveat: true,
          }}
          dpr={1}
          frameloop="demand"
          onCreated={({ gl }) => {
            // 컨텍스트 손실 복구
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              console.warn('WebGL context lost');
            });
            canvas.addEventListener('webglcontextrestored', () => {
              console.log('WebGL context restored');
            });
          }}
        >
          <LandmarkSceneContent cityId={cityId} />
        </Canvas>
      </Suspense>
    </div>
  );
}

export default LandmarkScene;
