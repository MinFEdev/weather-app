'use client';

/**
 * 앱 전역 Provider 컴포넌트
 * SWR, 애니메이션 등 클라이언트 사이드 설정
 */

import { ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { LazyMotion, domAnimation } from 'motion/react';

interface ProvidersProps {
  children: ReactNode;
}

/**
 * SWR 기본 설정
 */
const swrConfig = {
  // 에러 발생 시 재시도 횟수
  errorRetryCount: 3,
  // 포커스 시 재검증 비활성화 (날씨 데이터 특성상)
  revalidateOnFocus: false,
  // 재연결 시 재검증
  revalidateOnReconnect: true,
  // 기본 fetcher
  fetcher: async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) {
      const error = new Error('API 요청 실패');
      throw error;
    }
    return res.json();
  },
};

/**
 * 앱 전역 Provider
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <SWRConfig value={swrConfig}>
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </SWRConfig>
  );
}

export default Providers;
