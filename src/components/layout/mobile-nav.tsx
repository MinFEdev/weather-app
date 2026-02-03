'use client';

/**
 * 모바일 네비게이션 컴포넌트
 * 햄버거 메뉴 + 바텀시트 인터페이스
 */

import { useState, useCallback } from 'react';
import { m, AnimatePresence, useDragControls, PanInfo } from 'motion/react';
import Link from 'next/link';
import { Search, MapPin, Settings, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { slideInFromBottom, fadeIn, staggerContainer, staggerItem } from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import { useWeatherStore } from '@/stores/use-weather-store';
import { CITY_GROUPS, searchCities } from '@/lib/constants/cities';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { City } from '@/types/city';

interface MobileNavProps {
  onCitySelect?: (city: City) => void;
}

/**
 * 모바일 바텀시트 컴포넌트
 */
export function MobileBottomSheet({ onCitySelect }: MobileNavProps) {
  const { isBottomSheetOpen, setBottomSheetOpen } = useUIStore();
  const { selectedCity } = useWeatherStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<City[]>([]);

  const dragControls = useDragControls();

  // 검색 처리
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const results = searchCities(query);
      setSearchResults(results.slice(0, 5));
    } else {
      setSearchResults([]);
    }
  }, []);

  // 도시 선택
  const handleCityClick = useCallback(
    (city: City) => {
      setSearchQuery('');
      setSearchResults([]);
      setBottomSheetOpen(false);
      onCitySelect?.(city);
    },
    [onCitySelect, setBottomSheetOpen]
  );

  // 드래그 종료 처리
  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.y > 100 || info.velocity.y > 500) {
        setBottomSheetOpen(false);
      }
    },
    [setBottomSheetOpen]
  );

  return (
    <>
      {/* 하단 탭 바 (항상 표시) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel rounded-none border-b-0 border-x-0 safe-area-inset-bottom">
        <div className="flex items-center justify-around h-16 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setBottomSheetOpen(true)}
            className="text-starlight hover:bg-white/10"
          >
            <MapPin className="w-5 h-5" />
            <span className="sr-only">도시 목록</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-starlight hover:bg-white/10"
          >
            <Search className="w-5 h-5" />
            <span className="sr-only">검색</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-starlight hover:bg-white/10"
          >
            <Settings className="w-5 h-5" />
            <span className="sr-only">설정</span>
          </Button>
        </div>
      </div>

      {/* 바텀시트 */}
      <AnimatePresence>
        {isBottomSheetOpen && (
          <>
            {/* 배경 오버레이 */}
            <m.div
              className="md:hidden fixed inset-0 bg-black/60 z-50"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setBottomSheetOpen(false)}
            />

            {/* 시트 콘텐츠 */}
            <m.div
              className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel rounded-t-3xl max-h-[85vh] overflow-hidden"
              variants={slideInFromBottom}
              initial="hidden"
              animate="visible"
              exit="exit"
              drag="y"
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={handleDragEnd}
            >
              {/* 드래그 핸들 */}
              <div
                className="flex justify-center py-3 cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => dragControls.start(e)}
              >
                <div className="w-12 h-1 bg-white/20 rounded-full" />
              </div>

              {/* 검색 */}
              <div className="px-4 pb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="도시 검색..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10"
                  />
                </div>

                {/* 검색 결과 */}
                {searchResults.length > 0 && (
                  <m.ul
                    className="mt-2 glass-card overflow-hidden"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                  >
                    {searchResults.map((city) => (
                      <m.li key={city.id} variants={staggerItem}>
                        <div className="flex items-center hover:bg-white/5">
                          <button
                            type="button"
                            onClick={() => handleCityClick(city)}
                            className="flex-1 px-4 py-3 text-left flex items-center gap-3"
                          >
                            <MapPin className="w-4 h-4 text-brass" />
                            <div>
                              <p className="text-starlight font-medium">
                                {city.nameKo}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {city.name}, {city.countryKo}
                              </p>
                            </div>
                          </button>
                          <Link
                            href={`/city/${city.id}`}
                            className="p-3 text-muted-foreground hover:text-brass hover:bg-white/10 transition-colors"
                            onClick={() => setBottomSheetOpen(false)}
                          >
                            <ChevronRight className="w-5 h-5" />
                          </Link>
                        </div>
                      </m.li>
                    ))}
                  </m.ul>
                )}
              </div>

              {/* 도시 목록 (스크롤) */}
              <div className="overflow-y-auto max-h-[60vh] px-4 pb-safe">
                <m.div
                  className="space-y-6"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                >
                  {CITY_GROUPS.map((group) => (
                    <m.div key={group.continent} variants={staggerItem}>
                      <h3 className="text-sm font-medium text-muted-foreground mb-2 px-2">
                        {group.label}
                      </h3>
                      <ul className="space-y-1">
                        {group.cities.map((city) => (
                          <li key={city.id}>
                            <div
                              className={cn(
                                'flex items-center rounded-lg',
                                'transition-all duration-200',
                                selectedCity?.id === city.id &&
                                'bg-white/10 border border-brass/30'
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => handleCityClick(city)}
                                className={cn(
                                  'flex-1 flex items-center gap-3 px-3 py-3',
                                  'active:scale-98 hover:bg-white/5 rounded-l-lg'
                                )}
                              >
                                <MapPin
                                  className={cn(
                                    'w-4 h-4',
                                    selectedCity?.id === city.id
                                      ? 'text-brass'
                                      : 'text-muted-foreground'
                                  )}
                                />
                                <div className="flex-1 text-left">
                                  <p
                                    className={cn(
                                      'font-medium',
                                      selectedCity?.id === city.id
                                        ? 'text-brass'
                                        : 'text-starlight'
                                    )}
                                  >
                                    {city.nameKo}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {city.name}
                                  </p>
                                </div>
                              </button>
                              <Link
                                href={`/city/${city.id}`}
                                className={cn(
                                  'p-3 text-muted-foreground hover:text-brass hover:bg-white/10',
                                  'transition-colors rounded-r-lg'
                                )}
                                onClick={() => setBottomSheetOpen(false)}
                              >
                                <ChevronRight className="w-5 h-5" />
                              </Link>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </m.div>
                  ))}
                </m.div>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default MobileBottomSheet;
