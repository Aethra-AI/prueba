import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  side?: 'left' | 'right' | 'bottom';
}

export function MobileDrawer({
  isOpen,
  onClose,
  title,
  children,
  className,
  side = 'right'
}: MobileDrawerProps) {
  const getDrawerClasses = () => {
    const baseClasses = "fixed z-50 bg-background border-border shadow-lg";
    
    switch (side) {
      case 'left':
        return cn(baseClasses, "top-0 left-0 h-full w-80 max-w-[90vw]");
      case 'right':
        return cn(baseClasses, "top-0 right-0 h-full w-80 max-w-[90vw]");
      case 'bottom':
        return cn(baseClasses, "bottom-0 left-0 right-0 h-[60vh] max-h-[80vh]");
      default:
        return cn(baseClasses, "top-0 right-0 h-full w-80 max-w-[90vw]");
    }
  };

  const getAnimationProps = () => {
    switch (side) {
      case 'left':
        return {
          initial: { x: '-100%' },
          animate: { x: 0 },
          exit: { x: '-100%' }
        };
      case 'right':
        return {
          initial: { x: '100%' },
          animate: { x: 0 },
          exit: { x: '100%' }
        };
      case 'bottom':
        return {
          initial: { y: '100%' },
          animate: { y: 0 },
          exit: { y: '100%' }
        };
      default:
        return {
          initial: { x: '100%' },
          animate: { x: 0 },
          exit: { x: '100%' }
        };
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            {...getAnimationProps()}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={cn(getDrawerClasses(), className)}
          >
            {/* Header */}
            {(title || true) && (
              <div className="flex items-center justify-between p-4 border-b border-border">
                {title && (
                  <h2 className="text-lg font-semibold text-foreground">
                    {title}
                  </h2>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="p-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* Content */}
            <div className={cn(
              "flex-1 overflow-y-auto",
              side === 'bottom' ? "p-4" : "p-4"
            )}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
