/**
 * 5일 예보 데이터 패칭 훅
 * SWR 기반으로 캐싱 및 재검증 처리
 */

'use client';

import useSWR from 'swr';
import type { ForecastData, DailyForecast } from '@/types/weather';
import { useWeatherStore } from '@/stores/use-weather-store';
import { groupForecastByDay } from '@/lib/weather-helpers';

interface UseForecastOptions {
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
async function fetcher(url: string): Promise<ForecastData> {
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || '예보 정보를 가져오는데 실패했습니다.');
  }

  return response.json();
}

// URL 생성
function buildUrl(options: UseForecastOptions): string | null {
  const { lat, lon, city, country } = options;

  if (lat !== undefined && lon !== undefined) {
    return `/api/weather/forecast?lat=${lat}&lon=${lon}`;
  }

  if (city) {
    const params = new URLSearchParams({ city });
    if (country) params.append('country', country);
    return `/api/weather/forecast?${params.toString()}`;
  }

  return null;
}

export function useForecast(options: UseForecastOptions = {}) {
  const { refreshInterval = 300000, revalidateOnFocus = true } = options;
  const { setForecastData } = useWeatherStore();

  const url = buildUrl(options);

  const { data, error, isLoading, isValidating, mutate } = useSWR<ForecastData>(
    url,
    fetcher,
    {
      refreshInterval,
      revalidateOnFocus,
      dedupingInterval: 60000,
      onSuccess: (data) => {
        const cityId = options.city || `${options.lat},${options.lon}`;
        setForecastData(cityId, data);
      },
    }
  );

  // 일별 예보로 변환
  const dailyForecast: DailyForecast[] = data
    ? groupForecastByDay(data.list, data.city.timezone)
    : [];

  return {
    forecast: data,
    dailyForecast,
    error: error?.message || null,
    isLoading,
    isValidating,
    refresh: mutate,
  };
}

/**
 * 여러 도시 예보 동시 조회 훅
 */
export function useBulkForecast(
  locations: Array<{ lat: number; lon: number }>,
  options: { refreshInterval?: number } = {}
) {
  const { refreshInterval = 300000 } = options;

  const { data, error, isLoading, mutate } = useSWR(
    locations.length > 0
      ? ['bulk-forecast', JSON.stringify(locations)]
      : null,
    async () => {
      const response = await fetch('/api/weather/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locations, type: 'forecast' }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || '예보 정보를 가져오는데 실패했습니다.'
        );
      }

      const result = await response.json();
      return result.data as ForecastData[];
    },
    {
      refreshInterval,
      dedupingInterval: 60000,
    }
  );

  return {
    forecastList: data || [],
    error: error?.message || null,
    isLoading,
    refresh: mutate,
  };
}
