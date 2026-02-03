/**
 * 날씨 관련 헬퍼 함수
 */

import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Cloudy,
  Haze,
  Moon,
  Snowflake,
  Sun,
  type LucideIcon,
} from 'lucide-react';

import type {
  WeatherCondition,
  WeatherIcon,
  WeatherDescription,
  ForecastItem,
  DailyForecast,
} from '@/types/weather';
import {
  WEATHER_COLORS,
  WEATHER_GRADIENTS,
  ICON_COLORS,
  getTemperatureColor as getTempColor,
} from '@/lib/constants/weather-colors';
import { getWeatherCondition } from '@/types/weather';

/**
 * 날씨 아이콘 코드에 따른 Lucide 아이콘 반환
 */
export function getWeatherIcon(iconCode: WeatherIcon): LucideIcon {
  const iconMap: Record<WeatherIcon, LucideIcon> = {
    '01d': Sun,           // 맑은 낮
    '01n': Moon,          // 맑은 밤
    '02d': CloudSun,      // 구름 조금 낮
    '02n': CloudSun,      // 구름 조금 밤
    '03d': Cloud,         // 구름 많음 낮
    '03n': Cloud,         // 구름 많음 밤
    '04d': Cloudy,        // 흐림 낮
    '04n': Cloudy,        // 흐림 밤
    '09d': CloudDrizzle,  // 소나기 낮
    '09n': CloudDrizzle,  // 소나기 밤
    '10d': CloudRain,     // 비 낮
    '10n': CloudRain,     // 비 밤
    '11d': CloudLightning, // 천둥번개 낮
    '11n': CloudLightning, // 천둥번개 밤
    '13d': CloudSnow,     // 눈 낮
    '13n': Snowflake,     // 눈 밤
    '50d': CloudFog,      // 안개 낮
    '50n': Haze,          // 안개 밤
  };

  return iconMap[iconCode] || Cloud;
}

/**
 * 날씨 조건에 따른 색상 반환
 */
export function getConditionColor(condition: WeatherCondition): string {
  return WEATHER_COLORS[condition];
}

/**
 * 날씨 아이콘에 따른 색상 반환
 */
export function getIconColor(iconCode: WeatherIcon): string {
  return ICON_COLORS[iconCode];
}

/**
 * 날씨 조건에 따른 그라디언트 색상 반환
 */
export function getConditionGradient(
  condition: WeatherCondition
): [string, string] {
  return WEATHER_GRADIENTS[condition];
}

/**
 * 온도에 따른 색상 반환
 */
export function getTemperatureColor(tempCelsius: number): string {
  return getTempColor(tempCelsius);
}

/**
 * 날씨 조건 한글 변환
 */
export function getConditionLabel(condition: WeatherCondition): string {
  const labels: Record<WeatherCondition, string> = {
    clear: '맑음',
    clouds: '흐림',
    rain: '비',
    drizzle: '이슬비',
    thunderstorm: '천둥번개',
    snow: '눈',
    mist: '옅은 안개',
    fog: '안개',
    haze: '연무',
  };

  return labels[condition];
}

/**
 * 풍향을 한글로 변환
 */
