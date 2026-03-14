import { ReactNode } from 'react';
import { useResponsive } from '@/hooks/useResponsive';
import { cn } from '@/lib/utils';

interface ResponsiveGridProps {
  children: ReactNode;
  cols?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ResponsiveGrid({ 
  children, 
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'md',
  className 
}: ResponsiveGridProps) {
  const { isMobile, isTablet } = useResponsive();

  const getGridCols = () => {
    if (isMobile) return `grid-cols-${cols.mobile}`;
    if (isTablet) return `sm:grid-cols-${cols.tablet}`;
    return `sm:grid-cols-${cols.tablet} lg:grid-cols-${cols.desktop}`;
  };

  const getGap = () => {
    switch (gap) {
      case 'sm': return 'gap-3';
      case 'lg': return 'gap-8';
      default: return 'gap-6';
    }
  };

  return (
    <div className={cn(
      "grid",
      getGridCols(),
      getGap(),
      className
    )}>
      {children}
    </div>
  );
}
