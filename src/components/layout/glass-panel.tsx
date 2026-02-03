'use client';

/**
 * 글래스모피즘 패널 컴포넌트
 * 글래스 효과가 적용된 베이스 컴포넌트
 */

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/utils';
import { glassCard, fadeIn } from '@/lib/motion';

type GlassPanelVariant = 'card' | 'panel' | 'subtle';

interface GlassPanelProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  variant?: GlassPanelVariant;
  animated?: boolean;
  hoverable?: boolean;
  glow?: 'clear' | 'rain' | 'snow' | 'cloudy';
}

const variantClasses: Record<GlassPanelVariant, string> = {
  card: 'glass-card',
  panel: 'glass-panel',
  subtle: 'glass',
};

const glowClasses: Record<string, string> = {
  clear: 'glow-clear',
  rain: 'glow-rain',
  snow: 'glow-snow',
  cloudy: 'glow-cloudy',
};

/**
 * 글래스모피즘 패널
 * @param variant - 스타일 변형 (card, panel, subtle)
 * @param animated - 애니메이션 활성화 여부
 * @param hoverable - 호버 효과 활성화 여부
 * @param glow - 날씨별 글로우 효과
 */
export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  (
    {
      children,
      className,
      variant = 'card',
      animated = true,
      hoverable = false,
      glow,
      ...props
    },
    ref
  ) => {
    const baseClasses = cn(
      variantClasses[variant],
      glow && glowClasses[glow],
      hoverable && 'transition-transform hover:-translate-y-1',
      className
    );

    if (!animated) {
      return (
        <div ref={ref} className={baseClasses} {...(props as HTMLAttributes<HTMLDivElement>)}>
          {children}
        </div>
      );
    }

    return (
      <motion.div
        ref={ref}
        className={baseClasses}
        variants={hoverable ? glassCard : fadeIn}
        initial="hidden"
        animate="visible"
        exit="exit"
        whileHover={hoverable ? 'hover' : undefined}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassPanel.displayName = 'GlassPanel';

export default GlassPanel;
