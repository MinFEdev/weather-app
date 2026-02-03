import type { Variants, Transition } from "motion/react";

// ========================================
// 트랜지션 프리셋
// ========================================

export const transitions = {
  // 기본 스프링 애니메이션
  spring: {
    type: "spring",
    stiffness: 300,
    damping: 30,
  } satisfies Transition,

  // 부드러운 스프링
  springSmooth: {
    type: "spring",
    stiffness: 200,
    damping: 25,
  } satisfies Transition,

  // 탄력 있는 스프링
  springBouncy: {
    type: "spring",
    stiffness: 400,
    damping: 20,
  } satisfies Transition,

  // 빠른 이징
  fast: {
    duration: 0.2,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies Transition,

  // 기본 이징
  default: {
    duration: 0.3,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies Transition,

  // 느린 이징
  slow: {
    duration: 0.5,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies Transition,

  // 우주적 느낌의 느린 애니메이션
  celestial: {
    duration: 0.8,
    ease: [0.16, 1, 0.3, 1],
  } satisfies Transition,
} as const;

// ========================================
// 페이드 애니메이션
// ========================================

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: transitions.default,
  },
  exit: { opacity: 0, transition: transitions.fast },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitions.spring,
  },
  exit: { opacity: 0, y: -10, transition: transitions.fast },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitions.spring,
  },
  exit: { opacity: 0, y: 10, transition: transitions.fast },
};

export const fadeInLeft: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: transitions.spring,
  },
  exit: { opacity: 0, x: 20, transition: transitions.fast },
};

export const fadeInRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: transitions.spring,
  },
  exit: { opacity: 0, x: -20, transition: transitions.fast },
};

// ========================================
// 스케일 애니메이션
// ========================================

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitions.springSmooth,
  },
  exit: { opacity: 0, scale: 0.95, transition: transitions.fast },
};

export const scaleInBounce: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitions.springBouncy,
  },
  exit: { opacity: 0, scale: 0.9, transition: transitions.fast },
};

// 마커/포인트용 펄스 효과
export const pulse: Variants = {
  hidden: { opacity: 0, scale: 0 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitions.springBouncy,
  },
  pulse: {
    scale: [1, 1.2, 1],
    opacity: [1, 0.8, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// ========================================
// 슬라이드 애니메이션
// ========================================

export const slideInFromLeft: Variants = {
  hidden: { x: "-100%" },
  visible: {
    x: 0,
    transition: transitions.spring,
  },
  exit: { x: "-100%", transition: transitions.default },
};

export const slideInFromRight: Variants = {
  hidden: { x: "100%" },
  visible: {
    x: 0,
    transition: transitions.spring,
  },
  exit: { x: "100%", transition: transitions.default },
};

export const slideInFromBottom: Variants = {
  hidden: { y: "100%" },
  visible: {
    y: 0,
    transition: transitions.spring,
  },
  exit: { y: "100%", transition: transitions.default },
};

// ========================================
// 글래스 카드 애니메이션
// ========================================

export const glassCard: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.95,
    filter: "blur(10px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: transitions.celestial,
  },
  exit: {
    opacity: 0,
    y: -20,
    scale: 0.98,
    filter: "blur(5px)",
    transition: transitions.default,
  },
  hover: {
    y: -5,
    transition: transitions.fast,
  },
};

// ========================================
// 컨테이너 & 스태거 애니메이션
// ========================================

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

export const staggerContainerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitions.spring,
  },
};

// ========================================
// 날씨 관련 애니메이션
// ========================================

// 온도 표시용 카운트업 효과
export const temperatureReveal: Variants = {
  hidden: { opacity: 0, scale: 0.5, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

// 날씨 아이콘 등장
export const weatherIconIn: Variants = {
  hidden: { opacity: 0, scale: 0, rotate: -180 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 15,
    },
  },
};

// 구름 떠다니는 효과
export const floatingCloud: Variants = {
  animate: {
    y: [0, -10, 0],
    x: [0, 5, 0],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

// ========================================
// 3D 마커 관련 애니메이션
// ========================================

export const markerPop: Variants = {
  hidden: { opacity: 0, scale: 0 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 500,
      damping: 25,
    },
  },
  hover: {
    scale: 1.2,
    transition: transitions.fast,
  },
  tap: {
    scale: 0.9,
  },
};

export const markerLabel: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.8 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: transitions.spring,
  },
  exit: {
    opacity: 0,
    y: -5,
    scale: 0.9,
    transition: transitions.fast,
  },
};

// ========================================
// 유틸리티 함수
// ========================================

// 딜레이가 적용된 variants 생성
export function withDelay<T extends Variants>(variants: T, delay: number): T {
  return Object.fromEntries(
    Object.entries(variants).map(([key, value]) => {
      if (typeof value === "object" && value !== null && "transition" in value) {
        return [
          key,
          {
            ...value,
            transition: {
              ...(value.transition as Transition),
              delay,
            },
          },
        ];
      }
      return [key, value];
    })
  ) as T;
}

// 커스텀 스태거 컨테이너 생성
export function createStaggerContainer(
  staggerChildren: number = 0.1,
  delayChildren: number = 0
): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}
