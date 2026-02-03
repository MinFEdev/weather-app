// 랜드마크 타입 정의

export interface Landmark {
  id: string;
  name: string;
  nameKo: string;
  modelPath: string; // GLB 파일 경로
  scale?: number; // 모델 스케일 조정
  position?: [number, number, number]; // 위치 오프셋
  rotation?: [number, number, number]; // 초기 회전 (라디안)
  description?: string;
  yearBuilt?: number;
  height?: number; // 미터 단위
  credit?: string; // 모델 출처/작가
  license?: string; // 라이선스 정보
}

export interface LandmarkSceneProps {
  cityId: string;
  className?: string;
}

export interface LandmarkModelProps {
  cityId: string;
}

export interface LandmarkBaseProps {
  radius?: number;
  color?: string;
}
