import { useState, useEffect } from 'react';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface ResponsiveState {
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLargeDesktop: boolean;
  width: number;
  height: number;
}

const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

function getBreakpoint(width: number): Breakpoint {
  if (width >= breakpoints['2xl']) return '2xl';
  if (width >= breakpoints.xl) return 'xl';
  if (width >= breakpoints.lg) return 'lg';
  if (width >= breakpoints.md) return 'md';
  if (width >= breakpoints.sm) return 'sm';
  return 'xs';
}

export function useResponsive() {
  const [responsiveState, setResponsiveState] = useState<ResponsiveState>(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const height = typeof window !== 'undefined' ? window.innerHeight : 768;
    const breakpoint = getBreakpoint(width);
    
    return {
      breakpoint,
      isMobile: width < breakpoints.md,
      isTablet: width >= breakpoints.md && width < breakpoints.lg,
      isDesktop: width >= breakpoints.lg,
      isLargeDesktop: width >= breakpoints.xl,
      width,
      height,
    };
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const breakpoint = getBreakpoint(width);
      
      setResponsiveState({
        breakpoint,
        isMobile: width < breakpoints.md,
        isTablet: width >= breakpoints.md && width < breakpoints.lg,
        isDesktop: width >= breakpoints.lg,
        isLargeDesktop: width >= breakpoints.xl,
        width,
        height,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return responsiveState;
}

// Hook específico para obtener clases de Tailwind responsivas
export function useResponsiveClasses() {
  const { isMobile, isTablet, isDesktop } = useResponsive();
  
  return {
    // Grid columns
    gridCols: {
      mobile: 'grid-cols-1',
      tablet: 'grid-cols-1 sm:grid-cols-2',
      desktop: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },
    
    // Spacing
    spacing: {
      mobile: 'p-4 space-y-4',
      tablet: 'p-4 sm:p-6 space-y-4 sm:space-y-6',
      desktop: 'p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8',
    },
    
    // Text sizes
    textSize: {
      mobile: 'text-sm',
      tablet: 'text-sm sm:text-base',
      desktop: 'text-sm sm:text-base lg:text-lg',
    },
    
    // Flex direction
    flexDirection: {
      mobile: 'flex-col',
      tablet: 'flex-col sm:flex-row',
      desktop: 'flex-col sm:flex-row lg:flex-row',
    },
  };
}
