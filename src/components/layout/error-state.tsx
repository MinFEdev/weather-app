'use client';

/**
 * 에러 상태 컴포넌트
 * 에러 메시지 및 재시도 기능 제공
 */

import { motion } from 'motion/react';
import {
  AlertCircle,
  RefreshCcw,
  WifiOff,
  MapPinOff,
  ServerCrash,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { GlassPanel } from './glass-panel';

type ErrorType = 'general' | 'network' | 'location' | 'api';

interface ErrorStateProps {
  title?: string;
  message?: string;
  type?: ErrorType;
  onRetry?: () => void;
  fullScreen?: boolean;
  className?: string;
}

const errorIcons: Record<ErrorType, typeof AlertCircle> = {
  general: AlertCircle,
  network: WifiOff,
  location: MapPinOff,
  api: ServerCrash,
};

const defaultMessages: Record<ErrorType, { title: string; message: string }> = {
  general: {
    title: '오류가 발생했습니다',
    message: '잠시 후 다시 시도해주세요.',
  },
  network: {
    title: '네트워크 연결 오류',
    message: '인터넷 연결을 확인하고 다시 시도해주세요.',
  },
  location: {
    title: '위치 정보를 가져올 수 없습니다',
    message: '위치 권한을 허용하거나 도시를 직접 검색해주세요.',
  },
  api: {
    title: '날씨 데이터를 불러올 수 없습니다',
    message: '서버에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
  },
};

/**
 * 에러 상태 컴포넌트
 */
export function ErrorState({
  title,
  message,
  type = 'general',
  onRetry,
  fullScreen = false,
  className,
}: ErrorStateProps) {
  const IconComponent = errorIcons[type];
  const defaultContent = defaultMessages[type];

  const content = (
    <GlassPanel
      variant="card"
      className={cn('p-8 max-w-md mx-auto text-center', className)}
    >
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        {/* 아이콘 */}
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-full bg-destructive/10">
            <IconComponent className="w-8 h-8 text-destructive" />
          </div>
        </div>

        {/* 제목 */}
        <h3 className="font-display text-xl text-starlight mb-2">
          {title || defaultContent.title}
        </h3>

        {/* 메시지 */}
        <p className="text-muted-foreground mb-6">
          {message || defaultContent.message}
        </p>

        {/* 재시도 버튼 */}
        {onRetry && (
          <Button
            onClick={onRetry}
            variant="outline"
            className="border-brass/30 text-brass hover:bg-brass/10"
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            다시 시도
          </Button>
        )}
      </motion.div>
    </GlassPanel>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center p-4 z-50">
        {content}
      </div>
    );
  }

  return content;
}

/**
 * 인라인 에러 메시지 (작은 영역용)
 */
export function InlineError({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <motion.div
      className={cn(
        'flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-sm',
        className
      )}
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
    >
      <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
      <span className="text-destructive/80 flex-1">{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-destructive hover:text-destructive/80 transition-colors"
        >
          <RefreshCcw className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}

/**
 * 빈 상태 컴포넌트 (데이터 없음)
 */
export function EmptyState({
  title = '데이터가 없습니다',
  message = '표시할 내용이 없습니다.',
  icon: Icon = AlertCircle,
  action,
  className,
}: {
  title?: string;
  message?: string;
  icon?: typeof AlertCircle;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}) {
  return (
    <motion.div
      className={cn('text-center py-12', className)}
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
    >
      <div className="flex justify-center mb-4">
        <div className="p-4 rounded-full bg-muted/20">
          <Icon className="w-8 h-8 text-muted-foreground" />
        </div>
      </div>

      <h3 className="font-display text-lg text-starlight mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{message}</p>

      {action && (
        <Button
          onClick={action.onClick}
          variant="outline"
          size="sm"
          className="border-brass/30 text-brass hover:bg-brass/10"
        >
          {action.label}
        </Button>
      )}
    </motion.div>
  );
}

export default ErrorState;
