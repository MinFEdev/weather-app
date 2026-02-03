'use client';

/**
 * 마커 라벨 컴포넌트
 * 3D 공간에 HTML 라벨 렌더링
 */

import { motion } from 'motion/react';
import { Html } from '@react-three/drei';
import { Cloud, Droplets, Snowflake, Sun, Thermometer } from 'lucide-react';
import { useWeatherStore } from '@/stores/use-weather-store';
import { useUIStore } from '@/stores/use-ui-store';
import { getWeatherCondition } from '@/types/weather';
import { getConditionLabel, formatTemperature, celsiusToFahrenheit } from '@/lib/weather-helpers';
import { markerLabel } from '@/lib/motion';
import type { City } from '@/types/city';
import type { WeatherCondition } from '@/types/weather';

interface MarkerLabelProps {
  city: City;
  offset?: [number, number, number];
}

// 날씨 조건별 아이콘
function WeatherConditionIcon({ condition }: { condition: WeatherCondition }) {
  const iconClass = 'w-4 h-4';

  switch (condition) {
    case 'clear':
      return <Sun className={iconClass} />;
    case 'rain':
    case 'drizzle':
    case 'thunderstorm':
      return <Droplets className={iconClass} />;
    case 'snow':
      return <Snowflake className={iconClass} />;
    case 'clouds':
    case 'mist':
    case 'fog':
    case 'haze':
    default:
      return <Cloud className={iconClass} />;
  }
}

/**
 * 3D 공간의 HTML 마커 라벨
 */
export function MarkerLabel({ city, offset = [0, 0.08, 0] }: MarkerLabelProps) {
  const { getWeatherData } = useWeatherStore();
  const { temperatureUnit } = useUIStore();

  const weather = getWeatherData(city.id);
  const condition = weather
    ? getWeatherCondition(weather.weather[0].id)
    : 'clouds';
  const temp = weather?.main.temp;

  // 온도 표시 (단위 변환)
  const displayTemp = temp !== undefined
    ? temperatureUnit === 'F'
      ? formatTemperature(celsiusToFahrenheit(temp), 'F')
      : formatTemperature(temp, 'C')
    : null;

  return (
    <Html
      position={offset}
      center
      distanceFactor={8}
      sprite
      style={{ pointerEvents: 'none' }}
    >
      <motion.div
        className="glass-card px-3 py-2 min-w-[120px] whitespace-nowrap"
        variants={markerLabel}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {/* 도시명 */}
        <div className="flex items-center gap-2 mb-1">
          <span className="font-display text-sm text-starlight font-medium">
            {city.nameKo}
          </span>
          <span className="text-xs text-muted-foreground">
            {city.country}
          </span>
        </div>

        {/* 날씨 정보 */}
        <div className="flex items-center gap-3">
          {/* 날씨 상태 */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <WeatherConditionIcon condition={condition} />
            <span>{getConditionLabel(condition)}</span>
          </div>

          {/* 온도 */}
          {displayTemp && (
            <div className="flex items-center gap-1 text-brass font-mono text-sm">
              <Thermometer className="w-3.5 h-3.5" />
              <span>{displayTemp}</span>
            </div>
          )}
        </div>
      </motion.div>
    </Html>
  );
}

export default MarkerLabel;
