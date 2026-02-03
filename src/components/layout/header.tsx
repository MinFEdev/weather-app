'use client';

/**
 * 헤더 컴포넌트
 * 투명 글래스 헤더 + 검색 기능
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Menu,
  X,
  MapPin,
  Thermometer,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeIn, fadeInDown, scaleIn } from '@/lib/motion';
import { useUIStore } from '@/stores/use-ui-store';
import { useLocationStore } from '@/stores/use-location-store';
import { searchCities } from '@/lib/constants/cities';
import type { City } from '@/types/city';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface HeaderProps {
  onCitySelect?: (city: City) => void;
  className?: string;
}

export function Header({ onCitySelect, className }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<City[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const { isSidebarOpen, toggleSidebar, temperatureUnit, toggleTemperatureUnit } =
    useUIStore();
  const { userLocation } = useLocationStore();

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
      setIsSearchFocused(false);
      onCitySelect?.(city);
    },
    [onCitySelect]
  );

  // 검색창 닫기
  const handleSearchBlur = useCallback(() => {
    // 딜레이를 줘서 도시 클릭이 먼저 처리되도록
    setTimeout(() => {
      setIsSearchFocused(false);
    }, 200);
  }, []);

  return (
    <TooltipProvider>
      <motion.header
        className={cn(
          'fixed top-0 left-0 right-0 z-50',
          'glass-panel rounded-none border-x-0 border-t-0',
          className
        )}
        variants={fadeInDown}
        initial="hidden"
        animate="visible"
      >
        <div className="flex items-center justify-between h-16 px-4 md:px-6">
          {/* 왼쪽: 메뉴 버튼 + 로고 */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="text-starlight hover:bg-white/10"
              aria-label={isSidebarOpen ? '사이드바 닫기' : '사이드바 열기'}
            >
              {isSidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>

            <h1 className="font-display text-xl md:text-2xl text-gradient-gold font-semibold">
              Celestial Weather
            </h1>
          </div>

          {/* 중앙: 검색 */}
          <div className="relative flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="도시 검색..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={handleSearchBlur}
                className="pl-10 bg-white/5 border-white/10 focus:border-brass/50 placeholder:text-muted-foreground"
              />
            </div>

            {/* 검색 결과 드롭다운 */}
            <AnimatePresence>
              {isSearchFocused && searchResults.length > 0 && (
                <motion.div
                  className="absolute top-full left-0 right-0 mt-2 glass-card overflow-hidden"
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <ul className="py-2">
                    {searchResults.map((city) => (
                      <li key={city.id}>
                        <button
                          type="button"
                          onClick={() => handleCityClick(city)}
                          className="w-full px-4 py-3 text-left hover:bg-white/5 transition-colors flex items-center gap-3"
                        >
                          <MapPin className="w-4 h-4 text-brass" />
                          <div>
                            <p className="text-starlight font-medium">
                              {city.nameKo}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {city.name}, {city.countryKo}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 오른쪽: 컨트롤 버튼들 */}
          <div className="flex items-center gap-2">
            {/* 현재 위치 표시 */}
            {userLocation && (
              <motion.div
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 text-sm"
                variants={fadeIn}
                initial="hidden"
                animate="visible"
              >
                <MapPin className="w-3.5 h-3.5 text-brass" />
                <span className="text-starlight/80">
                  {userLocation.lat.toFixed(2)}, {userLocation.lon.toFixed(2)}
                </span>
              </motion.div>
            )}

            {/* 온도 단위 토글 */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTemperatureUnit}
                  className="text-starlight hover:bg-white/10"
                >
                  <Thermometer className="w-5 h-5" />
                  <span className="sr-only">온도 단위 변경</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {temperatureUnit === 'C' ? '화씨(°F)로 변경' : '섭씨(°C)로 변경'}
                </p>
              </TooltipContent>
            </Tooltip>

            {/* 모바일 검색 버튼 */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-starlight hover:bg-white/10"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </Button>

            {/* 설정 */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-starlight hover:bg-white/10"
                >
                  <Settings className="w-5 h-5" />
                  <span className="sr-only">설정</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>설정</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </motion.header>
    </TooltipProvider>
  );
}

export default Header;
