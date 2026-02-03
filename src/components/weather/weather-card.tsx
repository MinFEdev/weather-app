'use client';

/**
 * 날씨 카드 컴포넌트
 * 현재 날씨 정보를 글래스모피즘 카드로 표시
 */

import { m } from 'motion/react';
import Link from 'next/link';
import {
  ChevronRight,
  Droplets,
  Eye,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  glassCard,
  fadeInUp,
  temperatureReveal,
  staggerContainer,
  staggerItem,
} from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import {
  formatTemperature,
  celsiusToFahrenheit,
  getConditionLabel,
  getWindDirection,
  getWindSpeedLevel,
  getHumidityLevel,
  getVisibilityLevel,
  formatSunTime,
  msToKmh,
} from '@/lib/weather-helpers';
import { getWeatherCondition } from '@/types/weather';
import { getTemperatureColor } from '@/lib/constants/weather-colors';
import { WeatherIcon } from './weather-icon';
import { GlassPanel } from '@/components/layout/glass-panel';
import type { WeatherData } from '@/types/weather';
import type { City } from '@/types/city';

interface WeatherCardProps {
  city: City;
  weather: WeatherData;
  className?: string;
  /** 상세페이지 링크 표시 여부 (기본값: true) */
  showDetailLink?: boolean;
}

/**
 * 메인 날씨 카드 컴포넌트
 */
