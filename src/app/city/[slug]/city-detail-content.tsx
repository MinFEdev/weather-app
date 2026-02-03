'use client';

/**
 * 도시 상세 페이지 클라이언트 컴포넌트
 */

import { useEffect } from 'react';
import Link from 'next/link';
import { m } from 'motion/react';
import { ArrowLeft, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassPanel } from '@/components/layout/glass-panel';
import { WeatherCard } from '@/components/weather/weather-card';
import { ForecastList } from '@/components/weather/forecast-list';
import { HourlyForecast } from '@/components/weather/hourly-forecast';
import { TemperatureChart } from '@/components/weather/temperature-chart';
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
        <m.header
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
        </m.header>

        {/* 메인 콘텐츠 */}
        <m.div
          className="grid gap-6 lg:grid-cols-3"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* 왼쪽 영역: 현재 날씨 + 시간별 예보 */}
          <div className="min-w-0 lg:col-span-2 flex flex-col gap-6">
            {/* 현재 날씨 */}
            <m.div className="min-w-0" variants={staggerItem}>
              {weather ? (
                <WeatherCard city={city} weather={weather} className="max-w-none" showDetailLink={false} />
              ) : (
                <ErrorState
                  type="api"
                  message="날씨 데이터를 불러올 수 없습니다."
                />
              )}
            </m.div>

            {/* 시간별 예보 */}
            <m.div className="min-w-0" variants={staggerItem}>
              {forecast ? (
                <HourlyForecast
                  forecasts={forecast.list}
                  timezone={forecast.city.timezone}
                />
              ) : (
                <ErrorState
                  type="api"
                  message="시간별 예보를 불러올 수 없습니다."
                />
              )}
            </m.div>
          </div>

          {/* 오른쪽 영역: 5일 예보 + 온도 변화 차트 */}
          <div className="min-w-0 flex flex-col gap-6">
            {/* 5일 예보 */}
            <m.div className="min-w-0" variants={staggerItem}>
              {dailyForecasts.length > 0 ? (
                <ForecastList forecasts={dailyForecasts} />
              ) : (
                <ErrorState
                  type="api"
                  message="예보 데이터를 불러올 수 없습니다."
                />
              )}
            </m.div>

            {/* 온도 변화 차트 */}
            <m.div className="min-w-0" variants={staggerItem}>
              {dailyForecasts.length > 0 ? (
                <TemperatureChart forecasts={dailyForecasts} />
              ) : (
                <ErrorState
                  type="api"
                  message="온도 데이터를 불러올 수 없습니다."
                />
              )}
            </m.div>
          </div>

          {/* 도시 정보 */}
          <m.div className="min-w-0 md:col-span-2 lg:col-span-3" variants={staggerItem}>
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
          </m.div>
        </m.div>
      </div>
    </div>
  );
}

export default CityDetailContent;
