'use client';

/**
 * 전역 에러 바운더리 (Root Layout 포함)
 * Root Layout에서 에러 발생 시 표시되는 폴백 UI
 * 주의: html, body 태그를 직접 렌더링해야 함
 */

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // 에러 로깅 (프로덕션에서는 에러 트래킹 서비스로 전송)
    console.error('전역 에러:', error.message);
  }, [error]);

  return (
    <html lang="ko" className="dark">
      <body className="font-sans antialiased bg-[#0a0e1a] text-white min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center p-8 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
          {/* 아이콘 */}
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-red-500/10">
              <svg
                className="w-8 h-8 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>

          {/* 제목 */}
          <h1 className="text-xl font-semibold text-white/90 mb-2">
            앱에 문제가 발생했습니다
          </h1>

          {/* 메시지 */}
          <p className="text-white/60 mb-6">
            예상치 못한 오류가 발생했습니다. 페이지를 새로고침하거나 다시 시도해주세요.
          </p>

          {/* 버튼 */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={reset}
              className="px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
            >
              다시 시도
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 rounded-lg bg-white/10 text-white/80 border border-white/20 hover:bg-white/20 transition-colors"
            >
              홈으로
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
