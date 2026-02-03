/**
 * Three.js 관련 타입 정의
 */

import type { Vector3 } from 'three';

// 3D 마커 위치
export interface MarkerPosition {
  position: Vector3;
  normal: Vector3;  // 표면 법선 벡터 (마커 방향용)
}

// 카메라 상태
export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
  zoom: number;
}

// 지구본 설정
export interface EarthConfig {
  radius: number;
  segments: number;
  rotationSpeed: number;
  autoRotate: boolean;
}

// 마커 설정
export interface MarkerConfig {
  size: number;
  color: string;
  pulseSpeed: number;
  hoverScale: number;
}

// 파티클 설정 (비/눈 효과)
export interface ParticleConfig {
  count: number;
  size: number;
  speed: number;
  spread: number;
  color: string;
  opacity: number;
}

// 조명 설정
export interface LightingConfig {
  ambientIntensity: number;
  directionalIntensity: number;
  directionalPosition: [number, number, number];
}

// 대기 효과 설정
export interface AtmosphereConfig {
  color: string;
  coefficient: number;
  power: number;
  opacity: number;
}
