/**
 * 여러 도시 날씨 동시 조회 API 라우트
 * POST /api/weather/bulk
 * Body: { locations: [{ lat: number, lon: number }], type?: 'current' | 'forecast' }
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  getBulkWeather,
  getBulkForecast,
  WeatherApiError,
} from '@/lib/api/weather-client';

// 캐시 설정 (5분)
const CACHE_MAX_AGE = 300;

// 최대 요청 도시 수
const MAX_LOCATIONS = 20;

// 요청 본문 타입
interface BulkRequestBody {
  locations: Array<{ lat: number; lon: number }>;
  type?: 'current' | 'forecast';
}

export async function POST(request: NextRequest) {
  try {
    const body: BulkRequestBody = await request.json();

    // 요청 유효성 검사
    if (!body.locations || !Array.isArray(body.locations)) {
      return NextResponse.json(
        { error: 'locations 배열이 필요합니다.' },
        { status: 400 }
      );
    }

    if (body.locations.length === 0) {
      return NextResponse.json(
        { error: '최소 1개의 위치가 필요합니다.' },
        { status: 400 }
      );
    }

    if (body.locations.length > MAX_LOCATIONS) {
      return NextResponse.json(
        { error: `최대 ${MAX_LOCATIONS}개의 위치까지 조회 가능합니다.` },
        { status: 400 }
      );
    }

    // 좌표 유효성 검사
    for (const loc of body.locations) {
      if (typeof loc.lat !== 'number' || typeof loc.lon !== 'number') {
        return NextResponse.json(
          { error: '각 위치는 lat, lon 숫자 값이 필요합니다.' },
          { status: 400 }
        );
      }

      if (loc.lat < -90 || loc.lat > 90) {
        return NextResponse.json(
          { error: '위도는 -90에서 90 사이여야 합니다.' },
          { status: 400 }
        );
      }

      if (loc.lon < -180 || loc.lon > 180) {
        return NextResponse.json(
          { error: '경도는 -180에서 180 사이여야 합니다.' },
          { status: 400 }
        );
      }
    }

    const type = body.type || 'current';

    let data;
    if (type === 'forecast') {
      data = await getBulkForecast(body.locations);
    } else {
      data = await getBulkWeather(body.locations);
    }

    return NextResponse.json(
      {
        type,
        count: data.length,
        data,
      },
      {
        headers: {
          'Cache-Control': `public, s-maxage=${CACHE_MAX_AGE}, stale-while-revalidate=${CACHE_MAX_AGE * 2}`,
        },
      }
    );
  } catch (error) {
    if (error instanceof WeatherApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: '유효하지 않은 JSON 형식입니다.' },
        { status: 400 }
      );
    }

    console.error('Bulk API 오류:', error);
    return NextResponse.json(
      { error: '날씨 정보를 가져오는데 실패했습니다.' },
      { status: 500 }
    );
  }
}
