'use client';

/**
 * 메인 페이지 클라이언트 컴포넌트
 * 3D 씬 + UI 컴포넌트 통합
 */

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, m } from 'motion/react';
import { cn } from '@/lib/utils';
import { Scene } from '@/components/three/scene';
import { CityMarkers, CurrentLocationMarker } from '@/components/three/markers';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { MobileBottomSheet } from '@/components/layout/mobile-nav';
import { WeatherCard } from '@/components/weather/weather-card';
import { ForecastList } from '@/components/weather/forecast-list';
import { LoadingSpinner, WeatherCardSkeleton, ForecastListSkeleton } from '@/components/layout/loading-state';
import { ErrorState } from '@/components/layout/error-state';
import { CITIES } from '@/lib/constants/cities';
import { useWeatherStore } from '@/stores/use-weather-store';
import { useUIStore } from '@/stores/use-ui-store';
import { useCameraStore } from '@/stores/use-camera-store';
import { useGeolocation } from '@/hooks/use-geolocation';
import { useWeather } from '@/hooks/use-weather';
import { useForecast } from '@/hooks/use-forecast';
import { groupForecastByDay } from '@/lib/weather-helpers';
import { fadeInUp, slideInFromRight } from '@/lib/motion';
import type { City } from '@/types/city';
import type { WeatherData } from '@/types/weather';

interface MainContentProps {
  initialWeatherData: Record<string, WeatherData>;
}

export function MainContent({ initialWeatherData }: MainContentProps) {
  const router = useRouter();

  // 스토어
  const { selectedCity, setSelectedCity, setWeatherData, getWeatherData } = useWeatherStore();
  const { isSidebarOpen } = useUIStore();
  const { focusOnCity } = useCameraStore();

  // 위치 정보
  const { requestLocation } = useGeolocation();

  // 선택된 도시의 날씨 및 예보 데이터
  const { weather, isLoading: isWeatherLoading, error: weatherError } = useWeather(
    selectedCity ? { lat: selectedCity.lat, lon: selectedCity.lon } : undefined
  );
  const { forecast, dailyForecast, isLoading: isForecastLoading, error: forecastError } = useForecast(
    selectedCity ? { lat: selectedCity.lat, lon: selectedCity.lon } : undefined
  );

  // 초기 날씨 데이터를 스토어에 설정
  useEffect(() => {
    Object.entries(initialWeatherData).forEach(([cityId, data]) => {
      setWeatherData(cityId, data);
    });
  }, [initialWeatherData, setWeatherData]);

  // 컴포넌트 마운트 시 위치 권한 요청
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  // 도시 선택 핸들러
  const handleCitySelect = useCallback(
    (city: City) => {
      setSelectedCity(city);
      focusOnCity(city.lat, city.lon);
    },
    [setSelectedCity, focusOnCity]
  );

  // 도시 상세 페이지 이동
  const handleCityClick = useCallback(
    (city: City) => {
      setSelectedCity(city);
      focusOnCity(city.lat, city.lon);
      // 상세 페이지로 이동하려면 주석 해제
      // router.push(`/city/${city.id}`);
    },
    [setSelectedCity, focusOnCity]
  );

  return (
    <div className="min-h-screen bg-space overflow-hidden">
      {/* 3D 씬 */}
      <Scene>
        <CityMarkers cities={CITIES} onCityClick={handleCityClick} />
        <CurrentLocationMarker />
      </Scene>

      {/* UI 레이어 */}
      <div className="relative z-10">
        {/* 헤더 */}
        <Header onCitySelect={handleCitySelect} />

        {/* 사이드바 (데스크톱) */}
        <Sidebar onCitySelect={handleCitySelect} />

        {/* 모바일 바텀시트 */}
        <MobileBottomSheet onCitySelect={handleCitySelect} />

        {/* 날씨 정보 패널 */}
        <AnimatePresence mode="wait">
          {selectedCity && (
            <m.div
              key={selectedCity.id}
              className={cn(
                'fixed top-20 flex flex-col gap-4 overflow-y-auto',
                // 모바일: 전체 너비, 바텀 탭 바 위에 위치
                'left-2 right-2 bottom-20 w-auto',
                // 데스크톱: 오른쪽 고정, 320px 너비
                'md:left-auto md:right-4 md:bottom-4 md:w-80',
                isSidebarOpen && 'lg:right-4'
              )}
              variants={slideInFromRight}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* 현재 날씨 카드 */}
              {isWeatherLoading ? (
                <WeatherCardSkeleton />
              ) : weatherError ? (
                <ErrorState
                  type="api"
                  message={weatherError.message}
                />
              ) : weather ? (
                <m.div variants={fadeInUp}>
                  <WeatherCard city={selectedCity} weather={weather} />
                </m.div>
              ) : null}

              {/* 5일 예보 */}
              {isForecastLoading ? (
                <ForecastListSkeleton />
              ) : forecastError ? (
                <ErrorState
                  type="api"
                  message={forecastError.message}
                />
              ) : dailyForecast && dailyForecast.length > 0 ? (
                <m.div variants={fadeInUp}>
                  <ForecastList forecasts={dailyForecast} />
                </m.div>
              ) : null}
            </m.div>
          )}
        </AnimatePresence>

        {/* 선택된 도시가 없을 때 안내 */}
        {!selectedCity && (
          <m.div
            className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 glass-card px-6 py-3"
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
          >
            <p className="text-sm text-starlight text-center">
              <span className="hidden md:inline">
                지구본의 도시 마커를 클릭하거나 사이드바에서 도시를 선택하세요
              </span>
              <span className="md:hidden">
                하단 메뉴에서 도시를 선택하세요
              </span>
            </p>
          </m.div>
        )}
      </div>
    </div>
  );
}

export default MainContent;
