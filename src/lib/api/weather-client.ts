/**
 * OpenWeatherMap API 클라이언트
 * https://openweathermap.org/api
 */

import type { WeatherData, ForecastData } from '@/types/weather';

// API 기본 설정
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_API_KEY;

// API 요청 옵션
interface WeatherRequestOptions {
  units?: 'metric' | 'imperial' | 'standard';
  lang?: string;
}

// API 에러 타입
export class WeatherApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

// 기본 옵션
const defaultOptions: WeatherRequestOptions = {
  units: 'metric', // 섭씨 온도
  lang: 'kr',      // 한국어 설명
};

/**
 * API 키 검증
 */
function validateApiKey(): void {
  if (!API_KEY) {
    throw new WeatherApiError(
      'OPENWEATHER_API_KEY 환경 변수가 설정되지 않았습니다.',
      500,
      'MISSING_API_KEY'
    );
  }
}

/**
 * API 응답 처리
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new WeatherApiError(
      errorData.message || `API 요청 실패: ${response.status}`,
      response.status,
      errorData.cod?.toString()
    );
  }
  return response.json();
}

/**
 * URL 쿼리 파라미터 생성
 */
function buildQueryParams(
  params: Record<string, string | number | undefined>
): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.append(key, String(value));
    }
  });

  return searchParams.toString();
}

/**
 * 현재 날씨 조회 (좌표 기반)
 */
export async function getCurrentWeatherByCoords(
  lat: number,
  lon: number,
  options: WeatherRequestOptions = {}
): Promise<WeatherData> {
  validateApiKey();

  const mergedOptions = { ...defaultOptions, ...options };
  const query = buildQueryParams({
    lat,
    lon,
    appid: API_KEY,
    units: mergedOptions.units,
    lang: mergedOptions.lang,
  });

  const response = await fetch(`${BASE_URL}/weather?${query}`, {
    next: { revalidate: 300 }, // 5분 캐싱
  });

  return handleResponse<WeatherData>(response);
}

/**
 * 현재 날씨 조회 (도시명 기반)
 */
export async function getCurrentWeatherByCity(
  cityName: string,
  countryCode?: string,
  options: WeatherRequestOptions = {}
): Promise<WeatherData> {
  validateApiKey();

  const mergedOptions = { ...defaultOptions, ...options };
  const q = countryCode ? `${cityName},${countryCode}` : cityName;
  const query = buildQueryParams({
    q,
    appid: API_KEY,
    units: mergedOptions.units,
    lang: mergedOptions.lang,
  });

  const response = await fetch(`${BASE_URL}/weather?${query}`, {
    next: { revalidate: 300 },
  });

  return handleResponse<WeatherData>(response);
}

/**
 * 5일 예보 조회 (좌표 기반)
 */
export async function getForecastByCoords(
  lat: number,
  lon: number,
  options: WeatherRequestOptions = {}
): Promise<ForecastData> {
  validateApiKey();

  const mergedOptions = { ...defaultOptions, ...options };
  const query = buildQueryParams({
    lat,
    lon,
    appid: API_KEY,
    units: mergedOptions.units,
    lang: mergedOptions.lang,
  });

  const response = await fetch(`${BASE_URL}/forecast?${query}`, {
    next: { revalidate: 300 },
  });

  return handleResponse<ForecastData>(response);
}

/**
 * 5일 예보 조회 (도시명 기반)
 */
export async function getForecastByCity(
  cityName: string,
  countryCode?: string,
  options: WeatherRequestOptions = {}
): Promise<ForecastData> {
  validateApiKey();

  const mergedOptions = { ...defaultOptions, ...options };
  const q = countryCode ? `${cityName},${countryCode}` : cityName;
  const query = buildQueryParams({
    q,
    appid: API_KEY,
    units: mergedOptions.units,
    lang: mergedOptions.lang,
  });

  const response = await fetch(`${BASE_URL}/forecast?${query}`, {
    next: { revalidate: 300 },
  });

  return handleResponse<ForecastData>(response);
}

/**
 * 여러 도시 날씨 동시 조회
 */
export async function getBulkWeather(
  locations: Array<{ lat: number; lon: number }>,
  options: WeatherRequestOptions = {}
): Promise<WeatherData[]> {
  const results = await Promise.allSettled(
    locations.map((loc) => getCurrentWeatherByCoords(loc.lat, loc.lon, options))
  );

  return results
    .filter(
      (result): result is PromiseFulfilledResult<WeatherData> =>
        result.status === 'fulfilled'
    )
    .map((result) => result.value);
}

/**
 * 여러 도시 예보 동시 조회
 */
export async function getBulkForecast(
  locations: Array<{ lat: number; lon: number }>,
  options: WeatherRequestOptions = {}
): Promise<ForecastData[]> {
  const results = await Promise.allSettled(
    locations.map((loc) => getForecastByCoords(loc.lat, loc.lon, options))
  );

  return results
    .filter(
      (result): result is PromiseFulfilledResult<ForecastData> =>
        result.status === 'fulfilled'
    )
    .map((result) => result.value);
}
