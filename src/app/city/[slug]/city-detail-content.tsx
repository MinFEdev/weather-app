'use client';

/**
 * 도시 상세 페이지 클라이언트 컴포넌트
 * 3D 랜드마크 배경 + 날씨 정보 오버레이
 */

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { m } from 'motion/react';
import { ArrowLeft, MapPin, Clock, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LandmarkScene } from '@/components/three/landmarks';
import { DesktopWeatherPanels } from '@/components/weather/desktop-weather-panels';
import { WeatherBottomSheet } from '@/components/weather/weather-bottom-sheet';
import { useWeatherStore } from '@/stores/use-weather-store';
import { useUIStore } from '@/stores/use-ui-store';
import { getLandmarkById, hasLandmark } from '@/lib/constants/landmarks';
import { fadeInUp } from '@/lib/motion';
import type { City } from '@/types/city';
import type { WeatherData, ForecastData } from '@/types/weather';

interface CityDetailContentProps {
  city: City;
  weather: WeatherData | null;
  forecast: ForecastData | null;
}

export function CityDetailContent({
  city,
  weather,
  forecast,
}: CityDetailContentProps) {
  const { setSelectedCity, setWeatherData, setForecastData } = useWeatherStore();
  const { is3DEnabled } = useUIStore();

  // 랜드마크 정보
  const landmark = useMemo(() => getLandmarkById(city.id), [city.id]);
  const hasLandmarkModel = useMemo(() => hasLandmark(city.id), [city.id]);

  // 스토어에 데이터 설정
  useEffect(() => {
    setSelectedCity(city);
    if (weather) {
      setWeatherData(city.id, weather);
    }
    if (forecast) {
      setForecastData(city.id, forecast);
    }
  }, [city, weather, forecast, setSelectedCity, setWeatherData, setForecastData]);

  return (
    <div className="min-h-screen bg-space overflow-hidden">
      {/* 3D 랜드마크 배경 (z-0) */}
      {is3DEnabled && hasLandmarkModel && <LandmarkScene cityId={city.id} />}

      {/* 폴백 배경 (3D 비활성화 또는 랜드마크 없음) */}
      {(!is3DEnabled || !hasLandmarkModel) && (
        <div className="fixed inset-0 bg-space-radial opacity-50" />
      )}

      {/* UI 레이어 (z-10) */}
      <div className="relative z-10">
        {/* 헤더 (fixed top) */}
        <m.header
          className="fixed top-0 left-0 right-0 z-20 backdrop-blur-xl bg-black/40 border-b border-white/10"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-starlight hover:bg-white/10"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="sr-only">뒤로 가기</span>
                </Button>
              </Link>

              <div className="flex-1">
                <h1 className="font-display text-2xl md:text-3xl text-gradient-gold font-semibold">
                  {city.nameKo}
                </h1>
                <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    {city.name}, {city.countryKo}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    {city.timezone}
                  </span>
                  {hasLandmarkModel && (
                    <span className="flex items-center gap-1 text-brass">
                      <Landmark className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      {landmark.nameKo}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </m.header>

        {/* 데스크톱: fixed 패널들 */}
        <div className="hidden lg:block">
          <DesktopWeatherPanels city={city} weather={weather} forecast={forecast} />
        </div>

        {/* 모바일/태블릿: 바텀시트 */}
        <div className="lg:hidden">
          <WeatherBottomSheet city={city} weather={weather} forecast={forecast} />
        </div>
      </div>
    </div>
  );
}

export default CityDetailContent;
