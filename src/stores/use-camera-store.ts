/**
 * 3D 카메라 상태 스토어
 * 지구본 카메라 위치 및 애니메이션 상태 관리
 */

import { create } from 'zustand';
import type { CameraState } from '@/types/three';

interface CameraStoreState {
  // 카메라 상태
  camera: CameraState;

  // 타겟 위치 (애니메이션 목표)
  targetCamera: CameraState | null;

  // 애니메이션 진행 중 여부
  isAnimating: boolean;

  // 자동 회전 상태
  autoRotate: boolean;

  // 현재 포커스된 위치 (위도, 경도)
  focusedLocation: { lat: number; lon: number } | null;

  // 지구 회전 상태 (Y축 회전)
  earthRotation: number;

  // 지구 타겟 회전 (애니메이션 목표)
  targetEarthRotation: number | null;

  // 액션
  setCamera: (camera: CameraState) => void;
  setTargetCamera: (target: CameraState | null) => void;
  setAnimating: (animating: boolean) => void;
  setAutoRotate: (rotate: boolean) => void;
  toggleAutoRotate: () => void;
  setFocusedLocation: (location: { lat: number; lon: number } | null) => void;
  setEarthRotation: (rotation: number) => void;
  setTargetEarthRotation: (rotation: number | null) => void;
  resetCamera: () => void;
  focusOnCity: (lat: number, lon: number) => void;
}

// 기본 카메라 상태
const DEFAULT_CAMERA: CameraState = {
  position: [0, 0, 6],
  target: [0, 0, 0],
  zoom: 1,
};

export const useCameraStore = create<CameraStoreState>((set, get) => ({
  camera: DEFAULT_CAMERA,
  targetCamera: null,
  isAnimating: false,
  autoRotate: true,
  focusedLocation: null,
  earthRotation: 0,
  targetEarthRotation: null,

  setCamera: (camera) => set({ camera }),

  setTargetCamera: (target) => set({ targetCamera: target }),

  setAnimating: (animating) => set({ isAnimating: animating }),

  setAutoRotate: (rotate) => set({ autoRotate: rotate }),

  toggleAutoRotate: () =>
    set((state) => ({ autoRotate: !state.autoRotate })),

  setFocusedLocation: (location) => set({ focusedLocation: location }),

  setEarthRotation: (rotation) => set({ earthRotation: rotation }),

  setTargetEarthRotation: (rotation) => set({ targetEarthRotation: rotation }),

  resetCamera: () =>
    set({
      camera: DEFAULT_CAMERA,
      targetCamera: null,
      isAnimating: false,
      autoRotate: true,
      focusedLocation: null,
      earthRotation: 0,
      targetEarthRotation: null,
    }),

  focusOnCity: (lat, lon) => {
    // 마커 위치 계산: theta = (lon + 180) * PI / 180
    // 마커가 z축 양의 방향(카메라 정면)에 오려면 theta = PI/2
    // 지구 회전 angle: theta + angle = PI/2 → angle = PI/2 - theta
    const theta = (lon + 180) * (Math.PI / 180);
    const targetRotation = Math.PI / 2 - theta;

    // 위도에 따른 카메라 Y 위치 조정 (높은 위도일수록 위에서 바라봄)
    const latRad = lat * (Math.PI / 180);
    const distance = 4.5;
    const cameraY = distance * Math.sin(latRad) * 0.5;
    const cameraZ = distance * Math.cos(latRad * 0.5);

    set({
      targetCamera: {
        position: [0, cameraY, cameraZ],
        target: [0, 0, 0],
        zoom: 1.5,
      },
      targetEarthRotation: targetRotation,
      isAnimating: true,
      autoRotate: false,
      focusedLocation: { lat, lon },
    });
  },
}));
