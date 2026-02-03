'use client';

/**
 * 도시 마커 컴포넌트
 * 지구본 위에 표시되는 도시 위치 마커
 */

import { useRef, useState, useCallback, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { latLonToVector3 } from '@/lib/three/coordinates';
import { useCameraStore } from '@/stores/use-camera-store';
import { useWeatherStore } from '@/stores/use-weather-store';
import { getConditionColor } from '@/lib/weather-helpers';
import { getWeatherCondition } from '@/types/weather';
import { MarkerLabel } from './marker-label';
import type { City } from '@/types/city';

interface CityMarkerProps {
  city: City;
  earthRadius?: number;
  onClick?: (city: City) => void;
}

/**
 * 개별 도시 마커 컴포넌트
 */
export function CityMarker({
  city,
  earthRadius = 2,
  onClick,
}: CityMarkerProps) {
  const markerRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);

  const { focusOnCity } = useCameraStore();
  const { getWeatherData, setSelectedCity, selectedCity } = useWeatherStore();

  // 마커 위치 계산
  const position = useMemo(() => {
    return latLonToVector3(city.lat, city.lon, earthRadius + 0.02);
  }, [city.lat, city.lon, earthRadius]);

  // 날씨에 따른 색상 계산
  const markerColor = useMemo(() => {
    const weather = getWeatherData(city.id);
    if (weather) {
      const condition = getWeatherCondition(weather.weather[0].id);
      return getConditionColor(condition);
    }
    return '#c9a85c'; // 기본 브래스 색상
  }, [city.id, getWeatherData]);

  const isSelected = selectedCity?.id === city.id;

  // 호버 애니메이션
  useFrame(({ clock }) => {
    if (markerRef.current) {
      // 호버/선택 시 스케일 업
      const targetScale = isHovered || isSelected ? 1.5 : 1;
      markerRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.1
      );
    }

    if (glowRef.current) {
      // 글로우 펄스 효과
      const pulse = 1 + 0.3 * Math.sin(clock.elapsedTime * 2);
      const baseScale = isHovered || isSelected ? 3 : 2;
      glowRef.current.scale.setScalar(baseScale * pulse);

      // 글로우 투명도
      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = (isHovered || isSelected ? 0.6 : 0.3) * (0.5 + 0.5 * pulse);
    }
  });

  // 클릭 핸들러
  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      setSelectedCity(city);
      focusOnCity(city.lat, city.lon);
      onClick?.(city);
    },
    [city, setSelectedCity, focusOnCity, onClick]
  );

  // 호버 핸들러
  const handlePointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setIsHovered(true);
    document.body.style.cursor = 'pointer';
  }, []);

  const handlePointerOut = useCallback(() => {
    setIsHovered(false);
    document.body.style.cursor = 'auto';
  }, []);

  return (
    <group position={position}>
      {/* 글로우 효과 */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshBasicMaterial
          color={markerColor}
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 메인 마커 */}
      <mesh
        ref={markerRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.025, 16, 16]} />
        <meshStandardMaterial
          color={markerColor}
          emissive={markerColor}
          emissiveIntensity={isHovered || isSelected ? 0.8 : 0.4}
          roughness={0.3}
          metalness={0.5}
        />
      </mesh>

      {/* 라벨 (호버 또는 선택 시 표시) */}
      {(isHovered || isSelected) && (
        <MarkerLabel city={city} offset={[0, 0.08, 0]} />
      )}
    </group>
  );
}

/**
 * 여러 도시 마커 그룹 컴포넌트
 */
export function CityMarkers({
  cities,
  earthRadius = 2,
  onCityClick,
}: {
  cities: City[];
  earthRadius?: number;
  onCityClick?: (city: City) => void;
}) {
  return (
    <group name="city-markers">
      {cities.map((city) => (
        <CityMarker
          key={city.id}
          city={city}
          earthRadius={earthRadius}
          onClick={onCityClick}
        />
      ))}
    </group>
  );
}

export default CityMarker;
