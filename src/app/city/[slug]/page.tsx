/**
 * 도시 상세 페이지
 * 특정 도시의 상세 날씨 정보 표시
 */

import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getCityById, CITIES } from '@/lib/constants/cities';
import { getCurrentWeatherByCoords, getForecastByCoords } from '@/lib/api/weather-client';
import { CityDetailContent } from './city-detail-content';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// 정적 생성할 경로들
export async function generateStaticParams() {
  return CITIES.map((city) => ({
    slug: city.id,
  }));
}

// 동적 메타데이터
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = getCityById(slug);

  if (!city) {
    return {
      title: '도시를 찾을 수 없습니다',
    };
  }

  return {
    title: `${city.nameKo} 날씨 | Celestial Observatory`,
    description: `${city.nameKo} (${city.name})의 현재 날씨와 5일 예보를 확인하세요.`,
  };
}

// 5분마다 재검증
export const revalidate = 300;

/**
 * 도시 날씨 데이터 fetch
 */
async function getCityWeatherData(slug: string) {
  const city = getCityById(slug);
  if (!city) return null;

  try {
    const [weather, forecast] = await Promise.all([
      getCurrentWeatherByCoords(city.lat, city.lon),
      getForecastByCoords(city.lat, city.lon),
    ]);

    return { city, weather, forecast };
  } catch (error) {
    console.error(`${slug} 날씨 데이터 로딩 실패:`, error);
    return { city, weather: null, forecast: null };
  }
}

export default async function CityPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getCityWeatherData(slug);

  if (!data || !data.city) {
    notFound();
  }

  return <CityDetailContent {...data} />;
}
