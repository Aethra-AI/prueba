import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FloatingAction {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
}

interface FloatingActionsProps {
  actions: FloatingAction[];
  className?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  expanded?: boolean;
  onToggle?: () => void;
}

export function FloatingActions({
  actions,
  className,
  position = 'bottom-right',
  expanded = false,
  onToggle
}: FloatingActionsProps) {
  const getPositionClasses = () => {
    switch (position) {
      case 'bottom-right':
        return 'bottom-6 right-6';
      case 'bottom-left':
        return 'bottom-6 left-6';
      case 'top-right':
        return 'top-6 right-6';
      case 'top-left':
        return 'top-6 left-6';
      default:
        return 'bottom-6 right-6';
    }
  };

  return (
    <div className={cn(
      "fixed z-30 flex flex-col-reverse items-end gap-2",
      getPositionClasses(),
      className
    )}>
      {/* Action Buttons */}
      <motion.div
        initial={false}
        animate={{
          opacity: expanded ? 1 : 0,
          scale: expanded ? 1 : 0.8,
          y: expanded ? 0 : 20
        }}
        transition={{ duration: 0.2 }}
        className={cn(
          "flex flex-col-reverse gap-2",
          !expanded && "pointer-events-none"
        )}
      >
        {actions.map((action, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{
              opacity: expanded ? 1 : 0,
              y: expanded ? 0 : 20,
              scale: expanded ? 1 : 0.8
            }}
            transition={{ 
              duration: 0.2,
              delay: index * 0.05
            }}
          >
            <Button
              variant={action.variant || 'default'}
              size="sm"
              onClick={action.onClick}
              className="shadow-lg"
              title={action.label}
            >
              {action.icon}
            </Button>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Toggle Button */}
      <Button
        size="lg"
        onClick={onToggle}
        className="shadow-lg rounded-full w-14 h-14 p-0"
      >
        <motion.div
          animate={{ rotate: expanded ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <Plus className="w-6 h-6" />
        </motion.div>
      </Button>
    </div>
  );
}
