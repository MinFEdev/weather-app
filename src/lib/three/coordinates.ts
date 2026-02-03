/**
 * 위도/경도를 3D 좌표로 변환하는 유틸리티 함수
 */

import * as THREE from 'three';

/**
 * 위도/경도를 Three.js Vector3 좌표로 변환
 * 지구본 표면의 위치를 계산
 *
 * @param lat - 위도 (-90 ~ 90)
 * @param lon - 경도 (-180 ~ 180)
 * @param radius - 지구본 반지름 (기본값: 2)
 * @returns Three.js Vector3 좌표
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number = 2
): THREE.Vector3 {
  // 위도를 구면 좌표계의 phi로 변환 (북극 = 0, 남극 = PI)
  const phi = (90 - lat) * (Math.PI / 180);
  // 경도를 구면 좌표계의 theta로 변환
  const theta = (lon + 180) * (Math.PI / 180);

  // 구면 좌표를 직교 좌표로 변환
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

/**
 * 위도/경도에서 표면 법선 벡터 계산
 * 마커의 방향 설정에 사용
 *
 * @param lat - 위도
 * @param lon - 경도
 * @returns 정규화된 법선 벡터
 */
export function latLonToNormal(lat: number, lon: number): THREE.Vector3 {
  return latLonToVector3(lat, lon, 1).normalize();
}

/**
 * 3D 좌표를 위도/경도로 역변환
 *
 * @param position - Three.js Vector3 좌표
 * @returns { lat, lon } 객체
 */
export function vector3ToLatLon(position: THREE.Vector3): {
  lat: number;
  lon: number;
} {
  const radius = position.length();
  const normalized = position.clone().normalize();

  // y 좌표에서 위도 계산
  const lat = 90 - Math.acos(normalized.y) * (180 / Math.PI);
  // x, z 좌표에서 경도 계산
  const lon = Math.atan2(normalized.z, -normalized.x) * (180 / Math.PI) - 180;

  return {
    lat,
    lon: lon < -180 ? lon + 360 : lon > 180 ? lon - 360 : lon,
  };
}

/**
 * 두 지점 간의 대원 거리 계산 (Haversine 공식)
 *
 * @param lat1 - 첫 번째 지점 위도
 * @param lon1 - 첫 번째 지점 경도
 * @param lat2 - 두 번째 지점 위도
 * @param lon2 - 두 번째 지점 경도
 * @returns 거리 (km)
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // 지구 반지름 (km)
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * 각도를 라디안으로 변환
 */
export function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * 라디안을 각도로 변환
 */
export function toDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

/**
 * 카메라가 특정 위치를 바라보도록 위치 계산
 *
 * @param lat - 타겟 위도
 * @param lon - 타겟 경도
 * @param distance - 카메라와 타겟 간 거리
 * @param earthRadius - 지구본 반지름
 * @returns 카메라 위치 Vector3
 */
export function getCameraPositionForLocation(
  lat: number,
  lon: number,
  distance: number,
  earthRadius: number = 2
): THREE.Vector3 {
  const targetPosition = latLonToVector3(lat, lon, earthRadius);
  const normal = latLonToNormal(lat, lon);

  // 타겟 위치에서 법선 방향으로 distance만큼 떨어진 위치
  return targetPosition.clone().add(normal.multiplyScalar(distance));
}

/**
 * 두 Vector3 사이를 부드럽게 보간
 *
 * @param start - 시작 위치
 * @param end - 끝 위치
 * @param t - 보간 계수 (0 ~ 1)
 * @returns 보간된 위치
 */
export function lerpVector3(
  start: THREE.Vector3,
  end: THREE.Vector3,
  t: number
): THREE.Vector3 {
  return start.clone().lerp(end, t);
}

/**
 * 구면 선형 보간 (Slerp) - 지구 표면 위 이동에 적합
 *
 * @param start - 시작 위치
 * @param end - 끝 위치
 * @param t - 보간 계수 (0 ~ 1)
 * @returns 보간된 위치
 */
export function slerpVector3(
  start: THREE.Vector3,
  end: THREE.Vector3,
  t: number
): THREE.Vector3 {
  const startNorm = start.clone().normalize();
  const endNorm = end.clone().normalize();

  // 두 벡터 사이의 각도
  const dot = startNorm.dot(endNorm);
  const theta = Math.acos(Math.min(Math.max(dot, -1), 1));

  if (theta < 0.001) {
    // 각도가 매우 작으면 선형 보간 사용
    return lerpVector3(start, end, t);
  }

  const sinTheta = Math.sin(theta);
  const ratioA = Math.sin((1 - t) * theta) / sinTheta;
  const ratioB = Math.sin(t * theta) / sinTheta;

  const radius = start.length() * (1 - t) + end.length() * t;

  return new THREE.Vector3(
    startNorm.x * ratioA + endNorm.x * ratioB,
    startNorm.y * ratioA + endNorm.y * ratioB,
    startNorm.z * ratioA + endNorm.z * ratioB
  ).multiplyScalar(radius);
}
