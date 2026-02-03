/**
 * 사용자 위치 스토어
 * 브라우저 위치 정보 및 권한 상태 관리
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserLocation, LocationPermission, LocationError } from '@/types/city';

interface LocationState {
  // 현재 위치
  userLocation: UserLocation | null;

  // 권한 상태
  permission: LocationPermission;

  // 에러 정보
  error: LocationError | null;

  // 로딩 상태
  isLocating: boolean;

  // 마지막 업데이트 시간
  lastUpdated: number | null;

  // 액션
  setUserLocation: (location: UserLocation | null) => void;
  setPermission: (permission: LocationPermission) => void;
  setError: (error: LocationError | null) => void;
  setLocating: (locating: boolean) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      userLocation: null,
      permission: 'prompt',
      error: null,
      isLocating: false,
      lastUpdated: null,

      setUserLocation: (location) =>
        set({
          userLocation: location,
          lastUpdated: location ? Date.now() : null,
          error: null,
        }),

      setPermission: (permission) => set({ permission }),

      setError: (error) =>
        set({
          error,
          isLocating: false,
        }),

      setLocating: (locating) => set({ isLocating: locating }),

      clearLocation: () =>
        set({
          userLocation: null,
          error: null,
          lastUpdated: null,
        }),
    }),
    {
      name: 'weather-location',
      partialize: (state) => ({
        userLocation: state.userLocation,
        permission: state.permission,
        lastUpdated: state.lastUpdated,
      }),
    }
  )
);
