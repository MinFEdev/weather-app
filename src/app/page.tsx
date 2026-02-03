/**
 * 메인 페이지
 * 3D 지구본 + 도시 마커 + 날씨 정보
 */

import { Suspense } from 'react';
import { CITIES } from '@/lib/constants/cities';
import { getBulkWeather } from '@/lib/api/weather-client';
import { MainContent } from './main-content';
import { LoadingSpinner } from '@/components/layout/loading-state';

// 5분마다 재검증
export const revalidate = 300;

/**
 * 서버에서 초기 날씨 데이터 fetch
 */
async function getInitialWeatherData() {
  try {
    // 주요 도시 20개의 좌표 추출
    const locations = CITIES.map((city) => ({
      lat: city.lat,
      lon: city.lon,
    }));

    // 벌크 API로 한 번에 조회
    const weatherData = await getBulkWeather(locations);

    // 도시 ID와 날씨 데이터 매핑
    const weatherMap: Record<string, typeof weatherData[0]> = {};
    CITIES.forEach((city, index) => {
      if (weatherData[index]) {
        weatherMap[city.id] = weatherData[index];
      }
    });

    return weatherMap;
  } catch (error) {
    console.error('초기 날씨 데이터 로딩 실패:', error);
    return {};
  }
}

export default async function HomePage() {
  // 서버에서 초기 데이터 fetch
  const initialWeatherData = await getInitialWeatherData();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-space flex items-center justify-center">
          <LoadingSpinner message="날씨 데이터 로딩 중..." size="lg" />
        </div>
      }
    >
      <MainContent initialWeatherData={initialWeatherData} />
    </Suspense>
  );
}
