# 도시 상세 페이지 3D 랜드마크 구현 계획

## 개요
도시 상세 페이지에 각 도시의 상징적인 랜드마크를 **GLB 모델 파일**로 배경에 표시. 메인 페이지의 지구본과 동일한 패턴(3D 배경 + UI 오버레이)으로 구현.

## 모델 파일 소스

### 다운로드 사이트 (무료, CC 라이선스)
- **Sketchfab**: https://sketchfab.com (CC-BY, CC0 필터)
- **Poly Pizza**: https://poly.pizza (CC0 Low-Poly 모델)
- **3DModels.org**: https://3dmodels.org (Royalty Free)
- **Kenney Assets**: https://kenney.nl (CC0 게임 에셋)

### 모델 선정 기준
- **포맷**: GLB (압축된 GLTF)
- **폴리곤**: 10,000 이하 (성능)
- **스타일**: Low-Poly 또는 Stylized 통일
- **라이선스**: CC0, CC-BY, Royalty Free

## 파일 구조

### 모델 파일 (20개)
```
public/
└── models/
    └── landmarks/
        ├── seoul-tower.glb
        ├── tokyo-tower.glb
        ├── temple-of-heaven.glb
        ├── marina-bay-sands.glb
        ├── burj-khalifa.glb
        ├── gateway-of-india.glb
        ├── big-ben.glb
        ├── eiffel-tower.glb
        ├── brandenburg-gate.glb
        ├── colosseum.glb
        ├── st-basils-cathedral.glb
        ├── statue-of-liberty.glb
        ├── hollywood-sign.glb
        ├── cn-tower.glb
        ├── angel-of-independence.glb
        ├── ibirapuera-obelisk.glb
        ├── obelisco-buenos-aires.glb
        ├── pyramid-giza.glb
        ├── sydney-opera-house.glb
        └── sky-tower.glb
```

### 신규 코드 파일 (8개)
```
src/
├── types/
│   └── landmark.ts                      # 랜드마크 타입 정의
├── lib/constants/
│   └── landmarks.ts                     # 20개 도시 랜드마크 데이터 + 모델 경로
├── components/three/landmarks/
│   ├── index.ts                         # 배럴 익스포트
│   ├── landmark-scene.tsx               # Canvas + 조명 + OrbitControls
│   ├── landmark-model.tsx               # useGLTF로 GLB 로딩
│   └── landmark-base.tsx                # 베이스 플랫폼
├── components/weather/
│   ├── weather-bottom-sheet.tsx         # 모바일 바텀시트 (신규)
│   └── desktop-weather-panels.tsx       # 데스크톱 fixed 패널 (신규)
```

### 수정 파일 (1개)
```
src/app/city/[slug]/city-detail-content.tsx  # 레이아웃 전면 개편
```

---

## 구현 단계

### Phase 1: 타입 및 데이터 정의

#### 1.1 `src/types/landmark.ts`
```typescript
export interface Landmark {
  id: string;
  name: string;
  nameKo: string;
  modelPath: string;           // GLB 파일 경로
  scale?: number;              // 모델 스케일 조정
  position?: [number, number, number];  // 위치 오프셋
  rotation?: [number, number, number];  // 초기 회전
  description?: string;
  yearBuilt?: number;
  height?: number;
  credit?: string;             // 모델 출처/작가
  license?: string;            // 라이선스 정보
}
```

#### 1.2 `src/lib/constants/landmarks.ts`
```typescript
export const LANDMARKS: Record<string, Landmark> = {
  seoul: {
    id: 'seoul',
    name: 'N Seoul Tower',
    nameKo: '남산타워',
    modelPath: '/models/landmarks/seoul-tower.glb',
    scale: 1,
    // ... 기타 정보
  },
  // ... 20개 도시
};
```

