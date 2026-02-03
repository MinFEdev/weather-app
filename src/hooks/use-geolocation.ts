/**
 * 브라우저 위치 정보 훅
 * Geolocation API를 사용하여 사용자 위치 조회
 */

'use client';

import { useCallback, useEffect } from 'react';
import { useLocationStore } from '@/stores/use-location-store';
import type { LocationError, LocationPermission } from '@/types/city';

interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

const DEFAULT_OPTIONS: GeolocationOptions = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 300000, // 5분
};

// Geolocation 에러 코드 → 메시지 변환
function getErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return '위치 권한이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해주세요.';
    case error.POSITION_UNAVAILABLE:
      return '위치 정보를 사용할 수 없습니다.';
    case error.TIMEOUT:
      return '위치 정보 요청 시간이 초과되었습니다.';
    default:
      return '위치 정보를 가져오는데 실패했습니다.';
  }
}

// Geolocation 에러 코드 → 권한 상태 변환
function getPermissionFromError(
  error: GeolocationPositionError
): LocationPermission {
  if (error.code === error.PERMISSION_DENIED) {
    return 'denied';
  }
  return 'prompt';
}

export function useGeolocation(options: GeolocationOptions = {}) {
  const {
    userLocation,
    permission,
    error,
    isLocating,
    setUserLocation,
    setPermission,
    setError,
    setLocating,
    clearLocation,
  } = useLocationStore();

  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

  // 권한 상태 확인
  const checkPermission = useCallback(async () => {
    if (!navigator.permissions) {
      return;
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setPermission(result.state as LocationPermission);

      // 권한 상태 변경 감지
      result.addEventListener('change', () => {
        setPermission(result.state as LocationPermission);
      });
    } catch {
      // permissions API를 지원하지 않는 브라우저
    }
  }, [setPermission]);

  // 위치 조회
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError({
        code: 0,
        message: '이 브라우저는 위치 정보를 지원하지 않습니다.',
      });
      setPermission('unavailable');
      return;
    }

    setLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          timestamp: position.timestamp,
        });
        setPermission('granted');
        setLocating(false);
      },
      (positionError) => {
        const locationError: LocationError = {
          code: positionError.code,
          message: getErrorMessage(positionError),
        };
        setError(locationError);
        setPermission(getPermissionFromError(positionError));
        setLocating(false);
      },
      {
        enableHighAccuracy: mergedOptions.enableHighAccuracy,
        timeout: mergedOptions.timeout,
        maximumAge: mergedOptions.maximumAge,
      }
    );
  }, [
    mergedOptions.enableHighAccuracy,
    mergedOptions.timeout,
    mergedOptions.maximumAge,
    setUserLocation,
    setPermission,
    setError,
    setLocating,
  ]);

  // 위치 감시 (연속 추적)
  const watchLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError({
        code: 0,
        message: '이 브라우저는 위치 정보를 지원하지 않습니다.',
      });
      setPermission('unavailable');
      return null;
    }

    setLocating(true);

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          timestamp: position.timestamp,
        });
        setPermission('granted');
        setLocating(false);
      },
      (positionError) => {
        const locationError: LocationError = {
          code: positionError.code,
          message: getErrorMessage(positionError),
        };
        setError(locationError);
        setPermission(getPermissionFromError(positionError));
        setLocating(false);
      },
      {
        enableHighAccuracy: mergedOptions.enableHighAccuracy,
        timeout: mergedOptions.timeout,
        maximumAge: mergedOptions.maximumAge,
      }
    );

    return watchId;
  }, [
    mergedOptions.enableHighAccuracy,
    mergedOptions.timeout,
    mergedOptions.maximumAge,
    setUserLocation,
    setPermission,
    setError,
    setLocating,
  ]);

  // 위치 감시 중지
  const clearWatch = useCallback((watchId: number) => {
    navigator.geolocation.clearWatch(watchId);
  }, []);

  // 초기 권한 상태 확인
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    // 상태
    location: userLocation,
    permission,
    error,
    isLocating,
    isSupported: typeof navigator !== 'undefined' && !!navigator.geolocation,

    // 액션
    requestLocation,
    watchLocation,
    clearWatch,
    clearLocation,
    checkPermission,
  };
}
