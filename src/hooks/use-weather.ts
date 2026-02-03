/**
 * 현재 날씨 데이터 패칭 훅
 * SWR 기반으로 캐싱 및 재검증 처리
 */

'use client';

import useSWR from 'swr';
import type { WeatherData } from '@/types/weather';
import { useWeatherStore } from '@/stores/use-weather-store';

interface UseWeatherOptions {
  // 좌표 기반 조회
  lat?: number;
  lon?: number;
  // 도시명 기반 조회
  city?: string;
  country?: string;
  // SWR 옵션
  refreshInterval?: number;
  revalidateOnFocus?: boolean;
}

// API fetcher
async function fetcher(url: string): Promise<WeatherData> {
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || '날씨 정보를 가져오는데 실패했습니다.');
  }

  return response.json();
}

// URL 생성
function buildUrl(options: UseWeatherOptions): string | null {
  const { lat, lon, city, country } = options;

  if (lat !== undefined && lon !== undefined) {
    return `/api/weather/current?lat=${lat}&lon=${lon}`;
  }

  if (city) {
    const params = new URLSearchParams({ city });
    if (country) params.append('country', country);
    return `/api/weather/current?${params.toString()}`;
  }

  return null;
}

export function useWeather(options: UseWeatherOptions = {}) {
  const { refreshInterval = 300000, revalidateOnFocus = true } = options;
  const { setWeatherData, setLoading, setError } = useWeatherStore();

  const url = buildUrl(options);

  const { data, error, isLoading, isValidating, mutate } = useSWR<WeatherData>(
    url,
    fetcher,
    {
      refreshInterval,
      revalidateOnFocus,
      dedupingInterval: 60000, // 1분 내 중복 요청 방지
      onSuccess: (data) => {
        // 캐시에 저장
        const cityId =
          options.city || `${options.lat},${options.lon}`;
        setWeatherData(cityId, data);
        setLoading(false);
        setError(null);
      },
      onError: (err) => {
        setError(err.message);
        setLoading(false);
      },
    }
  );

  return {
    weather: data,
    error: error?.message || null,
    isLoading,
    isValidating,
    refresh: mutate,
  };
}

/**
 * 여러 도시 날씨 동시 조회 훅
 */
export function useBulkWeather(
  locations: Array<{ lat: number; lon: number }>,
  options: { refreshInterval?: number } = {}
) {
  const { refreshInterval = 300000 } = options;

  const { data, error, isLoading, mutate } = useSWR(
    locations.length > 0
      ? ['bulk-weather', JSON.stringify(locations)]
      : null,
    async () => {
      const response = await fetch('/api/weather/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locations, type: 'current' }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || '날씨 정보를 가져오는데 실패했습니다.'
        );
      }

      const result = await response.json();
      return result.data as WeatherData[];
    },
    {
      refreshInterval,
      dedupingInterval: 60000,
    }
  );

  return {
    weatherList: data || [],
    error: error?.message || null,
    isLoading,
    refresh: mutate,
  };
}
