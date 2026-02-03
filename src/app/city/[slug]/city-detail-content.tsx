'use client';

/**
 * 도시 상세 페이지 클라이언트 컴포넌트
 */

import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassPanel } from '@/components/layout/glass-panel';
import { WeatherCard } from '@/components/weather/weather-card';
import { ForecastList } from '@/components/weather/forecast-list';
import { ErrorState } from '@/components/layout/error-state';
import { useWeatherStore } from '@/stores/use-weather-store';
import { groupForecastByDay } from '@/lib/weather-helpers';
import { fadeInUp, staggerContainer, staggerItem } from '@/lib/motion';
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

  // 일별 예보 변환
  const dailyForecasts = forecast
    ? groupForecastByDay(forecast.list, forecast.city.timezone)
    : [];

  return (
    <div className="min-h-screen bg-space">
      {/* 배경 그라데이션 */}
      <div className="fixed inset-0 bg-space-radial opacity-50" />

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* 헤더 */}
        <motion.header
          className="flex items-center gap-4 mb-8"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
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

          <div>
            <h1 className="font-display text-3xl text-gradient-gold font-semibold">
              {city.nameKo}
            </h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {city.name}, {city.countryKo}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {city.timezone}
              </span>
            </div>
          </div>
        </motion.header>

        {/* 메인 콘텐츠 */}
        <motion.div
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* 현재 날씨 */}
          <motion.div className="lg:col-span-2" variants={staggerItem}>
            {weather ? (
              <WeatherCard city={city} weather={weather} className="max-w-none" />
            ) : (
              <ErrorState
                type="api"
                message="날씨 데이터를 불러올 수 없습니다."
              />
            )}
          </motion.div>

          {/* 5일 예보 */}
          <motion.div variants={staggerItem}>
            {dailyForecasts.length > 0 ? (
              <ForecastList forecasts={dailyForecasts} />
            ) : (
              <ErrorState
                type="api"
                message="예보 데이터를 불러올 수 없습니다."
              />
            )}
          </motion.div>

          {/* 추가 정보 */}
          <motion.div className="md:col-span-2 lg:col-span-3" variants={staggerItem}>
            <GlassPanel variant="card" className="p-6">
              <h2 className="font-display text-xl text-starlight mb-4">
                도시 정보
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">좌표</p>
                  <p className="text-sm text-starlight font-mono">
                    {city.lat.toFixed(4)}°, {city.lon.toFixed(4)}°
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">국가</p>
                  <p className="text-sm text-starlight">
                    {city.countryKo} ({city.country})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">시간대</p>
                  <p className="text-sm text-starlight">{city.timezone}</p>
                </div>
                {city.population && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">인구</p>
                    <p className="text-sm text-starlight">
                      {city.population.toLocaleString()}명
                    </p>
                  </div>
                )}
              </div>
            </GlassPanel>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default CityDetailContent;
