/**
 * 현재 날씨 API 라우트
 * GET /api/weather/current?lat={lat}&lon={lon}
 * GET /api/weather/current?city={cityName}&country={countryCode}
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getCurrentWeatherByCoords,
  getCurrentWeatherByCity,
  WeatherApiError,
} from '@/lib/api/weather-client';

// 캐시 설정 (5분)
const CACHE_MAX_AGE = 300;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // 좌표 기반 조회
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');

    // 도시명 기반 조회
    const city = searchParams.get('city');
    const country = searchParams.get('country');

    let weatherData;

    if (lat && lon) {
      // 좌표 기반 조회
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lon);

      if (isNaN(latitude) || isNaN(longitude)) {
        return NextResponse.json(
          { error: '유효하지 않은 좌표입니다.' },
          { status: 400 }
        );
      }

      if (latitude < -90 || latitude > 90) {
        return NextResponse.json(
          { error: '위도는 -90에서 90 사이여야 합니다.' },
          { status: 400 }
        );
      }

      if (longitude < -180 || longitude > 180) {
        return NextResponse.json(
          { error: '경도는 -180에서 180 사이여야 합니다.' },
          { status: 400 }
        );
      }

      weatherData = await getCurrentWeatherByCoords(latitude, longitude);
    } else if (city) {
      // 도시명 기반 조회
      weatherData = await getCurrentWeatherByCity(city, country || undefined);
    } else {
      return NextResponse.json(
        { error: '좌표(lat, lon) 또는 도시명(city)이 필요합니다.' },
        { status: 400 }
      );
    }

    return NextResponse.json(weatherData, {
      headers: {
        'Cache-Control': `public, s-maxage=${CACHE_MAX_AGE}, stale-while-revalidate=${CACHE_MAX_AGE * 2}`,
      },
    });
  } catch (error) {
    if (error instanceof WeatherApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    console.error('날씨 API 오류:', error);
    return NextResponse.json(
      { error: '날씨 정보를 가져오는데 실패했습니다.' },
      { status: 500 }
    );
  }
}
