# 🌍 날씨 웹앱 상세 구현 계획

## 프로젝트 개요

OpenWeatherMap API + Three.js/React Three Fiber를 활용한 인터랙티브 3D 날씨 웹앱

| 항목 | 선택 |
|------|------|
| 프레임워크 | Next.js 16 + React 19 |
| 언어 | TypeScript (any 금지) |
| 패키지 매니저 | pnpm |
| 스타일링 | Tailwind CSS + shadcn/ui |
| 상태관리 | Zustand + SWR |
| 3D | Three.js + @react-three/fiber + @react-three/drei |
| 애니메이션 | Motion (framer-motion 경량버전) |
| 파일명 컨벤션 | 케밥 케이스 (kebab-case) |

---

## 디자인 컨셉: "Celestial Observatory" (천체 관측소)

19세기 천문대와 현대 우주 탐사의 융합. 사용자가 우주에서 지구를 관측하는 천문학자 경험.

### 컬러 팔레트 (Dark Theme 기본)
```
배경: Deep Space Blue (#0a0b14 → #121825)
강조: Brass/Gold (#c9a85c, #e5c76b)
텍스트: Starlight Cream (#f5f3e8)

날씨별 색상:
- 맑음: Gold (#e5c76b)
- 비: Teal Blue (#4a8fa8)
- 눈: Ice White (#e0f2f7)
- 흐림: Silver Gray (#6b7a8f)
```

### 타이포그래피
```
Display: Playfair Display (제목, 온도)
Body: IBM Plex Sans (본문, UI)
Mono: IBM Plex Mono (좌표, 수치)
```

---

## 폴더 구조

> **파일명 컨벤션**: 컴포넌트 파일은 케밥 케이스(kebab-case) 사용

```
weather-app/
├── app/
│   ├── layout.tsx              # 루트 레이아웃 + 폰트 로딩
│   ├── page.tsx                # 메인 페이지 (3D 지구본)
│   ├── globals.css             # CSS 변수 + 테마
│   ├── providers.tsx           # SWR + Zustand Provider
│   ├── api/weather/
│   │   ├── current/route.ts    # 현재 날씨 API
│   │   ├── forecast/route.ts   # 5일 예보 API
│   │   └── bulk/route.ts       # 여러 도시 동시 조회
│   └── city/[slug]/page.tsx    # 도시 상세 페이지
│
├── components/
│   ├── three/                  # 3D 컴포넌트 ('use client')
│   │   ├── scene.tsx           # Canvas + 조명 + OrbitControls
│   │   ├── earth/
│   │   │   ├── earth.tsx       # 지구본 (텍스처, 회전)
│   │   │   ├── atmosphere.tsx  # 대기 glow (Fresnel)
│   │   │   └── clouds.tsx      # 구름 레이어
│   │   ├── markers/
│   │   │   ├── city-marker.tsx # 도시 마커
│   │   │   └── marker-label.tsx # HTML 라벨
│   │   └── effects/
│   │       ├── rain-particles.tsx
│   │       └── snow-particles.tsx
│   │
│   ├── weather/
│   │   ├── weather-card.tsx    # 글래스모피즘 카드
│   │   ├── forecast-list.tsx   # 5일 예보
│   │   └── weather-icon.tsx    # 날씨 아이콘
│   │
│   ├── layout/
│   │   ├── header.tsx          # 투명 헤더
│   │   ├── sidebar.tsx         # 도시 목록
│   │   └── glass-panel.tsx     # 글래스 베이스
│   │
│   └── ui/                     # shadcn/ui 커스텀
│
├── stores/
│   ├── use-weather-store.ts    # 날씨 데이터 + 캐시
│   ├── use-location-store.ts   # 위치 + 권한
│   ├── use-ui-store.ts         # UI 상태
│   └── use-camera-store.ts     # 3D 카메라 상태
│
├── hooks/
│   ├── use-geolocation.ts      # 브라우저 위치
│   ├── use-weather.ts          # SWR 날씨 패칭
│   └── use-forecast.ts         # SWR 예보 패칭
│
├── lib/
│   ├── api/
│   │   └── weather-client.ts   # OpenWeatherMap 클라이언트
│   ├── three/
│   │   ├── coordinates.ts      # 위도/경도 → 3D 변환
│   │   └── shaders.ts          # 커스텀 셰이더
│   ├── motion.ts               # 애니메이션 프리셋
│   ├── constants/
│   │   └── cities.ts           # 주요 도시 20개
│   └── utils/
│       └── cn.ts               # clsx + tailwind-merge
│
├── types/
│   ├── weather.ts
│   ├── city.ts
│   └── three.ts
│
└── public/textures/            # 지구 텍스처
    ├── earth-day.jpg
    ├── earth-night.jpg
    ├── earth-topology.png
    └── clouds.png
```