export function WeatherCard({ city, weather, className, showDetailLink = true }: WeatherCardProps) {
  const { temperatureUnit } = useUIStore();

  const condition = getWeatherCondition(weather.weather[0].id);
  const iconCode = weather.weather[0].icon;

  // 온도 계산
  const temp = temperatureUnit === 'F'
    ? celsiusToFahrenheit(weather.main.temp)
    : weather.main.temp;
  const feelsLike = temperatureUnit === 'F'
    ? celsiusToFahrenheit(weather.main.feels_like)
    : weather.main.feels_like;
  const tempMin = temperatureUnit === 'F'
    ? celsiusToFahrenheit(weather.main.temp_min)
    : weather.main.temp_min;
  const tempMax = temperatureUnit === 'F'
    ? celsiusToFahrenheit(weather.main.temp_max)
    : weather.main.temp_max;

  const tempColor = getTemperatureColor(weather.main.temp);

  return (
    <m.div
      className={cn('w-full md:max-w-sm', className)}
      variants={glassCard}
      initial="hidden"
      animate="visible"
      whileHover="hover"
    >
      <GlassPanel variant="card" className="p-6" animated={false}>
        {/* 헤더: 도시명 + 아이콘 */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-display text-2xl text-starlight font-semibold">
              {city.nameKo}
            </h2>
            <p className="text-sm text-muted-foreground">
              {city.name}, {city.countryKo}
            </p>
          </div>
          <WeatherIcon iconCode={iconCode} size="xl" showGlow animated />
        </div>

        {/* 온도 */}
        <m.div className="mb-4" variants={temperatureReveal}>
          <div className="flex items-baseline gap-2">
            <span
              className="font-display text-6xl font-bold"
              style={{ color: tempColor }}
            >
              {Math.round(temp)}°
            </span>
            <span className="text-2xl text-muted-foreground">
              {temperatureUnit}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            체감 {formatTemperature(feelsLike, temperatureUnit)}
          </p>
        </m.div>

        {/* 날씨 상태 */}
        <m.div className="mb-6" variants={fadeInUp}>
          <p className="text-lg text-starlight">{getConditionLabel(condition)}</p>
          <p className="text-sm text-muted-foreground">
            {weather.weather[0].description}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            최저 {formatTemperature(tempMin, temperatureUnit)} / 최고{' '}
            {formatTemperature(tempMax, temperatureUnit)}
          </p>
        </m.div>

        {/* 상세 정보 그리드 */}
        <m.div
          className="grid grid-cols-2 gap-4"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* 습도 */}
          <m.div
            className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
            variants={staggerItem}
          >
            <Droplets className="w-5 h-5 text-weather-rain" />
            <div>
              <p className="text-xs text-muted-foreground">습도</p>
              <p className="text-sm text-starlight font-medium">
                {weather.main.humidity}%
              </p>
              <p className="text-xs text-muted-foreground">
                {getHumidityLevel(weather.main.humidity)}
              </p>
            </div>
          </m.div>

          {/* 바람 */}
          <m.div
            className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
            variants={staggerItem}
          >
            <Wind className="w-5 h-5 text-brass" />
            <div>
              <p className="text-xs text-muted-foreground">바람</p>
              <p className="text-sm text-starlight font-medium">
                {msToKmh(weather.wind.speed).toFixed(1)} km/h
              </p>
              <p className="text-xs text-muted-foreground">
                {getWindDirection(weather.wind.deg)} {getWindSpeedLevel(weather.wind.speed)}
              </p>
            </div>
          </m.div>

          {/* 가시거리 */}
          <m.div
            className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
            variants={staggerItem}
          >
            <Eye className="w-5 h-5 text-starlight/70" />
            <div>
              <p className="text-xs text-muted-foreground">가시거리</p>
              <p className="text-sm text-starlight font-medium">
                {(weather.visibility / 1000).toFixed(1)} km
              </p>
              <p className="text-xs text-muted-foreground">
                {getVisibilityLevel(weather.visibility)}
              </p>
            </div>
          </m.div>

          {/* 기압 */}
          <m.div
            className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
            variants={staggerItem}
          >
            <Thermometer className="w-5 h-5 text-weather-clear" />
            <div>
              <p className="text-xs text-muted-foreground">기압</p>
              <p className="text-sm text-starlight font-medium">
                {weather.main.pressure} hPa
              </p>
            </div>
          </m.div>
        </m.div>

        {/* 일출/일몰 */}
        <m.div
          className="flex justify-between mt-6 pt-4 border-t border-white/10"
          variants={fadeInUp}
        >
          <div className="flex items-center gap-2">
            <Sunrise className="w-4 h-4 text-weather-clear" />
            <div>
              <p className="text-xs text-muted-foreground">일출</p>
              <p className="text-sm text-starlight font-mono">
                {formatSunTime(weather.sys.sunrise, weather.timezone)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sunset className="w-4 h-4 text-weather-clear" />
            <div>
              <p className="text-xs text-muted-foreground">일몰</p>
              <p className="text-sm text-starlight font-mono">
                {formatSunTime(weather.sys.sunset, weather.timezone)}
              </p>
            </div>
          </div>
        </m.div>

        {/* 상세페이지 링크 */}
        {showDetailLink && (
          <m.div className="mt-4" variants={fadeInUp}>
            <Link
              href={`/city/${city.id}`}
              className={cn(
                'flex items-center justify-center gap-2 w-full py-2.5 rounded-lg',
                'bg-brass/10 border border-brass/30',
                'text-brass text-sm font-medium',
                'hover:bg-brass/20 transition-colors'
              )}
            >
              상세 날씨 보기
              <ChevronRight className="w-4 h-4" />
            </Link>
          </m.div>
        )}
      </GlassPanel>
    </m.div>
  );
}

/**
 * 미니 날씨 카드 (사이드바용)
 */
export function WeatherCardMini({
  city,
  weather,
  onClick,
  isSelected,
  className,
}: {
  city: City;
  weather: WeatherData;
  onClick?: () => void;
  isSelected?: boolean;
  className?: string;
}) {
  const { temperatureUnit } = useUIStore();

  const temp = temperatureUnit === 'F'
    ? celsiusToFahrenheit(weather.main.temp)
    : weather.main.temp;
  const tempColor = getTemperatureColor(weather.main.temp);
  const iconCode = weather.weather[0].icon;

  return (
    <m.button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full p-3 rounded-lg transition-all duration-200 text-left',
        'hover:bg-white/5',
        isSelected && 'bg-white/10 border border-brass/30',
        className
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-starlight font-medium truncate">
            {city.nameKo}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {weather.weather[0].description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <WeatherIcon iconCode={iconCode} size="sm" animated={false} />
          <span
            className="font-mono text-lg font-medium"
            style={{ color: tempColor }}
          >
            {Math.round(temp)}°
          </span>
        </div>
      </div>
    </m.button>
  );
}

export default WeatherCard;
