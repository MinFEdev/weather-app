# 🌍 날씨 웹앱 구현 계획

OpenWeatherMap API + Three.js/React Three Fiber를 활용한 인터랙티브 날씨 웹앱

## 프로젝트 개요

| 항목 | 내용 |
|------|------|
| 프레임워크 | Next.js 16 + React 19.2 |
| 언어 | TypeScript |
| 스타일링 | Tailwind CSS + shadcn/ui |
| 상태관리 | Zustand |
| 데이터 패칭 | SWR (클라이언트) + Server Components (초기 데이터) |
| 3D | Three.js + @react-three/fiber + @react-three/drei |
| DOM 애니메이션 | Motion (framer-motion 경량 버전) |
| API | OpenWeatherMap (무료 플랜) |

### Next.js 16 주요 이점
- **Turbopack 기본** - 빌드 2-5배, Fast Refresh 10배 빠름
- **React Compiler** - 자동 메모이제이션
- **View Transitions** - 페이지 전환 애니메이션 네이티브 지원

---

## 핵심 기능

### 1. 인터랙티브 3D 지구본 (메인 페이지)
- 고해상도 지구 텍스처 + 구름 레이어
- 실시간 낮/밤 영역 표시
- 대기 glow 효과 (Fresnel shader)
- 드래그 회전 + 줌 인/아웃

### 2. 도시 마커 시스템
- 세계 주요 도시에 빛나는 마커 표시
- 날씨에 따른 마커 색상 (맑음: 금색, 비: 파란색, 눈: 흰색 등)
- 호버 시 도시명/온도 팝업
- 클릭 시 카메라 줌인 → 상세 페이지 이동

### 3. 현재 위치 기반 날씨
- 브라우저 Geolocation API로 위치 획득
- 현재 위치에 특별 마커 (펄스 애니메이션)
- 앱 시작 시 해당 위치로 자동 포커스

### 4. 도시 상세 페이지
- 현재 날씨 상세 정보 (온도, 습도, 풍속, 기압 등)
- 5일 예보 (3시간 단위)
- 날씨별 3D 효과 배경 (비, 눈, 맑음, 흐림)

---

## 폴더 구조

```
weather-app/
├── app/
│   ├── layout.tsx              # 루트 레이아웃
│   ├── page.tsx                # 메인 (3D 지구본)
│   ├── globals.css
│   ├── api/weather/
│   │   ├── current/route.ts    # 현재 날씨 API
│   │   ├── forecast/route.ts   # 5일 예보 API
│   │   └── geocoding/route.ts  # 도시 검색 API
│   └── city/[slug]/page.tsx    # 도시 상세 페이지
│
├── components/
│   ├── three/                  # 3D 컴포넌트
│   │   ├── Scene.tsx           # 메인 3D 씬
│   │   ├── Earth.tsx           # 지구본
│   │   ├── CityMarker.tsx      # 도시 마커
│   │   ├── WeatherParticles.tsx # 날씨 파티클
│   │   └── Atmosphere.tsx      # 대기 효과
│   ├── weather/                # 날씨 UI 컴포넌트
│   │   ├── CurrentWeatherCard.tsx
│   │   ├── ForecastList.tsx
│   │   └── WeatherIcon.tsx
│   └── ui/                     # shadcn/ui
│
├── stores/
│   ├── weatherStore.ts         # 날씨 데이터
│   ├── locationStore.ts        # 위치 상태
│   └── uiStore.ts              # UI 상태
│
├── hooks/
│   ├── useGeolocation.ts
│   └── useWeather.ts
│
├── lib/
│   ├── api.ts                  # API 클라이언트
│   ├── constants.ts            # 도시 목록
│   └── coordinates.ts          # 좌표 변환 유틸
│
├── types/
│   ├── weather.ts
│   ├── city.ts
│   └── three.ts
│
└── public/textures/            # 지구 텍스처
```

---

## 구현 단계

