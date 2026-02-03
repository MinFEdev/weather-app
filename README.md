# Weather Globe

전 세계 주요 도시의 날씨를 3D 지구본 위에서 확인할 수 있는 웹 앱.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-blue)
![Three.js](https://img.shields.io/badge/Three.js-0.182-green)

## 주요 기능

- **인터랙티브 3D 지구본**: Three.js 기반 지구본에서 도시를 클릭하여 날씨 확인
- **실시간 날씨 데이터**: OpenWeatherMap API 연동
- **5일 예보**: 시간대별 상세 예보 제공
- **현재 위치 기반 날씨**: Geolocation API로 현재 위치 날씨 표시
- **날씨 시각 효과**: 비/눈 등 기상 상황에 따른 파티클 이펙트

## 기술 스택

- **프레임워크**: Next.js 16 (App Router)
- **3D 렌더링**: Three.js, React Three Fiber, Drei
- **상태 관리**: Zustand
- **데이터 페칭**: SWR
- **스타일링**: Tailwind CSS
- **UI 컴포넌트**: shadcn/ui

## 시작하기

### 환경 변수 설정

`.env.local` 파일을 생성하고 OpenWeatherMap API 키를 추가합니다.

```
OPENWEATHER_API_KEY=your_api_key_here
```

API 키는 [OpenWeatherMap](https://openweathermap.org/api)에서 무료로 발급받을 수 있습니다.

### 개발 서버 실행

```bash
pnpm install
pnpm dev
```

[http://localhost:3000](http://localhost:3000)에서 확인할 수 있습니다.

## 프로젝트 구조

```
src/
├── app/              # Next.js App Router 페이지
├── components/       # UI 및 3D 컴포넌트
│   ├── three/        # Three.js 관련 (지구본, 마커, 이펙트)
│   └── ui/           # shadcn/ui 컴포넌트
├── hooks/            # 커스텀 훅 (날씨 데이터 페칭 등)
├── lib/              # 유틸리티, API 클라이언트, 상수
├── stores/           # Zustand 스토어
└── types/            # TypeScript 타입 정의
```

## 스크립트

```bash
pnpm dev      # 개발 서버
pnpm build    # 프로덕션 빌드
pnpm lint     # ESLint 실행
```
