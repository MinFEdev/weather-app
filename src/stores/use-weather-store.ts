/**
 * 날씨 데이터 스토어
 * 현재 선택된 도시의 날씨 정보 관리
 */

import { create } from 'zustand';
import type { WeatherData, ForecastData } from '@/types/weather';
import type { City } from '@/types/city';

interface WeatherState {
  // 현재 선택된 도시
  selectedCity: City | null;

  // 날씨 데이터 캐시 (도시 ID 기준)
  weatherCache: Map<string, WeatherData>;
  forecastCache: Map<string, ForecastData>;

  // 로딩 상태
  isLoading: boolean;
  error: string | null;

  // 액션
  setSelectedCity: (city: City | null) => void;
  setWeatherData: (cityId: string, data: WeatherData) => void;
  setForecastData: (cityId: string, data: ForecastData) => void;
  getWeatherData: (cityId: string) => WeatherData | undefined;
  getForecastData: (cityId: string) => ForecastData | undefined;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearCache: () => void;
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
  selectedCity: null,
  weatherCache: new Map(),
  forecastCache: new Map(),
  isLoading: false,
  error: null,

  setSelectedCity: (city) => set({ selectedCity: city }),

  setWeatherData: (cityId, data) =>
    set((state) => {
      const newCache = new Map(state.weatherCache);
      newCache.set(cityId, data);
      return { weatherCache: newCache };
    }),

  setForecastData: (cityId, data) =>
    set((state) => {
      const newCache = new Map(state.forecastCache);
      newCache.set(cityId, data);
      return { forecastCache: newCache };
    }),

  getWeatherData: (cityId) => get().weatherCache.get(cityId),

  getForecastData: (cityId) => get().forecastCache.get(cityId),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  clearCache: () =>
    set({
      weatherCache: new Map(),
      forecastCache: new Map(),
    }),
}));
