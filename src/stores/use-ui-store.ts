/**
 * UI 상태 스토어
 * 사이드바, 모달, 테마 등 UI 관련 상태 관리
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type TemperatureUnit = 'C' | 'F';

interface UIState {
  // 사이드바 상태
  isSidebarOpen: boolean;

  // 검색 모달
  isSearchOpen: boolean;

  // 모바일 바텀시트
  isBottomSheetOpen: boolean;

  // 온도 단위
  temperatureUnit: TemperatureUnit;

  // 3D 효과 활성화 여부
  is3DEnabled: boolean;

  // 파티클 효과 활성화 여부
  isParticlesEnabled: boolean;

  // 액션
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSearch: () => void;
  setSearchOpen: (open: boolean) => void;
  toggleBottomSheet: () => void;
  setBottomSheetOpen: (open: boolean) => void;
  setTemperatureUnit: (unit: TemperatureUnit) => void;
  toggleTemperatureUnit: () => void;
  set3DEnabled: (enabled: boolean) => void;
  setParticlesEnabled: (enabled: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isSidebarOpen: true,
      isSearchOpen: false,
      isBottomSheetOpen: false,
      temperatureUnit: 'C',
      is3DEnabled: true,
      isParticlesEnabled: true,

      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

      setSidebarOpen: (open) => set({ isSidebarOpen: open }),

      toggleSearch: () =>
        set((state) => ({ isSearchOpen: !state.isSearchOpen })),

      setSearchOpen: (open) => set({ isSearchOpen: open }),

      toggleBottomSheet: () =>
        set((state) => ({ isBottomSheetOpen: !state.isBottomSheetOpen })),

      setBottomSheetOpen: (open) => set({ isBottomSheetOpen: open }),

      setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),

      toggleTemperatureUnit: () =>
        set((state) => ({
          temperatureUnit: state.temperatureUnit === 'C' ? 'F' : 'C',
        })),

      set3DEnabled: (enabled) => set({ is3DEnabled: enabled }),

      setParticlesEnabled: (enabled) => set({ isParticlesEnabled: enabled }),
    }),
    {
      name: 'weather-ui',
      partialize: (state) => ({
        temperatureUnit: state.temperatureUnit,
        is3DEnabled: state.is3DEnabled,
        isParticlesEnabled: state.isParticlesEnabled,
      }),
    }
  )
);