20개 도시 랜드마크:
| 도시 | 랜드마크 | 파일명 |
|------|----------|--------|
| Seoul | 남산타워 | seoul-tower.glb |
| Tokyo | 도쿄타워 | tokyo-tower.glb |
| Beijing | 천단 | temple-of-heaven.glb |
| Singapore | 마리나베이샌즈 | marina-bay-sands.glb |
| Dubai | 부르즈 할리파 | burj-khalifa.glb |
| Mumbai | 인도의 문 | gateway-of-india.glb |
| London | 빅벤 | big-ben.glb |
| Paris | 에펠탑 | eiffel-tower.glb |
| Berlin | 브란덴부르크 문 | brandenburg-gate.glb |
| Rome | 콜로세움 | colosseum.glb |
| Moscow | 성 바실리 대성당 | st-basils-cathedral.glb |
| New York | 자유의 여신상 | statue-of-liberty.glb |
| Los Angeles | 할리우드 사인 | hollywood-sign.glb |
| Toronto | CN 타워 | cn-tower.glb |
| Mexico City | 독립기념탑 | angel-of-independence.glb |
| São Paulo | 이비라푸에라 기념비 | ibirapuera-obelisk.glb |
| Buenos Aires | 오벨리스코 | obelisco-buenos-aires.glb |
| Cairo | 피라미드 | pyramid-giza.glb |
| Sydney | 오페라 하우스 | sydney-opera-house.glb |
| Auckland | 스카이 타워 | sky-tower.glb |

---

### Phase 2: 3D 랜드마크 씬 컴포넌트

#### 2.1 `landmark-scene.tsx`
```tsx
<div className="fixed inset-0 z-0">
  <Canvas
    camera={{ position: [0, 2, 5], fov: 45 }}
    gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
    dpr={isMobile ? 1 : [1, 2]}
    shadows={!isMobile}
    frameloop="demand"
  >
    <ambientLight intensity={0.6} />
    <spotLight position={[5, 8, 5]} color="#e5c76b" intensity={1.2} castShadow />
    <hemisphereLight color="#fff5e6" groundColor="#1a1a2e" intensity={0.4} />
    <Stars radius={50} count={3000} fade speed={0.3} />
    <Environment preset="night" />
    <OrbitControls autoRotate autoRotateSpeed={0.5} enablePan={false} />
    <LandmarkModel cityId={city.id} />
    <LandmarkBase />
  </Canvas>
</div>
```

#### 2.2 `landmark-model.tsx` (GLB 로딩)
```tsx
import { useGLTF } from '@react-three/drei';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getLandmarkById } from '@/lib/constants/landmarks';

interface LandmarkModelProps {
  cityId: string;
}

export function LandmarkModel({ cityId }: LandmarkModelProps) {
  const landmark = getLandmarkById(cityId);
  const groupRef = useRef<THREE.Group>(null);

  // GLB 모델 로딩
  const { scene } = useGLTF(landmark.modelPath);

  // 미세한 회전 애니메이션
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group
      ref={groupRef}
      scale={landmark.scale || 1}
      position={landmark.position || [0, 0, 0]}
      rotation={landmark.rotation || [0, 0, 0]}
    >
      <primitive object={scene.clone()} />
    </group>
  );
}

// 프리로딩
useGLTF.preload('/models/landmarks/*.glb');
```

#### 2.3 `landmark-base.tsx`
- 원형 플랫폼 (cylinderGeometry)
- Brass 장식 링 2개 (외부/내부)
- 그리드 헬퍼 (선택적)
- 미세한 y축 회전 애니메이션

---

### Phase 3: GLB 모델 파일 준비

#### 모델 다운로드 체크리스트
Sketchfab, Poly Pizza 등에서 다운로드:

