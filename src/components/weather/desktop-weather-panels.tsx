'use client';

/**
 * 데스크톱 날씨 패널 컴포넌트
 * 3D 랜드마크 배경 위에 fixed 패널로 표시
 */

import { m } from 'motion/react';
import { WeatherCard } from './weather-card';
import { ForecastList } from './forecast-list';
import { HourlyForecast } from './hourly-forecast';
import { TemperatureChart } from './temperature-chart';
import { ErrorState } from '@/components/layout/error-state';
import { groupForecastByDay } from '@/lib/weather-helpers';
import { fadeInUp } from '@/lib/motion';
import type { City } from '@/types/city';
import type { WeatherData, ForecastData } from '@/types/weather';

interface DesktopWeatherPanelsProps {
  city: City;
  weather: WeatherData | null;
  forecast: ForecastData | null;
}

export function DesktopWeatherPanels({
  city,
  weather,
  forecast,
}: DesktopWeatherPanelsProps) {
  // 일별 예보 변환
  const dailyForecasts = forecast
    ? groupForecastByDay(forecast.list, forecast.city.timezone)
    : [];

  return (
    <>
      {/* 왼쪽 하단: 현재 날씨 카드 */}
      <m.div
        className="fixed left-6 bottom-6 w-80 z-20"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.2 }}
      >
        {weather ? (
          <WeatherCard
            city={city}
            weather={weather}
            className="backdrop-blur-xl bg-black/40"
            showDetailLink={false}
          />
        ) : (
          <ErrorState type="api" message="날씨 데이터를 불러올 수 없습니다." />
        )}
      </m.div>

      {/* 오른쪽: 5일 예보 + 온도 차트 */}
      <m.div
        className="fixed right-6 top-24 bottom-6 w-80 z-20 flex flex-col gap-4 overflow-y-auto scrollbar-thin"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.3 }}
      >
        {/* 5일 예보 */}
        {dailyForecasts.length > 0 ? (
          <ForecastList
            forecasts={dailyForecasts}
            className="backdrop-blur-xl bg-black/40"
          />
        ) : (
          <ErrorState type="api" message="예보 데이터를 불러올 수 없습니다." />
        )}

        {/* 온도 변화 차트 */}
        {dailyForecasts.length > 0 && (
          <TemperatureChart
            forecasts={dailyForecasts}
            className="backdrop-blur-xl bg-black/40"
          />
        )}
      </m.div>

      {/* 하단 중앙: 시간별 예보 */}
      <m.div
        className="fixed left-[22rem] right-[22rem] bottom-6 z-20"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.4 }}
      >
        {forecast ? (
          <HourlyForecast
            forecasts={forecast.list}
            timezone={forecast.city.timezone}
            className="backdrop-blur-xl bg-black/40"
          />
        ) : (
          <ErrorState
            type="api"
            message="시간별 예보를 불러올 수 없습니다."
          />
        )}
      </m.div>
    </>
  );
}

export default DesktopWeatherPanels;