---

## 구현 단계 (13 Phases)

### Phase 1: 프로젝트 초기화 ✅
- [x] Next.js 16 프로젝트 생성 (TypeScript, Tailwind, App Router, pnpm)
  ```bash
  pnpm create next-app@latest weather-app --typescript --tailwind --app --use-pnpm
  ```
- [x] 의존성 설치
  ```bash
  pnpm add three @react-three/fiber @react-three/drei
  pnpm add -D @types/three
  pnpm add zustand swr motion date-fns
  pnpm add react-hook-form zod @hookform/resolvers
  ```
- [x] shadcn/ui 초기화 + 컴포넌트 추가
  ```bash
  pnpm dlx shadcn@latest init
  pnpm dlx shadcn@latest add button card input skeleton tooltip dialog
  ```
- [x] `.env.local` 환경 변수 설정 (OpenWeatherMap API 키)
- [x] 텍스처 파일 다운로드 → `public/textures/`

### Phase 2: 디자인 시스템 구축 ✅
- [x] `globals.css` - CSS 변수 (컬러, 타이포, 스페이싱) + Tailwind v4 @theme 블록
- [x] 글래스모피즘 유틸리티 (`.glass`, `.glass-card`, `.glass-panel`)
- [x] 폰트 로딩 (`next/font` - Playfair Display, IBM Plex Sans, IBM Plex Mono)
- [x] `lib/motion.ts` - Motion 애니메이션 프리셋

### Phase 3: 타입 & 상수 정의 ✅
- [x] `types/weather.ts` - WeatherData, ForecastData 타입
- [x] `types/city.ts` - City 타입
- [x] `lib/constants/cities.ts` - 주요 도시 20개 (서울, 도쿄, 뉴욕 등)
- [x] 날씨별 색상 매핑

### Phase 4: 유틸리티 함수 ✅
- [x] `lib/three/coordinates.ts` - latLonToVector3 함수
- [x] `lib/utils.ts` - clsx + tailwind-merge (shadcn/ui 기본 생성)
- [x] `lib/weather-helpers.ts` - 날씨 헬퍼 함수 (색상, 아이콘 매핑)

### Phase 5: API 레이어 ✅
- [x] `lib/api/weather-client.ts` - OpenWeatherMap 클라이언트
- [x] `app/api/weather/current/route.ts`
- [x] `app/api/weather/forecast/route.ts`
- [x] `app/api/weather/bulk/route.ts`
- [x] Cache-Control 헤더 (5분 캐싱)

### Phase 6: 상태 관리 & 훅 ✅
- [x] Zustand 스토어 4개 구현
- [x] `useGeolocation.ts` - 위치 권한 + 에러 처리
- [x] `useWeather.ts` - SWR 기반 패칭
- [x] `useForecast.ts`

### Phase 7: 기본 UI 컴포넌트 ✅
- [x] `glass-panel.tsx` - 글래스모피즘 베이스
- [x] `header.tsx` - 투명 헤더 + 검색
- [x] `sidebar.tsx` - 도시 목록
- [x] 로딩/에러 상태 컴포넌트

### Phase 8: 3D 지구본 구현 ✅
- [x] `scene.tsx` - Canvas 설정 (SSR 비활성화)
- [x] `earth.tsx` - 구체 + 텍스처 (day, bump)
- [x] `atmosphere.tsx` - Fresnel 글로우 셰이더
- [x] `clouds.tsx` - 구름 레이어 (별도 회전)
- [x] 자동 회전 + OrbitControls

### Phase 9: 도시 마커 시스템 ✅
- [x] `city-marker.tsx` - 좌표 변환 + 날씨별 색상
- [x] `marker-label.tsx` - @react-three/drei Html
- [x] 호버/클릭 인터랙션
- [x] 카메라 줌인 애니메이션
- [x] 현재 위치 펄스 마커

