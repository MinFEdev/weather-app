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

  // 액션
  setCamera: (camera: CameraState) => void;
  setTargetCamera: (target: CameraState | null) => void;
  setAnimating: (animating: boolean) => void;
  setAutoRotate: (rotate: boolean) => void;
  toggleAutoRotate: () => void;
  setFocusedLocation: (location: { lat: number; lon: number } | null) => void;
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

  setCamera: (camera) => set({ camera }),

  setTargetCamera: (target) => set({ targetCamera: target }),

  setAnimating: (animating) => set({ isAnimating: animating }),

  setAutoRotate: (rotate) => set({ autoRotate: rotate }),

  toggleAutoRotate: () =>
    set((state) => ({ autoRotate: !state.autoRotate })),

  setFocusedLocation: (location) => set({ focusedLocation: location }),

  resetCamera: () =>
    set({
      camera: DEFAULT_CAMERA,
      targetCamera: null,
      isAnimating: false,
      autoRotate: true,
      focusedLocation: null,
    }),

  focusOnCity: (lat, lon) => {
    const { camera } = get();

    // 위도/경도를 카메라 위치로 변환
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);

    const distance = 4; // 줌인 거리
    const x = -(distance * Math.sin(phi) * Math.cos(theta));
    const y = distance * Math.cos(phi);
    const z = distance * Math.sin(phi) * Math.sin(theta);

    set({
      targetCamera: {
        position: [x, y, z],
        target: [0, 0, 0],
        zoom: 1.5,
      },
      isAnimating: true,
      autoRotate: false,
      focusedLocation: { lat, lon },
    });
  },
}));