| 도시 | 검색어 | 권장 스타일 |
|------|--------|-------------|
| Seoul | "N Seoul Tower" "Namsan Tower" | Low-Poly |
| Tokyo | "Tokyo Tower" | Low-Poly, Red |
| Beijing | "Temple of Heaven" | Low-Poly |
| Singapore | "Marina Bay Sands" | Modern |
| Dubai | "Burj Khalifa" | Low-Poly |
| Mumbai | "Gateway of India" | Low-Poly |
| London | "Big Ben" "Elizabeth Tower" | Low-Poly |
| Paris | "Eiffel Tower" | Low-Poly |
| Berlin | "Brandenburg Gate" | Low-Poly |
| Rome | "Colosseum" | Low-Poly |
| Moscow | "St Basil's Cathedral" | Low-Poly, Colorful |
| New York | "Statue of Liberty" | Low-Poly |
| Los Angeles | "Hollywood Sign" | Low-Poly |
| Toronto | "CN Tower" | Low-Poly |
| Mexico City | "Angel of Independence" | Low-Poly |
| São Paulo | "Ibirapuera Obelisk" 또는 대체 | Low-Poly |
| Buenos Aires | "Obelisco Buenos Aires" | Low-Poly |
| Cairo | "Pyramid Giza" | Low-Poly |
| Sydney | "Sydney Opera House" | Low-Poly |
| Auckland | "Sky Tower Auckland" | Low-Poly |

#### 추천 모델 링크 (전체 20개)

