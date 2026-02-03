/**
 * OpenWeatherMap API 응답 타입 정의
 */

// 날씨 상태 코드 타입
export type WeatherCondition =
  | 'clear'
  | 'clouds'
  | 'rain'
  | 'drizzle'
  | 'thunderstorm'
  | 'snow'
  | 'mist'
  | 'fog'
  | 'haze';

// 날씨 아이콘 코드 타입
export type WeatherIcon =
  | '01d' | '01n'  // 맑음
  | '02d' | '02n'  // 구름 조금
  | '03d' | '03n'  // 구름 많음
  | '04d' | '04n'  // 흐림
  | '09d' | '09n'  // 소나기
  | '10d' | '10n'  // 비
  | '11d' | '11n'  // 천둥번개
  | '13d' | '13n'  // 눈
  | '50d' | '50n'; // 안개

// OpenWeatherMap 날씨 상세 정보
export interface WeatherDescription {
  id: number;           // 날씨 상태 ID
  main: string;         // 날씨 그룹 (Rain, Snow, Clear 등)
  description: string;  // 상세 설명
  icon: WeatherIcon;    // 아이콘 코드
}

// 기온 정보
export interface Temperature {
  temp: number;        // 현재 기온
  feels_like: number;  // 체감 온도
  temp_min: number;    // 최저 기온
  temp_max: number;    // 최고 기온
  pressure: number;    // 기압 (hPa)
  humidity: number;    // 습도 (%)
  sea_level?: number;  // 해수면 기압
  grnd_level?: number; // 지면 기압
}

// 바람 정보
export interface Wind {
  speed: number;   // 풍속 (m/s)
  deg: number;     // 풍향 (각도)
  gust?: number;   // 돌풍 (m/s)
}

// 구름 정보
export interface Clouds {
  all: number; // 구름 양 (%)
}

// 강수량 정보
export interface Precipitation {
  '1h'?: number; // 1시간 강수량 (mm)
  '3h'?: number; // 3시간 강수량 (mm)
}

// 시스템 정보 (일출/일몰)
export interface WeatherSys {
  type?: number;
  id?: number;
  country: string;   // 국가 코드
  sunrise: number;   // 일출 시간 (Unix timestamp)
  sunset: number;    // 일몰 시간 (Unix timestamp)
}

// 좌표 정보
export interface Coordinates {
  lon: number; // 경도
  lat: number; // 위도
}

// 현재 날씨 데이터 (OpenWeatherMap Current Weather API 응답)
export interface WeatherData {
  coord: Coordinates;
  weather: WeatherDescription[];
  base: string;
  main: Temperature;
  visibility: number;        // 가시거리 (m)
  wind: Wind;
  clouds: Clouds;
  rain?: Precipitation;
  snow?: Precipitation;
  dt: number;                // 데이터 수집 시간 (Unix timestamp)
  sys: WeatherSys;
  timezone: number;          // UTC 오프셋 (초)
  id: number;                // 도시 ID
  name: string;              // 도시명
  cod: number;               // 응답 코드
}

// 5일 예보 데이터 항목
export interface ForecastItem {
  dt: number;                // 예보 시간 (Unix timestamp)
  main: Temperature;
  weather: WeatherDescription[];
  clouds: Clouds;
  wind: Wind;
  visibility: number;
  pop: number;               // 강수 확률 (0-1)
  rain?: Precipitation;
  snow?: Precipitation;
  sys: {
    pod: 'd' | 'n';         // 주간/야간 (day/night)
  };
  dt_txt: string;            // 예보 시간 (ISO 문자열)
}

// 5일 예보 도시 정보
export interface ForecastCity {
  id: number;
  name: string;
  coord: Coordinates;
  country: string;
  population: number;
  timezone: number;
  sunrise: number;
  sunset: number;
}

// 5일 예보 데이터 (OpenWeatherMap 5 Day Forecast API 응답)
export interface ForecastData {
  cod: string;
  message: number;
  cnt: number;               // 예보 항목 수
  list: ForecastItem[];
  city: ForecastCity;
}

// 일별 예보 요약 (UI 표시용)
export interface DailyForecast {
  date: Date;
  dayOfWeek: string;
  tempMin: number;
  tempMax: number;
  condition: WeatherCondition;
  icon: WeatherIcon;
  description: string;
  pop: number;               // 최대 강수 확률
}

// API 응답 래퍼
export interface WeatherApiResponse<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

// 날씨 ID를 조건 타입으로 변환
export function getWeatherCondition(weatherId: number): WeatherCondition {
  if (weatherId >= 200 && weatherId < 300) return 'thunderstorm';
  if (weatherId >= 300 && weatherId < 400) return 'drizzle';
  if (weatherId >= 500 && weatherId < 600) return 'rain';
  if (weatherId >= 600 && weatherId < 700) return 'snow';
  if (weatherId === 701) return 'mist';
  if (weatherId === 741) return 'fog';
  if (weatherId >= 700 && weatherId < 800) return 'haze';
  if (weatherId === 800) return 'clear';
  return 'clouds';
}
