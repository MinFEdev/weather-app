'use client';

/**
 * 랜드마크 3D 씬 컴포넌트
 * 도시 상세 페이지의 배경으로 사용
 */

import { Suspense, useRef, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { useUIStore } from '@/stores/use-ui-store';
import { LandmarkModel, FallbackModel } from './landmark-model';
import { LandmarkBase } from './landmark-base';
import { LoadingSpinner } from '@/components/layout/loading-state';
import type { LandmarkSceneProps } from '@/types/landmark';

// 간단한 에러 바운더리 (클래스 컴포넌트)
import { Component, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// 모바일 감지
function useIsMobile() {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

// 조명 설정
function LandmarkLighting() {
  return (
    <>
      {/* 주 환경광 */}
      <ambientLight intensity={0.6} color="#ffffff" />

      {/* 스팟 조명 - 랜드마크 강조 */}
      <spotLight
        position={[5, 8, 5]}
        color="#e5c76b"
        intensity={1.2}
        angle={0.4}
        penumbra={0.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* 반구광 - 하늘/땅 그라데이션 */}
      <hemisphereLight color="#fff5e6" groundColor="#1a1a2e" intensity={0.4} />

      {/* 보조 조명 (뒤쪽) */}
      <pointLight position={[-3, 3, -3]} color="#6b9dd0" intensity={0.3} />
    </>
  );
}

// 배경 별 효과
function SpaceBackground() {
  return (
    <Stars
      radius={50}
      depth={30}
      count={3000}
      factor={3}
      saturation={0}
      fade
      speed={0.3}
    />
  );
}

// 카메라 자동 회전 컨트롤러
function AutoRotateController() {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  return (
    <OrbitControls
      ref={controlsRef}
      autoRotate
      autoRotateSpeed={0.5}
      enablePan={false}
      enableZoom={true}
      enableRotate={true}
      minDistance={2}
      maxDistance={8}
      minPolarAngle={Math.PI / 6} // 30도 - 위에서 내려다보는 각도 제한
      maxPolarAngle={Math.PI / 2.2} // 약 82도 - 너무 아래에서 보지 않도록
      rotateSpeed={0.5}
      zoomSpeed={0.8}
      dampingFactor={0.05}
      enableDamping
    />
  );
}

// 3D 씬 내용물
function LandmarkSceneContent({ cityId }: { cityId: string }) {
  const { is3DEnabled } = useUIStore();

  if (!is3DEnabled) {
    return null;
  }

  return (
    <>
      <LandmarkLighting />
      <SpaceBackground />
      <Environment preset="night" />
      <AutoRotateController />

      {/* 랜드마크 모델 */}
      <ModelErrorBoundary fallback={<FallbackModel />}>
        <Suspense fallback={<FallbackModel />}>
          <LandmarkModel cityId={cityId} />
        </Suspense>
      </ModelErrorBoundary>

      {/* 베이스 플랫폼 */}
      <LandmarkBase />
    </>
  );
}

/**
 * 랜드마크 3D 씬 메인 컴포넌트
 */
export function LandmarkScene({ cityId, className = '' }: LandmarkSceneProps) {
  const isMobile = useIsMobile();
  const { is3DEnabled } = useUIStore();

  if (!is3DEnabled) {
    return null;
  }

  return (
    <div className={`fixed inset-0 z-0 ${className}`}>
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-background">
            <LoadingSpinner message="3D 랜드마크 로딩 중..." size="lg" />
          </div>
        }
      >
        <Canvas
          camera={{
            position: [0, 2, 5],
            fov: 45,
            near: 0.1,
            far: 1000,
          }}
          gl={{
            antialias: !isMobile, // 모바일에서 안티앨리어싱 비활성화
            alpha: true,
            powerPreference: 'high-performance',
          }}
          dpr={isMobile ? 1 : [1, 2]} // 모바일 DPR 제한
          shadows={!isMobile} // 모바일에서 그림자 비활성화
          frameloop="demand" // 필요할 때만 렌더링
        >
          <LandmarkSceneContent cityId={cityId} />
          <Preload all />
        </Canvas>
      </Suspense>
    </div>
  );
}

export default LandmarkScene;