### Phase 10: 날씨 UI 컴포넌트 ✅
- [x] `weather-card.tsx` - 현재 날씨 (Motion 애니메이션)
- [x] `forecast-list.tsx` - 5일 예보
- [x] `weather-icon.tsx` - lucide-react 기반

### Phase 11: 페이지 구현 ✅
- [x] `app/page.tsx` - 메인 (서버 컴포넌트 + 초기 데이터)
- [x] `app/city/[slug]/page.tsx` - 도시 상세
- [x] 페이지 전환 애니메이션

### Phase 12: 날씨 효과 (3D) ✅
- [x] `rain-particles.tsx` - 비 파티클
- [x] `snow-particles.tsx` - 눈 파티클
- [x] 파티클 개수 동적 조정 (모바일 1000, 데스크톱 5000)

### Phase 13: 반응형 & 최적화 ✅
- [x] 모바일 레이아웃 (햄버거 메뉴, 바텀시트)
- [x] 터치 인터랙션 최적화
- [x] React Compiler 활성화
- [x] 텍스처 압축, 코드 스플리팅

---

## 핵심 구현 상세

### 1. 좌표 변환 함수
```typescript
// lib/three/coordinates.ts
export function latLonToVector3(lat: number, lon: number, radius: number = 2): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}
```

### 2. 글래스모피즘 카드
```css
.glass-card {
  background: oklch(0.15 0.02 250 / 0.6);
  backdrop-filter: blur(20px);
  border: 1px solid oklch(1 0 0 / 0.08);
  border-radius: 16px;
  box-shadow:
    0 4px 30px oklch(0 0 0 / 0.3),
    inset 0 1px 0 oklch(1 0 0 / 0.05);
}
```

### 3. 데이터 흐름
```
서버 컴포넌트 (page.tsx)
  ↓ 초기 도시 데이터 fetch
클라이언트 (Scene.tsx)
  ↓ props로 initialCities 전달
CityMarker 렌더링
  ↓ 클릭 이벤트
카메라 애니메이션 → 라우터 이동 → 상세 페이지
```

---

## 환경 변수

```bash
# .env.local
OPENWEATHER_API_KEY=your_api_key_here
```

---

## 검증 방법

1. `pnpm dev` 실행
2. 브라우저에서 `http://localhost:3000` 접속
3. 위치 권한 허용 → 현재 위치 마커 확인
4. 지구본 드래그/줌 테스트
5. 도시 마커 호버 → 라벨 표시 확인
6. 마커 클릭 → 상세 페이지 이동 확인
7. 반응형 테스트 (모바일 뷰포트)

---

## 필요 리소스

### OpenWeatherMap API 키
- URL: https://openweathermap.org/api
- 무료 플랜: 60 calls/min, 1,000,000 calls/month
- `.env.local`에 `OPENWEATHER_API_KEY=your_key` 설정

### 지구 텍스처 다운로드 (무료)

Phase 1에서 다음 텍스처를 다운로드하여 `public/textures/`에 저장:

**three-globe 텍스처 (unpkg CDN):**
| 파일명 | 다운로드 링크 | 용도 |
|--------|--------------|------|
| earth-day.jpg | https://unpkg.com/three-globe@2.31.3/example/img/earth-blue-marble.jpg | 낮 지구 표면 (1.46MB) |
| earth-night.jpg | https://unpkg.com/three-globe@2.31.3/example/img/earth-night.jpg | 밤 지구 (715KB) |
| earth-topology.png | https://unpkg.com/three-globe@2.31.3/example/img/earth-topology.png | 범프맵 (378KB) |

**구름 텍스처 (Solar System Scope - CC BY 4.0):**
| 파일명 | 다운로드 링크 | 용도 |
|--------|--------------|------|
| clouds.png | https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg | 구름 레이어 |

> **Solar System Scope**: https://www.solarsystemscope.com/textures/ 에서 2K/8K 텍스처 무료 다운로드 가능
> **실시간 구름**: https://github.com/matteason/live-cloud-maps (3시간마다 업데이트되는 실제 구름 데이터)

---

## 주요 파일 경로 (구현 시 참조)

```
app/globals.css              # 디자인 토큰 정의
app/layout.tsx               # 폰트 로딩, Provider 래핑
tailwind.config.ts           # 커스텀 테마
lib/motion.ts                # 애니메이션 프리셋
lib/three/coordinates.ts     # 좌표 변환
components/three/scene.tsx   # 3D 메인 진입점
```
