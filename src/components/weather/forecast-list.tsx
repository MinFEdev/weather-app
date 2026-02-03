'use client';

/**
 * 5일 예보 리스트 컴포넌트
 */

import { motion } from 'motion/react';
import { Droplets } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  staggerContainer,
  staggerItem,
  fadeInUp,
} from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import {
  formatTemperature,
  celsiusToFahrenheit,
  formatPrecipitation,
} from '@/lib/weather-helpers';
import { getTemperatureColor } from '@/lib/constants/weather-colors';
import { WeatherIcon } from './weather-icon';
import { GlassPanel } from '@/components/layout/glass-panel';
import type { DailyForecast } from '@/types/weather';
import type { WeatherIcon as WeatherIconType } from '@/types/weather';

interface ForecastListProps {
  forecasts: DailyForecast[];
  className?: string;
}

/**
 * 5일 예보 리스트 컴포넌트
 */
export function ForecastList({ forecasts, className }: ForecastListProps) {
  const { temperatureUnit } = useUIStore();

  return (
    <GlassPanel variant="card" className={cn('p-4', className)} animated>
      <motion.h3
        className="font-display text-lg text-starlight mb-4"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
      >
        5일 예보
      </motion.h3>

      <motion.ul
        className="space-y-2"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {forecasts.map((forecast, index) => {
          const tempMin = temperatureUnit === 'F'
            ? celsiusToFahrenheit(forecast.tempMin)
            : forecast.tempMin;
          const tempMax = temperatureUnit === 'F'
            ? celsiusToFahrenheit(forecast.tempMax)
            : forecast.tempMax;

          const minColor = getTemperatureColor(forecast.tempMin);
          const maxColor = getTemperatureColor(forecast.tempMax);

          return (
            <motion.li
              key={index}
              className="flex items-center justify-between py-3 border-b border-white/5 last:border-0"
              variants={staggerItem}
            >
              {/* 요일 */}
              <div className="w-12">
                <p className="text-sm text-starlight font-medium">
                  {index === 0 ? '오늘' : forecast.dayOfWeek}
                </p>
              </div>

              {/* 강수 확률 */}
              <div className="flex items-center gap-1 w-16">
                {forecast.pop > 0 && (
                  <>
                    <Droplets className="w-3.5 h-3.5 text-weather-rain" />
                    <span className="text-xs text-weather-rain">
                      {formatPrecipitation(forecast.pop)}
                    </span>
                  </>
                )}
              </div>

              {/* 날씨 아이콘 */}
              <div className="flex items-center justify-center w-10">
                <WeatherIcon
                  iconCode={forecast.icon as WeatherIconType}
                  size="sm"
                  animated={false}
                />
              </div>

              {/* 온도 범위 */}
              <div className="flex items-center gap-3 w-24 justify-end">
                <span
                  className="font-mono text-sm"
                  style={{ color: maxColor }}
                >
                  {formatTemperature(tempMax, temperatureUnit)}
                </span>
                <span
                  className="font-mono text-sm opacity-60"
                  style={{ color: minColor }}
                >
                  {formatTemperature(tempMin, temperatureUnit)}
                </span>
              </div>
            </motion.li>
          );
        })}
      </motion.ul>
    </GlassPanel>
  );
}

/**
 * 시간별 예보 아이템
 */
export function HourlyForecastItem({
  time,
  iconCode,
  temp,
  pop,
}: {
  time: string;
  iconCode: WeatherIconType;
  temp: number;
  pop: number;
}) {
  const { temperatureUnit } = useUIStore();
  const displayTemp = temperatureUnit === 'F' ? celsiusToFahrenheit(temp) : temp;
  const tempColor = getTemperatureColor(temp);

  return (
    <motion.div
      className="flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5 min-w-[60px]"
      variants={staggerItem}
    >
      <span className="text-xs text-muted-foreground">{time}</span>
      <WeatherIcon iconCode={iconCode} size="sm" animated={false} />
      <span className="font-mono text-sm" style={{ color: tempColor }}>
        {Math.round(displayTemp)}°
      </span>
      {pop > 0 && (
        <div className="flex items-center gap-0.5">
          <Droplets className="w-3 h-3 text-weather-rain" />
          <span className="text-xs text-weather-rain">
            {formatPrecipitation(pop)}
          </span>
        </div>
      )}
    </motion.div>
  );
}

export default ForecastList;
