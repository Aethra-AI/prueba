import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useResponsive } from '@/hooks/useResponsive';
import { cn } from '@/lib/utils';

interface PageContainerProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
  showAnimations?: boolean;
}

export function PageContainer({ 
  children, 
  title, 
  description, 
  className,
  showAnimations = true 
}: PageContainerProps) {
  const { isMobile, isTablet } = useResponsive();

  const containerVariants = showAnimations ? {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, duration: 0.3 }
    }
  } : {};

  const itemVariants = showAnimations ? {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  } : {};

  const MotionDiv = showAnimations ? motion.div : 'div';

  return (
    <MotionDiv
      variants={containerVariants}
      initial={showAnimations ? "hidden" : undefined}
      animate={showAnimations ? "visible" : undefined}
      className={cn(
        "space-y-6",
        // Responsive padding
        isMobile ? "p-4" : isTablet ? "p-6" : "p-8",
        className
      )}
    >
      {/* Header opcional */}
      {(title || description) && (
        <MotionDiv variants={itemVariants} className="space-y-2">
          {title && (
            <h1 className={cn(
              "font-bold text-foreground",
              isMobile ? "text-2xl" : "text-3xl"
            )}>
              {title}
            </h1>
          )}
          {description && (
            <p className="text-muted-foreground text-sm sm:text-base">
              {description}
            </p>
          )}
        </MotionDiv>
      )}

      {/* Contenido */}
      <MotionDiv variants={itemVariants}>
        {children}
      </MotionDiv>
    </MotionDiv>
  );
}
