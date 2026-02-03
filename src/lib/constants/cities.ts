/**
 * 주요 도시 20개 정의
 * 대륙별로 균형있게 분포
 */

import type { City, CityGroup, Continent } from '@/types/city';

// 주요 도시 목록
export const CITIES: City[] = [
  // 아시아 (6개)
  {
    id: 'seoul',
    name: 'Seoul',
    nameKo: '서울',
    country: 'KR',
    countryKo: '대한민국',
    continent: 'asia',
    lat: 37.5665,
    lon: 126.978,
    timezone: 'Asia/Seoul',
    population: 9776000,
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    nameKo: '도쿄',
    country: 'JP',
    countryKo: '일본',
    continent: 'asia',
    lat: 35.6762,
    lon: 139.6503,
    timezone: 'Asia/Tokyo',
    population: 13960000,
  },
  {
    id: 'beijing',
    name: 'Beijing',
    nameKo: '베이징',
    country: 'CN',
    countryKo: '중국',
    continent: 'asia',
    lat: 39.9042,
    lon: 116.4074,
    timezone: 'Asia/Shanghai',
    population: 21540000,
  },
  {
    id: 'singapore',
    name: 'Singapore',
    nameKo: '싱가포르',
    country: 'SG',
    countryKo: '싱가포르',
    continent: 'asia',
    lat: 1.3521,
    lon: 103.8198,
    timezone: 'Asia/Singapore',
    population: 5850000,
  },
  {
    id: 'dubai',
    name: 'Dubai',
    nameKo: '두바이',
    country: 'AE',
    countryKo: '아랍에미리트',
    continent: 'asia',
    lat: 25.2048,
    lon: 55.2708,
    timezone: 'Asia/Dubai',
    population: 3490000,
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    nameKo: '뭄바이',
    country: 'IN',
    countryKo: '인도',
    continent: 'asia',
    lat: 19.076,
    lon: 72.8777,
    timezone: 'Asia/Kolkata',
    population: 20700000,
  },

  // 유럽 (5개)
  {
    id: 'london',
    name: 'London',
    nameKo: '런던',
    country: 'GB',
    countryKo: '영국',
    continent: 'europe',
    lat: 51.5074,
    lon: -0.1278,
    timezone: 'Europe/London',
    population: 8982000,
  },
  {
    id: 'paris',
    name: 'Paris',
    nameKo: '파리',
    country: 'FR',
    countryKo: '프랑스',
    continent: 'europe',
    lat: 48.8566,
    lon: 2.3522,
    timezone: 'Europe/Paris',
    population: 2161000,
  },
  {
    id: 'berlin',
    name: 'Berlin',
    nameKo: '베를린',
    country: 'DE',
    countryKo: '독일',
    continent: 'europe',
    lat: 52.52,
    lon: 13.405,
    timezone: 'Europe/Berlin',
    population: 3645000,
  },
  {
    id: 'rome',
    name: 'Rome',
    nameKo: '로마',
    country: 'IT',
    countryKo: '이탈리아',
    continent: 'europe',
    lat: 41.9028,
    lon: 12.4964,
    timezone: 'Europe/Rome',
    population: 2873000,
  },
  {
    id: 'moscow',
    name: 'Moscow',
    nameKo: '모스크바',
    country: 'RU',
    countryKo: '러시아',
    continent: 'europe',
    lat: 55.7558,
    lon: 37.6173,
    timezone: 'Europe/Moscow',
    population: 12500000,
  },

  // 북미 (4개)
  {
    id: 'new-york',
    name: 'New York',
    nameKo: '뉴욕',
    country: 'US',
    countryKo: '미국',
    continent: 'north-america',
    lat: 40.7128,
    lon: -74.006,
    timezone: 'America/New_York',
    population: 8336817,
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    nameKo: '로스앤젤레스',
    country: 'US',
    countryKo: '미국',
    continent: 'north-america',
    lat: 34.0522,
    lon: -118.2437,
    timezone: 'America/Los_Angeles',
    population: 3979576,
  },
  {
    id: 'toronto',
    name: 'Toronto',
    nameKo: '토론토',
    country: 'CA',
    countryKo: '캐나다',
    continent: 'north-america',
    lat: 43.6532,
    lon: -79.3832,
    timezone: 'America/Toronto',
    population: 2930000,
  },
  {
    id: 'mexico-city',
    name: 'Mexico City',
    nameKo: '멕시코시티',
    country: 'MX',
    countryKo: '멕시코',
    continent: 'north-america',
    lat: 19.4326,
    lon: -99.1332,
    timezone: 'America/Mexico_City',
    population: 9210000,
  },

  // 남미 (2개)
  {
    id: 'sao-paulo',
    name: 'São Paulo',
    nameKo: '상파울루',
    country: 'BR',
    countryKo: '브라질',
    continent: 'south-america',
    lat: -23.5505,
    lon: -46.6333,
    timezone: 'America/Sao_Paulo',
    population: 12330000,
  },
  {
    id: 'buenos-aires',
    name: 'Buenos Aires',
    nameKo: '부에노스아이레스',
    country: 'AR',
    countryKo: '아르헨티나',
    continent: 'south-america',
    lat: -34.6037,
    lon: -58.3816,
    timezone: 'America/Argentina/Buenos_Aires',
    population: 3075000,
  },

  // 아프리카 (1개)
  {
    id: 'cairo',
    name: 'Cairo',
    nameKo: '카이로',
    country: 'EG',
    countryKo: '이집트',
    continent: 'africa',
    lat: 30.0444,
    lon: 31.2357,
    timezone: 'Africa/Cairo',
    population: 10230000,
  },

  // 오세아니아 (2개)
  {
    id: 'sydney',
    name: 'Sydney',
    nameKo: '시드니',
    country: 'AU',
    countryKo: '호주',
    continent: 'oceania',
    lat: -33.8688,
    lon: 151.2093,
    timezone: 'Australia/Sydney',
    population: 5312000,
  },
  {
    id: 'auckland',
    name: 'Auckland',
    nameKo: '오클랜드',
    country: 'NZ',
    countryKo: '뉴질랜드',
    continent: 'oceania',
    lat: -36.8485,
    lon: 174.7633,
    timezone: 'Pacific/Auckland',
    population: 1657000,
  },
];