| 도시 | 랜드마크 | 추천 모델 링크 | 폴리곤 | 라이선스 |
|------|----------|---------------|--------|----------|
| Paris | 에펠탑 | [Eiffel Tower Low Poly by Xillute](https://sketchfab.com/3d-models/eiffel-tower-low-poly-c91c6bd4f96c4bca8e983a7c4c659d22) | Low | CC-BY |
| New York | 자유의 여신상 | [Low poly Statue of Liberty by LeonidNikolaev](https://sketchfab.com/3d-models/low-poly-statue-of-liberty-8af9fed854234e5e9c5c993221e11977) | Low | CC-BY |
| Tokyo | 도쿄타워 | [Olyginal Tokyo Tower by Ruice.Carol](https://sketchfab.com/3d-models/olyginal-tokyo-tower-7845b04442544a4289cdd8c19736dcea) | 2.2k | CC-BY |
| London | 빅벤 | [Big Ben by jettrickdesign](https://sketchfab.com/3d-models/big-ben-58064c3815f34b759a5bbb75fb8d8eb2) | 21.6k | CC-BY |
| Rome | 콜로세움 | [Colosseum by giga](https://sketchfab.com/3d-models/colosseum-f9b800d747034c2d9908696c30b2338e) | Low | CC-BY |
| Sydney | 오페라하우스 | [Sydney Opera House by Nick Reinhardt](https://sketchfab.com/3d-models/sydney-opera-house-317b2d540f0a4f7e8d87dd3b0372712d) | Low | CC-BY |
| Cairo | 피라미드 | [Giza Pyramid Low-poly by Ninja](https://sketchfab.com/3d-models/giza-pyramid-low-poly-56b9466947ea4ded9bc8a2fa625fd335) | 12 | CC-BY |
| Berlin | 브란덴부르크문 | [Cartoon Lowpoly Brandenburg Gate by antonmoek](https://sketchfab.com/3d-models/cartoon-lowpoly-berlin-brandenburg-gate-ecb53650cb544e1497e6acf9f94c14c7) | 19k | 확인필요 |
| Dubai | 부르즈 할리파 | [Burj Khalifa Dubai Landmark by giga](https://sketchfab.com/3d-models/burj-khalifa-dubai-landmark-baafaf386a504ff582b3b06fa4576c5a) | Low | CC-BY |
| Toronto | CN 타워 | [CN Tower Game Ready by Albro](https://sketchfab.com/3d-models/cn-tower-toronto-canada-game-ready-f8363ba3ad2d49f99fee759d6240b455) | Low | 확인필요 |
| Singapore | 마리나베이샌즈 | [Singapore Marina Bay Sands by Willie Tan](https://sketchfab.com/3d-models/singapore-marina-bay-sands-61870f7da1884d41bc1e1ff73e64cc08) | 19.9k | 확인필요 |
| Mumbai | 인도의 문 | [Gateway Of India by CyArk](https://sketchfab.com/3d-models/gateway-of-india-mumbai-38a652e9f3bf49039026ef65ef61ac92) | High | CC-BY |
| Los Angeles | 할리우드 사인 | [Hollywood by harris](https://sketchfab.com/3d-models/hollywood-54ec7a96162245aea5a6f36e9633d15d) | 490 | 확인필요 |
| Beijing | 천단 | [Temple of Heaven by dablive](https://sketchfab.com/3d-models/the-temple-of-heaven-in-beijing-6ba3481dbb8b4dc69ac496cca994e500) | Mid | 확인필요 |
| Buenos Aires | 오벨리스코 | [Obelisco Buenos Aires by ElNoche1](https://sketchfab.com/3d-models/obelisco-buenos-aires-60b53a9ca408456e85e0df8726220df5) | Low | 확인필요 |

#### Sketchfab에서 찾기 어려운 모델 (대체 소스)

| 도시 | 랜드마크 | 대체 소스 |
|------|----------|-----------|
| Seoul | 남산타워 | [Printables STL](https://www.printables.com/model/333152-n-seoul-tower-south-korea), [3D Warehouse](https://3dwarehouse.sketchup.com) |
| Moscow | 성 바실리 대성당 | [Cults3D STL](https://cults3d.com/en/3d-model/architecture/st-basil-cathedral-moscow), Sketchfab 직접 검색 |
| Auckland | 스카이 타워 | [Printables STL](https://www.printables.com/model/402895-auckland-sky-tower-new-zealand), [Cults3D](https://cults3d.com/en/3d-model/architecture/auckland-sky-tower) |
| Mexico City | 독립기념탑 | [CGTrader](https://www.cgtrader.com) 검색, Sketchfab 직접 검색 |
| São Paulo | 이비라푸에라 기념비 | 대체 오벨리스크 모델 사용 또는 직접 검색 |

**대체 소스:**
- [Poly Pizza CC0 Models](https://poly.pizza/search/CC0) - 로그인 불필요
- [Poly Pizza Buildings](https://poly.pizza/explore/Buildings) - 건물 카테고리
- [Printables](https://www.printables.com) - STL → GLB 변환 필요
- [Cults3D](https://cults3d.com) - 무료 STL 모델

#### 모델 최적화
다운로드 후 필요시 최적화:
- **gltf-transform**: `npx @gltf-transform/cli optimize input.glb output.glb`
- **Blender**: 폴리곤 리덕션, 텍스처 리사이즈
- 목표: 각 파일 500KB 이하

---

### Phase 4: 레이아웃 변경

#### 4.1 `city-detail-content.tsx` 수정

**변경 전**: 그리드 레이아웃 (container 내 카드 배치)
**변경 후**: 풀스크린 3D 배경 + fixed/absolute UI 오버레이

```tsx
<div className="min-h-screen bg-space overflow-hidden">
  {/* 3D 배경 (z-0) */}
  {is3DEnabled && <LandmarkScene cityId={city.id} />}

  {/* 폴백 배경 */}
  {!is3DEnabled && <div className="fixed inset-0 bg-space-radial opacity-50" />}

  {/* UI 레이어 (z-10) */}
  <div className="relative z-10">
    {/* 헤더 (fixed top) */}
    <header className="fixed top-0 left-0 right-0 z-20 glass-panel">
      <Link href="/"><ArrowLeft /></Link>
      <h1>{city.nameKo}</h1>
      <p>{landmark?.nameKo}</p>
    </header>

    {/* 데스크톱: fixed 패널들 */}
    <div className="hidden md:block">
      <DesktopWeatherPanels city={city} weather={weather} forecast={forecast} />
    </div>

    {/* 모바일: 바텀시트 */}
    <div className="md:hidden">
      <WeatherBottomSheet city={city} weather={weather} forecast={forecast} />
    </div>
  </div>
</div>
```

#### 4.2 `desktop-weather-panels.tsx`
```
┌─────────────────────────────────────────────────────────┐
│                     [헤더 fixed top]                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐                         ┌──────────────┐ │
│  │ 현재날씨 │                         │   5일 예보   │ │
│  │ (fixed   │      [3D 랜드마크]      │  + 온도차트  │ │
│  │  left    │                         │ (fixed right)│ │
│  │  bottom) │                         │              │ │
│  └──────────┘                         └──────────────┘ │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐│
│  │           시간별 예보 (fixed bottom center)         ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

위치:
- 날씨 카드: `fixed left-6 bottom-6 w-80`
- 5일 예보+차트: `fixed right-6 top-24 bottom-6 w-80`
- 시간별 예보: `fixed left-6 right-6 bottom-6 lg:left-[22rem] lg:right-[22rem]`

#### 4.3 `weather-bottom-sheet.tsx`
- **접힌 상태** (height: 120px): 온도 + 아이콘 + 날씨 설명
- **펼친 상태** (top-24 ~ bottom-0): 전체 날씨 정보 스크롤
- 드래그 핸들 (상단 바)
- Framer Motion drag + useMotionValue
- `useUIStore.isBottomSheetOpen` 연동

---

### Phase 5: 성능 최적화

**결정 사항**:
- 모델: GLB 파일 (10,000 폴리곤 이하)
- 모바일 3D: 활성화 (DPR=1, 저품질 최적화)

| 항목 | 모바일 | 데스크톱 |
|------|--------|----------|
| DPR | 1 | [1, 2] |
| 안티앨리어싱 | false | true |
| 그림자 | false | true |
| frameloop | demand | demand |

추가 최적화:
- `useMemo`로 랜드마크 데이터 캐싱
- `useGLTF.preload()`로 모델 프리로딩
- 각 모델 파일 500KB 이하 목표
- Draco 압축 적용 가능

---

## 구현 순서 (체크리스트)

### Step 1: GLB 모델 파일 준비
- [ ] `public/models/landmarks/` 폴더 생성
- [ ] Sketchfab/Poly Pizza에서 20개 모델 다운로드
- [ ] 필요시 gltf-transform으로 최적화 (500KB 이하)
- [ ] 파일명 통일 (kebab-case.glb)
- [ ] 라이선스 확인 및 기록

### Step 2: 타입 및 데이터
- [x] `src/types/landmark.ts` 작성
- [x] `src/lib/constants/landmarks.ts` 작성 (20개 데이터 + 모델 경로)

### Step 3: 3D 컴포넌트
- [ ] `src/components/three/landmarks/landmark-scene.tsx` 작성
- [ ] `src/components/three/landmarks/landmark-model.tsx` 작성 (useGLTF)
- [ ] `src/components/three/landmarks/landmark-base.tsx` 작성
- [ ] `src/components/three/landmarks/index.ts` 배럴 익스포트
- [ ] 로딩 Suspense 폴백 구현

### Step 4: 레이아웃 변경
- [ ] `src/components/weather/desktop-weather-panels.tsx` 작성
- [ ] `src/components/weather/weather-bottom-sheet.tsx` 작성
- [ ] `src/app/city/[slug]/city-detail-content.tsx` 수정

### Step 5: 테스트 및 검증
- [ ] 각 도시 페이지 렌더링 확인 (20개)
- [ ] 모델 로딩 확인 (콘솔 에러 없음)
- [ ] OrbitControls 동작 확인
- [ ] 반응형 레이아웃 확인 (PC/태블릿/모바일)
- [ ] 바텀시트 드래그 동작 확인
- [ ] 3D 토글 (is3DEnabled) 확인
- [ ] `pnpm build` 성공 확인
- [ ] 번들 크기 확인 (모델 파일 총 용량)

---

## 검증 방법

```bash
# 1. 개발 서버 실행
pnpm dev

# 2. 각 도시 페이지 확인
# /city/seoul, /city/paris, /city/tokyo 등

# 3. 확인 항목
# - 3D 랜드마크 렌더링
# - OrbitControls 드래그/줌
# - 자동 회전 애니메이션
# - 모바일 바텀시트 드래그
# - 날씨 정보 표시

# 4. 빌드 테스트
pnpm build
```

---

## 기술 스택 활용

- **Three.js**: GLB 모델 렌더링
- **@react-three/fiber**: Canvas, useFrame, useThree
- **@react-three/drei**: useGLTF, OrbitControls, Environment, Stars
- **Framer Motion**: 바텀시트 드래그, UI 애니메이션
- **Zustand**: `useUIStore.is3DEnabled`, `isBottomSheetOpen`
- **Tailwind CSS**: fixed 포지셔닝, 반응형 유틸리티
