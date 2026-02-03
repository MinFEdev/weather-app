/**
 * 날씨별 색상 매핑
 * 디자인 컨셉: Celestial Observatory (천체 관측소)
 */

import type { WeatherCondition, WeatherIcon } from '@/types/weather';

// 날씨별 기본 색상
export const WEATHER_COLORS: Record<WeatherCondition, string> = {
  clear: '#e5c76b',       // Gold - 맑음
  clouds: '#6b7a8f',      // Silver Gray - 흐림
  rain: '#4a8fa8',        // Teal Blue - 비
  drizzle: '#5a9fb8',     // Light Teal - 이슬비
  thunderstorm: '#2d4a6f', // Deep Blue - 천둥번개
  snow: '#e0f2f7',        // Ice White - 눈
  mist: '#8b9cad',        // Muted Gray - 옅은 안개
  fog: '#7a8b9c',         // Gray Blue - 안개
  haze: '#9ca8b8',        // Hazy Gray - 연무
};

// 그라디언트 색상 (배경용)
export const WEATHER_GRADIENTS: Record<WeatherCondition, [string, string]> = {
  clear: ['#1a1b2e', '#2d3a5a'],       // 맑은 밤하늘
  clouds: ['#1a1b2e', '#3a3f54'],      // 흐린 하늘
  rain: ['#0f1520', '#1a2a3a'],        // 비오는 하늘
  drizzle: ['#121824', '#1e2d3d'],     // 이슬비
  thunderstorm: ['#0a0b14', '#1a1f2e'], // 폭풍 하늘
  snow: ['#1a1e2e', '#2a3448'],        // 눈 내리는 하늘
  mist: ['#151820', '#252a35'],        // 안개 낀 하늘
  fog: ['#141820', '#222830'],         // 짙은 안개
  haze: ['#161a24', '#282e3a'],        // 연무
};

// 날씨 아이콘에 따른 색상
export const ICON_COLORS: Record<WeatherIcon, string> = {
  '01d': '#e5c76b', // 맑은 낮 - Gold
  '01n': '#c9b896', // 맑은 밤 - Muted Gold
  '02d': '#d4b85c', // 구름 조금 낮
  '02n': '#b8a67a', // 구름 조금 밤
  '03d': '#8b9cad', // 구름 많음 낮
  '03n': '#7a8b9c', // 구름 많음 밤
  '04d': '#6b7a8f', // 흐림 낮
  '04n': '#5a6978', // 흐림 밤
  '09d': '#5a9fb8', // 소나기 낮
  '09n': '#4a8ea7', // 소나기 밤
  '10d': '#4a8fa8', // 비 낮
  '10n': '#3a7f98', // 비 밤
  '11d': '#3d5a7f', // 천둥번개 낮
  '11n': '#2d4a6f', // 천둥번개 밤
  '13d': '#e0f2f7', // 눈 낮
  '13n': '#c8e0e8', // 눈 밤
  '50d': '#8b9cad', // 안개 낮
  '50n': '#7a8b9c', // 안개 밤
};

// 온도별 색상 (체감 표시용)
export function getTemperatureColor(tempCelsius: number): string {
  if (tempCelsius <= -10) return '#a8d4e6'; // 극저온 - Ice Blue
  if (tempCelsius <= 0) return '#b8e0f0';   // 영하 - Light Ice
  if (tempCelsius <= 10) return '#8ec5d6';  // 쌀쌀 - Cool Blue
  if (tempCelsius <= 15) return '#7fb8c8';  // 선선 - Soft Blue
  if (tempCelsius <= 20) return '#c9a85c';  // 온화 - Warm Brass
  if (tempCelsius <= 25) return '#d4a84a';  // 따뜻 - Golden
  if (tempCelsius <= 30) return '#e5a030';  // 더움 - Orange Gold
  if (tempCelsius <= 35) return '#e58530';  // 무더움 - Deep Orange
  return '#e55a30';                          // 폭염 - Red Orange
}

// 습도별 색상
export function getHumidityColor(humidity: number): string {
  if (humidity < 30) return '#d4a84a';   // 건조 - Golden
  if (humidity < 50) return '#8ec5d6';   // 쾌적 - Cool Blue
  if (humidity < 70) return '#6b9fb8';   // 적정 - Teal
  if (humidity < 85) return '#4a8fa8';   // 습함 - Deep Teal
  return '#3a7f98';                       // 매우 습함 - Dark Teal
}

// 풍속별 색상 (m/s 기준)
export function getWindSpeedColor(speed: number): string {
  if (speed < 1) return '#8b9cad';    // 고요 - Gray
  if (speed < 4) return '#7fb8c8';    // 약풍 - Light Blue
  if (speed < 8) return '#6b9fb8';    // 보통 - Teal
  if (speed < 14) return '#4a8fa8';   // 강풍 - Deep Teal
  if (speed < 20) return '#3d5a7f';   // 돌풍 - Blue
  return '#2d4a6f';                    // 폭풍 - Deep Blue
}

// 강수 확률별 색상
export function getPrecipitationColor(probability: number): string {
  if (probability < 0.1) return '#c9a85c';  // 맑음 - Brass
  if (probability < 0.3) return '#8ec5d6';  // 낮음 - Light Blue
  if (probability < 0.5) return '#6b9fb8';  // 보통 - Teal
  if (probability < 0.7) return '#4a8fa8';  // 높음 - Deep Teal
  return '#3a7f98';                          // 매우 높음 - Dark Teal
}

// AQI(대기질 지수)별 색상
export function getAqiColor(aqi: number): string {
  if (aqi <= 50) return '#7fb8c8';    // 좋음 - Green Blue
  if (aqi <= 100) return '#c9a85c';   // 보통 - Brass
  if (aqi <= 150) return '#e5a030';   // 민감군 영향 - Orange
  if (aqi <= 200) return '#e58530';   // 나쁨 - Deep Orange
  if (aqi <= 300) return '#c45a5a';   // 매우 나쁨 - Red
  return '#8a3a5a';                    // 위험 - Purple Red
}

// UV 지수별 색상
export function getUvIndexColor(uv: number): string {
  if (uv < 3) return '#7fb8c8';       // 낮음 - Cool Blue
  if (uv < 6) return '#c9a85c';       // 보통 - Brass
  if (uv < 8) return '#e5a030';       // 높음 - Orange
  if (uv < 11) return '#e58530';      // 매우 높음 - Deep Orange
  return '#c45a5a';                    // 위험 - Red
}

// 3D 마커용 색상 (Three.js 호환 hex 문자열)
export function getMarkerColor(condition: WeatherCondition): string {
  return WEATHER_COLORS[condition];
}

// 파티클 효과 색상
export const PARTICLE_COLORS = {
  rain: '#6bb8d4',      // 비 파티클
  snow: '#ffffff',      // 눈 파티클
  mist: '#a8b8c8',      // 안개 파티클
} as const;
