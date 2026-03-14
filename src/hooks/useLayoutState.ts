import { useState, useEffect } from 'react';

export interface LayoutState {
  sidebarCollapsed: boolean;
  sidebarHidden: boolean;
  toolbarHidden: boolean;
  fullscreenMode: boolean;
}

const defaultLayoutState: LayoutState = {
  sidebarCollapsed: false,
  sidebarHidden: false,
  toolbarHidden: false,
  fullscreenMode: false,
};

export function useLayoutState() {
  const [layoutState, setLayoutState] = useState<LayoutState>(defaultLayoutState);

  // Cargar estado desde localStorage al inicializar
  useEffect(() => {
    const savedState = localStorage.getItem('layout-state');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setLayoutState({ ...defaultLayoutState, ...parsed });
      } catch (error) {
        console.warn('Error parsing saved layout state:', error);
      }
    }
  }, []);

  // Guardar estado en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('layout-state', JSON.stringify(layoutState));
  }, [layoutState]);

  const updateLayoutState = (updates: Partial<LayoutState>) => {
    setLayoutState(prev => ({ ...prev, ...updates }));
  };

  const toggleSidebar = () => {
    setLayoutState(prev => ({ 
      ...prev, 
      sidebarCollapsed: !prev.sidebarCollapsed 
    }));
  };

  const toggleSidebarVisibility = () => {
    setLayoutState(prev => ({ 
      ...prev, 
      sidebarHidden: !prev.sidebarHidden 
    }));
  };

  const toggleToolbarVisibility = () => {
    setLayoutState(prev => ({ 
      ...prev, 
      toolbarHidden: !prev.toolbarHidden 
    }));
  };

  const toggleFullscreen = () => {
    setLayoutState(prev => ({ 
      ...prev, 
      fullscreenMode: !prev.fullscreenMode 
    }));
  };

  const resetLayout = () => {
    setLayoutState(defaultLayoutState);
  };

  return {
    layoutState,
    updateLayoutState,
    toggleSidebar,
    toggleSidebarVisibility,
    toggleToolbarVisibility,
    toggleFullscreen,
    resetLayout,
  };
}