// 대륙 레이블 매핑
export const CONTINENT_LABELS: Record<Continent, string> = {
  asia: '아시아',
  europe: '유럽',
  'north-america': '북아메리카',
  'south-america': '남아메리카',
  africa: '아프리카',
  oceania: '오세아니아',
};

// 대륙별 도시 그룹
export const CITY_GROUPS: CityGroup[] = [
  {
    continent: 'asia',
    label: CONTINENT_LABELS.asia,
    cities: CITIES.filter((city) => city.continent === 'asia'),
  },
  {
    continent: 'europe',
    label: CONTINENT_LABELS.europe,
    cities: CITIES.filter((city) => city.continent === 'europe'),
  },
  {
    continent: 'north-america',
    label: CONTINENT_LABELS['north-america'],
    cities: CITIES.filter((city) => city.continent === 'north-america'),
  },
  {
    continent: 'south-america',
    label: CONTINENT_LABELS['south-america'],
    cities: CITIES.filter((city) => city.continent === 'south-america'),
  },
  {
    continent: 'africa',
    label: CONTINENT_LABELS.africa,
    cities: CITIES.filter((city) => city.continent === 'africa'),
  },
  {
    continent: 'oceania',
    label: CONTINENT_LABELS.oceania,
    cities: CITIES.filter((city) => city.continent === 'oceania'),
  },
];

// ID로 도시 찾기
export function getCityById(id: string): City | undefined {
  return CITIES.find((city) => city.id === id);
}

// 이름으로 도시 검색
export function searchCities(query: string): City[] {
  const normalizedQuery = query.toLowerCase().trim();
  if (!normalizedQuery) return [];

  return CITIES.filter(
    (city) =>
      city.name.toLowerCase().includes(normalizedQuery) ||
      city.nameKo.includes(normalizedQuery) ||
      city.country.toLowerCase().includes(normalizedQuery) ||
      city.countryKo.includes(normalizedQuery)
  ).sort((a, b) => {
    // 정확히 시작하는 것을 우선
    const aStartsWithName = a.name.toLowerCase().startsWith(normalizedQuery);
    const bStartsWithName = b.name.toLowerCase().startsWith(normalizedQuery);
    if (aStartsWithName && !bStartsWithName) return -1;
    if (!aStartsWithName && bStartsWithName) return 1;
    return 0;
  });
}

// 좌표로 가장 가까운 도시 찾기
export function findNearestCity(lat: number, lon: number): City | undefined {
  let nearest: City | undefined;
  let minDistance = Infinity;

  for (const city of CITIES) {
    const distance = Math.sqrt(
      Math.pow(city.lat - lat, 2) + Math.pow(city.lon - lon, 2)
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearest = city;
    }
  }

  return nearest;
}
