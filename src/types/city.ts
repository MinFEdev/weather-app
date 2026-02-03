/**
 * 도시 관련 타입 정의
 */

// 대륙 구분
export type Continent =
  | 'asia'
  | 'europe'
  | 'north-america'
  | 'south-america'
  | 'africa'
  | 'oceania';

// 도시 정보
export interface City {
  id: string;           // 고유 식별자 (slug)
  name: string;         // 영문 도시명
  nameKo: string;       // 한글 도시명
  country: string;      // 국가 코드 (ISO 3166-1 alpha-2)
  countryKo: string;    // 한글 국가명
  continent: Continent;
  lat: number;          // 위도
  lon: number;          // 경도
  timezone: string;     // IANA 타임존 (예: 'Asia/Seoul')
  population?: number;  // 인구 (선택)
}

// 도시 그룹 (대륙별)
export interface CityGroup {
  continent: Continent;
  label: string;        // 표시 이름
  cities: City[];
}

// 검색 결과 항목
export interface CitySearchResult extends City {
  matchScore: number;   // 검색 매칭 점수
}

// 사용자 위치
export interface UserLocation {
  lat: number;
  lon: number;
  city?: string;
  country?: string;
  timestamp: number;
}

// 위치 권한 상태
export type LocationPermission = 'granted' | 'denied' | 'prompt' | 'unavailable';

// 위치 에러
export interface LocationError {
  code: number;
  message: string;
}
