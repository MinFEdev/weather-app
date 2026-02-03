'use client';

/**
 * 온도 변화 차트 컴포넌트
 * 5일간 온도 추이를 SVG 라인 차트로 표시
 */

import { m } from 'motion/react';
import { cn } from '@/lib/utils';
import { GlassPanel } from '@/components/layout/glass-panel';
import { fadeInUp } from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import { celsiusToFahrenheit } from '@/lib/weather-helpers';
import { getTemperatureColor } from '@/lib/constants/weather-colors';
import type { DailyForecast } from '@/types/weather';

interface TemperatureChartProps {
  forecasts: DailyForecast[];
  className?: string;
}

export function TemperatureChart({ forecasts, className }: TemperatureChartProps) {
  const { temperatureUnit } = useUIStore();

  if (forecasts.length === 0) return null;

  // 온도 변환
  const data = forecasts.map((f) => ({
    day: f.dayOfWeek,
    min: temperatureUnit === 'F' ? celsiusToFahrenheit(f.tempMin) : f.tempMin,
    max: temperatureUnit === 'F' ? celsiusToFahrenheit(f.tempMax) : f.tempMax,
    minCelsius: f.tempMin,
    maxCelsius: f.tempMax,
  }));

  // 차트 크기
  const width = 100;
  const height = 60;
  const padding = { top: 10, bottom: 10, left: 5, right: 5 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // 온도 범위 계산
  const allTemps = data.flatMap((d) => [d.min, d.max]);
  const minTemp = Math.min(...allTemps) - 2;
  const maxTemp = Math.max(...allTemps) + 2;
  const tempRange = maxTemp - minTemp;

  // 좌표 계산 함수
  const getX = (index: number) =>
    padding.left + (index / (data.length - 1)) * chartWidth;
  const getY = (temp: number) =>
    padding.top + ((maxTemp - temp) / tempRange) * chartHeight;

  // 최고/최저 온도 경로 생성
  const maxPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.max)}`)
    .join(' ');
  const minPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.min)}`)
    .join(' ');

  // 영역 채우기 경로
  const areaPath = `
    ${data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.max)}`).join(' ')}
    ${data.map((_, i) => `L ${getX(data.length - 1 - i)} ${getY(data[data.length - 1 - i].min)}`).join(' ')}
    Z
  `;

  return (
    <m.div
      className={cn('w-full min-w-0', className)}
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
    >
      <GlassPanel variant="card" className="p-4 min-w-0">
        <h3 className="font-display text-lg text-starlight mb-4">온도 변화</h3>

        {/* SVG 차트 */}
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-32"
            preserveAspectRatio="none"
          >
            {/* 그라디언트 정의 */}
            <defs>
              <linearGradient id="tempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="var(--weather-clear)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="var(--weather-rain)" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            {/* 영역 채우기 */}
            <path
              d={areaPath}
              fill="url(#tempGradient)"
              className="transition-all duration-500"
            />

            {/* 최고 온도 라인 */}
            <path
              d={maxPath}
              fill="none"
              stroke="var(--weather-clear)"
              strokeWidth="0.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-500"
            />

            {/* 최저 온도 라인 */}
            <path
              d={minPath}
              fill="none"
              stroke="var(--weather-rain)"
              strokeWidth="0.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-500"
            />

            {/* 데이터 포인트 */}
            {data.map((d, i) => (
              <g key={d.day}>
                {/* 최고 온도 점 */}
                <circle
                  cx={getX(i)}
                  cy={getY(d.max)}
                  r="1.5"
                  fill="var(--weather-clear)"
                />
                {/* 최저 온도 점 */}
                <circle
                  cx={getX(i)}
                  cy={getY(d.min)}
                  r="1.5"
                  fill="var(--weather-rain)"
                />
              </g>
            ))}
          </svg>

          {/* X축 레이블 (요일) */}
          <div className="flex justify-between mt-2 px-1">
            {data.map((d, i) => (
              <div key={d.day} className="flex flex-col items-center">
                <span className={cn(
                  'text-xs',
                  i === 0 ? 'text-brass font-medium' : 'text-muted-foreground'
                )}>
                  {i === 0 ? '오늘' : d.day}
                </span>
                <div className="flex flex-col items-center mt-1">
                  <span
                    className="text-xs font-medium"
                    style={{ color: getTemperatureColor(d.maxCelsius) }}
                  >
                    {Math.round(d.max)}°
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: getTemperatureColor(d.minCelsius) }}
                  >
                    {Math.round(d.min)}°
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 범례 */}
        <div className="flex justify-center gap-6 mt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-weather-clear rounded" />
            <span>최고</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-weather-rain rounded" />
            <span>최저</span>
          </div>
        </div>
      </GlassPanel>
    </m.div>
  );
}

export default TemperatureChart;
