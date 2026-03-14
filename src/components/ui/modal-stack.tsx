import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useResponsive } from '@/hooks/useResponsive';

interface ModalStackItem {
  id: string;
  component: ReactNode;
  zIndex: number;
}

interface ModalStackContextType {
  pushModal: (id: string, component: ReactNode) => void;
  popModal: () => void;
  clearStack: () => void;
  stack: ModalStackItem[];
}

const ModalStackContext = createContext<ModalStackContextType | undefined>(undefined);

export function useModalStack() {
  const context = useContext(ModalStackContext);
  if (!context) {
    throw new Error('useModalStack must be used within a ModalStackProvider');
  }
  return context;
}

interface ModalStackProviderProps {
  children: ReactNode;
}

export function ModalStackProvider({ children }: ModalStackProviderProps) {
  const { isMobile } = useResponsive();
  const [stack, setStack] = useState<ModalStackItem[]>([]);

  const pushModal = (id: string, component: ReactNode) => {
    if (!isMobile) {
      // En desktop, simplemente mostrar el modal
      return;
    }

    setStack(prev => {
      const existingIndex = prev.findIndex(item => item.id === id);
      if (existingIndex !== -1) {
        // Si ya existe, actualizar
        return prev.map((item, index) => 
          index === existingIndex 
            ? { ...item, component, zIndex: 50 + prev.length }
            : item
        );
      } else {
        // Agregar nuevo modal al stack
        return [...prev, { id, component, zIndex: 50 + prev.length }];
      }
    });
  };

  const popModal = () => {
    if (!isMobile) return;
    
    setStack(prev => prev.slice(0, -1));
  };

  const clearStack = () => {
    setStack([]);
  };

  return (
    <ModalStackContext.Provider value={{ pushModal, popModal, clearStack, stack }}>
      {children}
      {/* Renderizar modales apilados en móvil */}
      {isMobile && stack.map((item) => (
        <div
          key={item.id}
          style={{ zIndex: item.zIndex }}
          className="fixed inset-0"
        >
          {item.component}
        </div>
      ))}
    </ModalStackContext.Provider>
  );
}

// Hook para usar modales responsivos con stack
export function useResponsiveModalStack() {
  const { isMobile } = useResponsive();
  const { pushModal, popModal, clearStack, stack } = useModalStack();

  const showModal = (id: string, component: ReactNode) => {
    if (isMobile) {
      pushModal(id, component);
    } else {
      // En desktop, manejar normalmente
      return component;
    }
  };

  const hideModal = () => {
    if (isMobile) {
      popModal();
    }
  };

  return {
    showModal,
    hideModal,
    clearStack,
    stack,
    isStacked: isMobile && stack.length > 0
  };
}
