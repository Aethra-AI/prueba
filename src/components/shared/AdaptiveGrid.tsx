import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AdaptiveGridProps {
  children: ReactNode;
  className?: string;
  cols?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: {
    default?: string;
    sm?: string;
    md?: string;
    lg?: string;
  };
}

// Mapeo de números a clases de Tailwind para grid-cols
const gridColsMap: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

// Mapeo de números a clases de Tailwind para gap
const gapMap: Record<string, string> = {
  '1': 'gap-1',
  '2': 'gap-2',
  '3': 'gap-3',
  '4': 'gap-4',
  '5': 'gap-5',
  '6': 'gap-6',
  '8': 'gap-8',
};

export function AdaptiveGrid({ 
  children, 
  className,
  cols = {
    default: 1,
    sm: 2,
    md: 3,
    lg: 4,
    xl: 5
  },
  gap = {
    default: "4",
    sm: "4",
    md: "6",
    lg: "8"
  }
}: AdaptiveGridProps) {
  const gridCols = {
    default: gridColsMap[cols.default || 1] || 'grid-cols-1',
    sm: cols.sm ? `sm:${gridColsMap[cols.sm] || 'grid-cols-2'}` : '',
    md: cols.md ? `md:${gridColsMap[cols.md] || 'grid-cols-3'}` : '',
    lg: cols.lg ? `lg:${gridColsMap[cols.lg] || 'grid-cols-4'}` : '',
    xl: cols.xl ? `xl:${gridColsMap[cols.xl] || 'grid-cols-5'}` : '',
  };

  const gridGap = {
    default: gapMap[gap.default || "4"] || 'gap-4',
    sm: gap.sm ? `sm:${gapMap[gap.sm] || 'gap-4'}` : '',
    md: gap.md ? `md:${gapMap[gap.md] || 'gap-6'}` : '',
    lg: gap.lg ? `lg:${gapMap[gap.lg] || 'gap-8'}` : '',
  };

  return (
    <div
      className={cn(
        'grid',
        gridCols.default,
        gridCols.sm,
        gridCols.md,
        gridCols.lg,
        gridCols.xl,
        gridGap.default,
        gridGap.sm,
        gridGap.md,
        gridGap.lg,
        className
      )}
    >
      {children}
    </div>
  );
}
