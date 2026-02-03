'use client';

/**
 * 전역 에러 바운더리
 * 런타임 에러 발생 시 표시되는 폴백 UI
 */

import { useEffect } from 'react';
import { ErrorState } from '@/components/layout/error-state';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // 에러 로깅 (프로덕션에서는 에러 트래킹 서비스로 전송)
    console.error('앱 에러:', error.message);
  }, [error]);

  return (
    <div className="min-h-screen bg-space flex items-center justify-center p-4">
      <ErrorState
        type="general"
        title="문제가 발생했습니다"
        message="예상치 못한 오류가 발생했습니다. 다시 시도해주세요."
        onRetry={reset}
        fullScreen={false}
      />
    </div>
  );
}
