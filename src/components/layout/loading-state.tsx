'use client';

/**
 * 로딩 상태 컴포넌트
 * 전체 페이지 및 섹션 로딩 표시
 */

import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeIn, pulse } from '@/lib/motion';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

const textSizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

/**
 * 로딩 스피너 컴포넌트
 */
export function LoadingSpinner({
  message = '로딩 중...',
  size = 'md',
  fullScreen = false,
  className,
}: LoadingStateProps) {
  const content = (
    <motion.div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        fullScreen && 'min-h-screen',
        className
      )}
      variants={fadeIn}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="relative"
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        <Loader2 className={cn(sizeClasses[size], 'text-brass')} />
      </motion.div>

      {message && (
        <p className={cn(textSizeClasses[size], 'text-muted-foreground')}>
          {message}
        </p>
      )}
    </motion.div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}

/**
 * 펄스 로딩 인디케이터 (도시 마커용)
 */
export function PulseIndicator({
  color = 'var(--brass)',
  size = 'md',
}: {
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizePixels = {
    sm: 8,
    md: 12,
    lg: 16,
  };

  return (
    <motion.div
      className="relative"
      style={{
        width: sizePixels[size],
        height: sizePixels[size],
      }}
    >
      {/* 중앙 점 */}
      <div
        className="absolute inset-0 rounded-full"
        style={{ backgroundColor: color }}
      />

      {/* 펄스 링 */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          border: `2px solid ${color}`,
        }}
        animate={{
          scale: [1, 2],
          opacity: [0.8, 0],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeOut',
        }}
      />
    </motion.div>
  );
}

/**
 * 스켈레톤 로더 - 날씨 카드용
 */
export function WeatherCardSkeleton() {
  return (
    <div className="glass-card p-6 space-y-4 animate-pulse">
      {/* 도시명 */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-24 bg-white/10 rounded" />
          <div className="h-4 w-16 bg-white/5 rounded" />
        </div>
        <div className="h-12 w-12 bg-white/10 rounded-full" />
      </div>

      {/* 온도 */}
      <div className="h-16 w-32 bg-white/10 rounded" />

      {/* 상세 정보 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="h-4 bg-white/5 rounded" />
        <div className="h-4 bg-white/5 rounded" />
        <div className="h-4 bg-white/5 rounded" />
        <div className="h-4 bg-white/5 rounded" />
      </div>
    </div>
  );
}

/**
 * 스켈레톤 로더 - 예보 리스트용
 */
export function ForecastListSkeleton() {
  return (
    <div className="glass-card p-4 space-y-3 animate-pulse">
      <div className="h-5 w-20 bg-white/10 rounded mb-4" />
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center justify-between py-2">
          <div className="h-4 w-12 bg-white/10 rounded" />
          <div className="h-8 w-8 bg-white/5 rounded-full" />
          <div className="flex gap-2">
            <div className="h-4 w-8 bg-white/10 rounded" />
            <div className="h-4 w-8 bg-white/5 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoadingSpinner;