export function getWindDirection(degrees: number): string {
  const directions = [
    '북',
    '북북동',
    '북동',
    '동북동',
    '동',
    '동남동',
    '남동',
    '남남동',
    '남',
    '남남서',
    '남서',
    '서남서',
    '서',
    '서북서',
    '북서',
    '북북서',
  ];

  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

/**
 * 풍속 등급 반환
 */
export function getWindSpeedLevel(speedMs: number): string {
  if (speedMs < 1) return '고요';
  if (speedMs < 4) return '약풍';
  if (speedMs < 8) return '보통';
  if (speedMs < 14) return '강풍';
  if (speedMs < 20) return '돌풍';
  return '폭풍';
}

/**
 * 가시거리 등급 반환
 */
export function getVisibilityLevel(meters: number): string {
  if (meters >= 10000) return '매우 좋음';
  if (meters >= 5000) return '좋음';
  if (meters >= 2000) return '보통';
  if (meters >= 1000) return '나쁨';
  return '매우 나쁨';
}

/**
 * 습도 등급 반환
 */
export function getHumidityLevel(humidity: number): string {
  if (humidity < 30) return '건조';
  if (humidity < 50) return '쾌적';
  if (humidity < 70) return '적정';
  if (humidity < 85) return '습함';
  return '매우 습함';
}

/**
 * 체감 온도와 실제 온도 차이 설명
 */
export function getFeelsLikeDescription(
  temp: number,
  feelsLike: number
): string {
  const diff = feelsLike - temp;
  if (Math.abs(diff) < 2) return '체감 온도와 비슷';
  if (diff > 0) return `${Math.round(diff)}° 더 덥게 느껴짐`;
  return `${Math.round(Math.abs(diff))}° 더 춥게 느껴짐`;
}

/**
 * 일출/일몰 시간 포맷
 */
export function formatSunTime(
  timestamp: number,
  timezoneOffset: number
): string {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  const hours = date.getUTCHours().toString().padStart(2, '0');
  const minutes = date.getUTCMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * 온도 포맷 (소수점 반올림)
 */
export function formatTemperature(temp: number, unit: 'C' | 'F' = 'C'): string {
  const rounded = Math.round(temp);
  return `${rounded}°${unit}`;
}

/**
 * 섭씨를 화씨로 변환
 */
export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

/**
 * 화씨를 섭씨로 변환
 */
export function fahrenheitToCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

/**
 * m/s를 km/h로 변환
 */
export function msToKmh(ms: number): number {
  return ms * 3.6;
}

/**
 * 강수 확률을 퍼센트 문자열로 변환
 */
export function formatPrecipitation(probability: number): string {
  return `${Math.round(probability * 100)}%`;
}

/**
 * 5일 예보 데이터를 일별로 그룹화
 */
export function groupForecastByDay(
  forecastList: ForecastItem[],
  timezoneOffset: number
): DailyForecast[] {
  const dailyMap = new Map<
    string,
    {
      temps: number[];
      conditions: WeatherDescription[];
      pops: number[];
    }
  >();

  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];

  forecastList.forEach((item) => {
    const date = new Date((item.dt + timezoneOffset) * 1000);
    const dateKey = date.toISOString().split('T')[0];

    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, {
        temps: [],
        conditions: [],
        pops: [],
      });
    }

    const dayData = dailyMap.get(dateKey)!;
    dayData.temps.push(item.main.temp);
    dayData.conditions.push(item.weather[0]);
    dayData.pops.push(item.pop);
  });

  const dailyForecasts: DailyForecast[] = [];

  dailyMap.forEach((data, dateKey) => {
    const date = new Date(dateKey);
    // 가장 빈번한 날씨 조건 선택 (낮 시간대 우선)
    const mainCondition = data.conditions.find(
      (c) => c.icon.endsWith('d')
    ) || data.conditions[0];

    dailyForecasts.push({
      date,
      dayOfWeek: dayNames[date.getDay()],
      tempMin: Math.round(Math.min(...data.temps)),
      tempMax: Math.round(Math.max(...data.temps)),
      condition: getWeatherCondition(mainCondition.id),
      icon: mainCondition.icon,
      description: mainCondition.description,
      pop: Math.max(...data.pops),
    });
  });

  return dailyForecasts.slice(0, 5);
}

/**
 * 현재 시간이 낮인지 밤인지 확인
 */
export function isDaytime(
  currentTime: number,
  sunrise: number,
  sunset: number
): boolean {
  return currentTime >= sunrise && currentTime < sunset;
}

/**
 * 날씨 아이콘을 낮/밤에 맞게 조정
 */
export function adjustIconForTime(
  iconCode: WeatherIcon,
  isDay: boolean
): WeatherIcon {
  const base = iconCode.slice(0, 2);
  const suffix = isDay ? 'd' : 'n';
  return `${base}${suffix}` as WeatherIcon;
}
