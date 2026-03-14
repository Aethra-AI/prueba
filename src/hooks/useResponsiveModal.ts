import { useState, useEffect } from 'react';
import { useResponsive } from './useResponsive';

export interface ResponsiveModalConfig {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  fullscreen?: boolean;
  autoFullscreen?: boolean; // Auto fullscreen en móvil
  stackable?: boolean; // Permitir apilamiento en móvil
}

export function useResponsiveModal(config: ResponsiveModalConfig = {}) {
  const { isMobile, isTablet } = useResponsive();
  const [isOpen, setIsOpen] = useState(false);
  const [modalStack, setModalStack] = useState<number[]>([]);
  const [currentZIndex, setCurrentZIndex] = useState(50);

  const {
    size = 'lg',
    fullscreen = false,
    autoFullscreen = true,
    stackable = true
  } = config;

  // Determinar si debe ser fullscreen
  const shouldBeFullscreen = fullscreen || (autoFullscreen && isMobile);

  // Determinar el tamaño efectivo
  const getEffectiveSize = () => {
    if (shouldBeFullscreen) return 'full';
    if (isMobile) return 'full';
    if (isTablet) return 'xl';
    return size;
  };

  // Manejar apertura de modal
  const openModal = () => {
    if (stackable && isMobile && isOpen) {
      // En móvil, apilar modales
      setModalStack(prev => [...prev, currentZIndex]);
      setCurrentZIndex(prev => prev + 10);
    }
    setIsOpen(true);
  };

  // Manejar cierre de modal
  const closeModal = () => {
    if (stackable && isMobile && modalStack.length > 0) {
      // Restaurar modal anterior
      setModalStack(prev => prev.slice(0, -1));
      setCurrentZIndex(prev => prev - 10);
    } else {
      setIsOpen(false);
      setModalStack([]);
      setCurrentZIndex(50);
    }
  };

  // Limpiar stack al cerrar completamente
  useEffect(() => {
    if (!isOpen) {
      setModalStack([]);
      setCurrentZIndex(50);
    }
  }, [isOpen]);

  return {
    isOpen,
    openModal,
    closeModal,
    effectiveSize: getEffectiveSize(),
    shouldBeFullscreen,
    isMobile,
    isTablet,
    modalStack,
    currentZIndex,
    // Props para pasar al modal
    modalProps: {
      size: getEffectiveSize(),
      fullscreen: shouldBeFullscreen,
      style: {
        zIndex: currentZIndex
      }
    }
  };
}
