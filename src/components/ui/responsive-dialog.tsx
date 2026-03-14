import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogContentProps,
} from './dialog';
import { useResponsive } from '@/hooks/useResponsive';
import { cn } from '@/lib/utils';

interface ResponsiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  fullscreen?: boolean;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
}

export function ResponsiveDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  size = 'lg',
  fullscreen = false,
  className,
  headerClassName,
  contentClassName,
}: ResponsiveDialogProps) {
  const { isMobile, isTablet } = useResponsive();

  // Determinar el tamaño efectivo
  const getEffectiveSize = (): DialogContentProps['size'] => {
    if (fullscreen || isMobile) return 'full';
    if (isTablet) {
      switch (size) {
        case 'sm':
        case 'md':
          return 'lg';
        case 'lg':
        case 'xl':
          return 'xl';
        case '2xl':
        case 'full':
          return '2xl';
        default:
          return 'xl';
      }
    }
    return size;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size={getEffectiveSize()}
        fullscreen={fullscreen || isMobile}
        className={cn(
          // Clases base responsivas
          isMobile && 'p-0',
          isTablet && 'p-4',
          className
        )}
      >
        {/* Header responsivo */}
        {(title || description) && (
          <DialogHeader className={cn(
            isMobile ? 'p-4 pb-2' : 'pb-4',
            headerClassName
          )}>
            {title && (
              <DialogTitle className={cn(
                isMobile ? 'text-lg' : 'text-xl',
                'font-semibold'
              )}>
                {title}
              </DialogTitle>
            )}
            {description && (
              <DialogDescription className={cn(
                isMobile ? 'text-sm' : 'text-base',
                'text-muted-foreground'
              )}>
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
        )}

        {/* Contenido responsivo */}
        <div className={cn(
          'flex-1',
          isMobile ? 'p-4 pt-0' : 'pt-0',
          contentClassName
        )}>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Componente especializado para modales de perfiles
export function ProfileModal({
  open,
  onOpenChange,
  title,
  children,
  avatar,
  status,
  className,
}: ResponsiveDialogProps & {
  avatar?: React.ReactNode;
  status?: React.ReactNode;
}) {
  const { isMobile } = useResponsive();

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="xl"
      className={className}
    >
      {/* Header con avatar y status */}
      <div className={cn(
        'flex items-start gap-4',
        isMobile ? 'flex-col' : 'items-center'
      )}>
        {avatar && (
          <div className="flex-shrink-0">
            {avatar}
          </div>
        )}
        
        <div className={cn(
          'flex-1',
          isMobile ? 'w-full' : ''
        )}>
          {status && (
            <div className={cn(
              'mb-2',
              isMobile ? 'flex justify-center' : ''
            )}>
              {status}
            </div>
          )}
        </div>
      </div>

      {children}
    </ResponsiveDialog>
  );
}

// Componente especializado para modales de datos/tablas
export function DataModal({
  open,
  onOpenChange,
  title,
  children,
  className,
}: ResponsiveDialogProps) {
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="2xl"
      className={className}
    >
      {children}
    </ResponsiveDialog>
  );
}