### Phase 1: 프로젝트 초기 설정
- [ ] Next.js 16 프로젝트 생성 (TypeScript, Tailwind CSS, Turbopack)
- [ ] shadcn/ui 초기화 + 기본 컴포넌트
- [ ] Three.js + Motion 패키지 설치
- [ ] 환경 변수 설정 (.env.local)

### Phase 2: API 레이어 구축
- [ ] 타입 정의 (weather.ts, city.ts)
- [ ] API 라우트 구현 (current, forecast, geocoding)
- [ ] 에러 핸들링 및 데이터 가공

### Phase 3: 상태 관리 & 데이터 패칭 구축
- [ ] Zustand 스토어 구현 (UI 상태, 선택된 도시)
- [ ] SWR 설정 및 커스텀 훅 (useWeather, useForecast)
- [ ] useGeolocation 훅 (브라우저 위치)

**데이터 패칭 전략:**
```
서버 컴포넌트: 초기 데이터 (도시 목록, 상세 페이지)
클라이언트 (SWR): 현재 위치, 실시간 갱신, 3D 인터랙션 후 패칭
```

### Phase 4: 기본 UI 컴포넌트
- [ ] 레이아웃 (Header, Sidebar)
- [ ] 날씨 카드 컴포넌트
- [ ] 로딩/에러 상태

### Phase 5: 3D 지구본 구현
- [ ] Canvas + Scene 설정 (SSR 비활성화)
- [ ] 지구본 렌더링 (텍스처, 범프맵)
- [ ] 대기 glow 효과
- [ ] 구름 레이어

### Phase 6: 도시 마커 시스템
- [ ] 위도/경도 → 3D 좌표 변환
- [ ] CityMarker 컴포넌트
- [ ] 호버/클릭 인터랙션
- [ ] 카메라 애니메이션

### Phase 7: 페이지 연동
- [ ] 메인 페이지 완성 (지구본 + 날씨 카드)
- [ ] 도시 상세 페이지
- [ ] 라우팅 연결

### Phase 8: 날씨 효과 & 마무리
- [ ] 날씨별 파티클 효과 (비, 눈)
- [ ] 반응형 대응
- [ ] 성능 최적화

---

## 주요 파일 상세

### `/components/three/Earth.tsx`
```
- 지구 구체 (SphereGeometry)
- 텍스처: day map, night map, bump map, clouds
- 셰이더로 낮/밤 전환
- 자동 회전 애니메이션
```

### `/components/three/CityMarker.tsx`
```
- 3D 위치에 빛나는 점
- Html 컴포넌트로 라벨 표시
- 날씨별 색상 변경
- 클릭 시 상세 페이지 이동
```

### `/stores/weatherStore.ts`
```typescript
- currentLocationWeather: 현재 위치 날씨
- citiesWeather: 도시별 날씨 캐시
- fetchCurrentLocationWeather()
- fetchCityWeather()
```

---

## 필요 패키지

```bash
# 3D
three @react-three/fiber @react-three/drei @types/three

# DOM 애니메이션
motion

# 상태관리 & 데이터 패칭
zustand swr

# UI (shadcn/ui 설치 시 자동)
class-variance-authority clsx tailwind-merge lucide-react

# 폼/유효성
react-hook-form zod @hookform/resolvers

# 유틸
date-fns
```

### Motion 활용 예정
- 페이지 전환 애니메이션 (AnimatePresence)
- 날씨 카드 등장/호버 효과
- 사이드바 토글 애니메이션
- 로딩 상태 전환

---

## 검증 방법

1. **개발 서버 실행**: `npm run dev`
2. **현재 위치 확인**: 브라우저 위치 권한 허용 → 현재 위치 날씨 표시
3. **지구본 인터랙션**: 드래그 회전, 줌 동작 확인
4. **도시 마커 클릭**: 상세 페이지 이동 및 날씨 정보 표시
5. **반응형 테스트**: 모바일/태블릿 뷰포트에서 UI 확인

---

## 참고

- OpenWeatherMap API 키 필요 (https://openweathermap.org/api)
- 지구 텍스처: NASA Visible Earth (https://visibleearth.nasa.gov/)
