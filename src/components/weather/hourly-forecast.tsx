'use client';

/**
 * 시간별 예보 컴포넌트
 * 3시간 간격 예보를 가로 스크롤로 표시
 */

import { m } from 'motion/react';
import { Droplets } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassPanel } from '@/components/layout/glass-panel';
import { WeatherIcon } from './weather-icon';
import { fadeInUp } from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import {
  celsiusToFahrenheit,
  formatPrecipitation,
} from '@/lib/weather-helpers';
import { getTemperatureColor } from '@/lib/constants/weather-colors';
import type { ForecastItem } from '@/types/weather';

interface HourlyForecastProps {
  forecasts: ForecastItem[];
  timezone: number;
  className?: string;
}

/**
 * 시간 포맷 (HH:00)
 */
function formatHour(timestamp: number, timezoneOffset: number): string {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  const hours = date.getUTCHours();
  return `${hours}시`;
}

export function HourlyForecast({ forecasts, timezone, className }: HourlyForecastProps) {
  const { temperatureUnit } = useUIStore();

  // 24시간치 (8개 항목)만 표시
  const hourlyData = forecasts.slice(0, 8);

  return (
    <m.div
      className={cn('w-full min-w-0', className)}
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
    >
      <GlassPanel variant="card" className="p-4 min-w-0">
        <h3 className="font-display text-lg text-starlight mb-4">시간별 예보</h3>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10">
          {hourlyData.map((item, index) => {
            const temp = temperatureUnit === 'F'
              ? celsiusToFahrenheit(item.main.temp)
              : item.main.temp;
            const tempColor = getTemperatureColor(item.main.temp);
            const isCurrent = index === 0;

            return (
              <div
                key={item.dt}
                className={cn(
                  'flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-lg min-w-[72px]',
                  'transition-colors',
                  isCurrent ? 'bg-brass/20 border border-brass/30' : 'bg-white/5'
                )}
              >
                {/* 시간 */}
                <span className={cn(
                  'text-xs',
                  isCurrent ? 'text-brass font-medium' : 'text-muted-foreground'
                )}>
                  {isCurrent ? '지금' : formatHour(item.dt, timezone)}
                </span>

                {/* 날씨 아이콘 */}
                <WeatherIcon iconCode={item.weather[0].icon} size="sm" />

                {/* 온도 */}
                <span
                  className="text-sm font-medium"
                  style={{ color: tempColor }}
                >
                  {Math.round(temp)}°
                </span>

                {/* 강수 확률 (10% 이상일 때만 표시) */}
                {item.pop >= 0.1 && (
                  <div className="flex items-center gap-1 text-weather-rain">
                    <Droplets className="w-3 h-3" />
                    <span className="text-xs">{formatPrecipitation(item.pop)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </GlassPanel>
    </m.div>
  );
}

export default HourlyForecast;
