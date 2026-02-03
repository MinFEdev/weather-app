'use client';

/**
 * 모바일 날씨 바텀시트 컴포넌트
 * 드래그로 확장/축소 가능한 바텀시트
 */

import { useState, useCallback } from 'react';
import { m, AnimatePresence, useMotionValue, useTransform, PanInfo } from 'motion/react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { WeatherCard } from './weather-card';
import { ForecastList } from './forecast-list';
import { HourlyForecast } from './hourly-forecast';
import { TemperatureChart } from './temperature-chart';
import { WeatherIcon } from './weather-icon';
import { ErrorState } from '@/components/layout/error-state';
import { GlassPanel } from '@/components/layout/glass-panel';
import { useUIStore } from '@/stores/use-ui-store';
import { groupForecastByDay, formatTemperature, getConditionLabel } from '@/lib/weather-helpers';
import { getWeatherCondition } from '@/types/weather';
import type { City } from '@/types/city';
import type { WeatherData, ForecastData, WeatherIcon as WeatherIconType } from '@/types/weather';

interface WeatherBottomSheetProps {
  city: City;
  weather: WeatherData | null;
  forecast: ForecastData | null;
}

// 바텀시트 높이 상수
const COLLAPSED_HEIGHT = 120; // 접힌 상태
const EXPANDED_HEIGHT = 'calc(100vh - 6rem)'; // 펼친 상태 (헤더 아래)

export function WeatherBottomSheet({
  city,
  weather,
  forecast,
}: WeatherBottomSheetProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isBottomSheetOpen, setBottomSheetOpen } = useUIStore();

  // 드래그 모션 값
  const y = useMotionValue(0);

  // 일별 예보 변환
  const dailyForecasts = forecast
    ? groupForecastByDay(forecast.list, forecast.city.timezone)
    : [];

  // 드래그 종료 핸들러
  const handleDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      const threshold = 50; // 드래그 임계값
      const velocity = info.velocity.y;
      const offset = info.offset.y;

      if (velocity < -500 || offset < -threshold) {
        // 위로 스와이프 → 확장
        setIsExpanded(true);
        setBottomSheetOpen(true);
      } else if (velocity > 500 || offset > threshold) {
        // 아래로 스와이프 → 축소
        setIsExpanded(false);
        setBottomSheetOpen(false);
      }

      // 위치 리셋
      y.set(0);
    },
    [setBottomSheetOpen, y]
  );

  // 토글 핸들러
  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => {
      const newState = !prev;
      setBottomSheetOpen(newState);
      return newState;
    });
  }, [setBottomSheetOpen]);

  // 날씨 조건
  const condition = weather
    ? getWeatherCondition(weather.weather[0].id)
    : 'clear';
  const conditionLabel = weather
    ? getConditionLabel(condition)
    : '';

  return (
    <m.div
      className="fixed left-0 right-0 bottom-0 z-30"
      initial={{ y: 0 }}
      animate={{
        height: isExpanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT,
      }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
    >
      <m.div
        className="h-full rounded-t-2xl overflow-hidden backdrop-blur-xl bg-black/60 border-t border-white/10"
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        style={{ y }}
      >
        {/* 드래그 핸들 */}
        <div
          className="flex justify-center py-2 cursor-grab active:cursor-grabbing"
          onClick={toggleExpand}
        >
          <div className="w-12 h-1 rounded-full bg-white/30" />
        </div>

        {/* 접힌 상태: 미니 날씨 정보 */}
        <AnimatePresence mode="wait">
          {!isExpanded && weather && (
            <m.div
              key="collapsed"
              className="px-4 pb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <WeatherIcon
                    iconCode={weather.weather[0].icon as WeatherIconType}
                    size="lg"
                  />
                  <div>
                    <p className="text-3xl font-display text-starlight">
                      {formatTemperature(weather.main.temp, 'C')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {weather.weather[0].description}
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleExpand}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronUp className="w-5 h-5 text-starlight" />
                </button>
              </div>
            </m.div>
          )}

          {/* 펼친 상태: 전체 날씨 정보 */}
          {isExpanded && (
            <m.div
              key="expanded"
              className="px-4 pb-safe overflow-y-auto h-[calc(100%-2rem)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* 닫기 버튼 */}
              <div className="flex justify-end mb-2">
                <button
                  onClick={toggleExpand}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronDown className="w-5 h-5 text-starlight" />
                </button>
              </div>

              <div className="space-y-4 pb-8">
                {/* 현재 날씨 */}
                {weather ? (
                  <WeatherCard
                    city={city}
                    weather={weather}
                    className="bg-transparent border-none shadow-none"
                    showDetailLink={false}
                  />
                ) : (
                  <ErrorState
                    type="api"
                    message="날씨 데이터를 불러올 수 없습니다."
                  />
                )}

                {/* 시간별 예보 */}
                {forecast && (
                  <HourlyForecast
                    forecasts={forecast.list}
                    timezone={forecast.city.timezone}
                    className="bg-white/5"
                  />
                )}

                {/* 5일 예보 */}
                {dailyForecasts.length > 0 && (
                  <ForecastList
                    forecasts={dailyForecasts}
                    className="bg-white/5"
                  />
                )}

                {/* 온도 차트 */}
                {dailyForecasts.length > 0 && (
                  <TemperatureChart
                    forecasts={dailyForecasts}
                    className="bg-white/5"
                  />
                )}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </m.div>
    </m.div>
  );
}

export default WeatherBottomSheet;
