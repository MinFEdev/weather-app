'use client';

/**
 * 날씨 아이콘 컴포넌트
 * lucide-react 기반 날씨 아이콘
 */

import { motion } from 'motion/react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Cloudy,
  Haze,
  Moon,
  Snowflake,
  Sun,
  type LucideProps,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { weatherIconIn } from '@/lib/motion';
import { getIconColor } from '@/lib/weather-helpers';
import type { WeatherIcon as WeatherIconType } from '@/types/weather';

interface WeatherIconProps extends Omit<LucideProps, 'ref'> {
  iconCode: WeatherIconType;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showGlow?: boolean;
}

const sizeClasses = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

// 아이콘 코드에 따른 컴포넌트 매핑
const iconComponents: Record<WeatherIconType, React.ComponentType<LucideProps>> = {
  '01d': Sun,
  '01n': Moon,
  '02d': CloudSun,
  '02n': CloudSun,
  '03d': Cloud,
  '03n': Cloud,
  '04d': Cloudy,
  '04n': Cloudy,
  '09d': CloudDrizzle,
  '09n': CloudDrizzle,
  '10d': CloudRain,
  '10n': CloudRain,
  '11d': CloudLightning,
  '11n': CloudLightning,
  '13d': CloudSnow,
  '13n': Snowflake,
  '50d': CloudFog,
  '50n': Haze,
};

/**
 * 날씨 아이콘 컴포넌트
 */
export function WeatherIcon({
  iconCode,
  animated = true,
  size = 'md',
  showGlow = false,
  className,
  ...props
}: WeatherIconProps) {
  const IconComponent = iconComponents[iconCode] || Cloud;
  const color = getIconColor(iconCode);

  const iconElement = (
    <IconComponent
      className={cn(sizeClasses[size], className)}
      style={{ color }}
      {...props}
    />
  );

  if (!animated) {
    return (
      <div
        className={cn('relative', showGlow && 'drop-shadow-lg')}
        style={showGlow ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined}
      >
        {iconElement}
      </div>
    );
  }

  return (
    <motion.div
      className={cn('relative', showGlow && 'drop-shadow-lg')}
      style={showGlow ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined}
      variants={weatherIconIn}
      initial="hidden"
      animate="visible"
    >
      {iconElement}
    </motion.div>
  );
}

/**
 * 애니메이션이 적용된 태양 아이콘
 */
export function AnimatedSunIcon({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  return (
    <motion.div
      className={cn(sizeClasses[size], className)}
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
    >
      <Sun className="w-full h-full text-weather-clear" />
    </motion.div>
  );
}

/**
 * 애니메이션이 적용된 구름 아이콘
 */
export function AnimatedCloudIcon({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  return (
    <motion.div
      className={cn(sizeClasses[size], className)}
      animate={{
        x: [0, 5, 0],
        y: [0, -3, 0],
      }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Cloud className="w-full h-full text-weather-cloudy" />
    </motion.div>
  );
}

export default WeatherIcon;
