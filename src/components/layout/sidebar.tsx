'use client';

/**
 * 사이드바 컴포넌트
 * 대륙별 도시 목록 표시
 */

import { motion, AnimatePresence } from 'motion/react';
import { MapPin, ChevronRight, Globe2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  slideInFromLeft,
  staggerContainer,
  staggerItem,
  fadeIn,
} from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import { useWeatherStore } from '@/stores/use-weather-store';
import { CITY_GROUPS } from '@/lib/constants/cities';
import type { City } from '@/types/city';
import { getConditionColor } from '@/lib/weather-helpers';
import { getWeatherCondition } from '@/types/weather';
import { Skeleton } from '@/components/ui/skeleton';

interface SidebarProps {
  onCitySelect?: (city: City) => void;
  className?: string;
}

export function Sidebar({ onCitySelect, className }: SidebarProps) {
  const { isSidebarOpen } = useUIStore();
  const { selectedCity, getWeatherData } = useWeatherStore();

  // 도시별 날씨 상태 색상 가져오기
  const getCityWeatherColor = (city: City): string | undefined => {
    const weather = getWeatherData(city.id);
    if (!weather) return undefined;
    const condition = getWeatherCondition(weather.weather[0].id);
    return getConditionColor(condition);
  };

  return (
    <AnimatePresence mode="wait">
      {isSidebarOpen && (
        <motion.aside
          className={cn(
            'fixed left-0 top-16 bottom-0 w-72 z-40',
            'glass-panel rounded-none border-l-0 border-b-0',
            'overflow-y-auto scrollbar-thin scrollbar-thumb-white/10',
            className
          )}
          variants={slideInFromLeft}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <div className="p-4">
            {/* 헤더 */}
            <motion.div
              className="flex items-center gap-2 mb-6"
              variants={fadeIn}
            >
              <Globe2 className="w-5 h-5 text-brass" />
              <h2 className="font-display text-lg text-starlight">세계 도시</h2>
            </motion.div>

            {/* 대륙별 도시 목록 */}
            <motion.div
              className="space-y-6"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {CITY_GROUPS.map((group) => (
                <motion.div key={group.continent} variants={staggerItem}>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2 px-2">
                    {group.label}
                  </h3>
                  <ul className="space-y-1">
                    {group.cities.map((city) => {
                      const weatherColor = getCityWeatherColor(city);
                      const isSelected = selectedCity?.id === city.id;

                      return (
                        <li key={city.id}>
                          <button
                            type="button"
                            onClick={() => onCitySelect?.(city)}
                            className={cn(
                              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
                              'transition-all duration-200',
                              'hover:bg-white/5',
                              isSelected && 'bg-white/10 border border-brass/30'
                            )}
                          >
                            {/* 날씨 색상 인디케이터 */}
                            <div
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{
                                backgroundColor: weatherColor || 'var(--muted)',
                                boxShadow: weatherColor
                                  ? `0 0 8px ${weatherColor}`
                                  : 'none',
                              }}
                            />

                            {/* 도시 정보 */}
                            <div className="flex-1 text-left">
                              <p
                                className={cn(
                                  'font-medium',
                                  isSelected ? 'text-brass' : 'text-starlight'
                                )}
                              >
                                {city.nameKo}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {city.name}
                              </p>
                            </div>

                            {/* 화살표 아이콘 */}
                            <ChevronRight
                              className={cn(
                                'w-4 h-4 transition-transform',
                                isSelected
                                  ? 'text-brass translate-x-1'
                                  : 'text-muted-foreground'
                              )}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

// 로딩 상태의 사이드바
export function SidebarSkeleton() {
  return (
    <aside className="fixed left-0 top-16 bottom-0 w-72 z-40 glass-panel rounded-none border-l-0 border-b-0 p-4">
      <div className="flex items-center gap-2 mb-6">
        <Skeleton className="w-5 h-5 rounded" />
        <Skeleton className="w-24 h-6 rounded" />
      </div>

      {[1, 2, 3].map((group) => (
        <div key={group} className="mb-6">
          <Skeleton className="w-16 h-4 mb-3 rounded" />
          <div className="space-y-2">
            {[1, 2, 3].map((city) => (
              <div key={city} className="flex items-center gap-3 px-3 py-2">
                <Skeleton className="w-2 h-2 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="w-20 h-4 mb-1 rounded" />
                  <Skeleton className="w-14 h-3 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

export default Sidebar;
