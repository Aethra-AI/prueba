import { useEffect } from 'react';
import { useLayoutState } from './useLayoutState';

export function useKeyboardShortcuts() {
  const {
    toggleSidebar,
    toggleSidebarVisibility,
    toggleToolbarVisibility,
    toggleFullscreen,
    resetLayout,
  } = useLayoutState();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Solo activar atajos si no estamos en un input o textarea
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      // Ctrl/Cmd + B: Toggle sidebar
      if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        event.preventDefault();
        toggleSidebar();
      }

      // Ctrl/Cmd + Shift + B: Toggle sidebar visibility
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'B') {
        event.preventDefault();
        toggleSidebarVisibility();
      }

      // Ctrl/Cmd + T: Toggle toolbar
      if ((event.ctrlKey || event.metaKey) && event.key === 't') {
        event.preventDefault();
        toggleToolbarVisibility();
      }

      // F11: Toggle fullscreen mode
      if (event.key === 'F11') {
        event.preventDefault();
        toggleFullscreen();
      }

      // Ctrl/Cmd + Shift + R: Reset layout
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'R') {
        event.preventDefault();
        resetLayout();
      }

      // Escape: Exit fullscreen mode
      if (event.key === 'Escape') {
        // Solo si estamos en modo fullscreen, salir
        const currentState = localStorage.getItem('layout-state');
        if (currentState) {
          try {
            const parsed = JSON.parse(currentState);
            if (parsed.fullscreenMode) {
              toggleFullscreen();
            }
          } catch (error) {
            // Ignorar errores de parsing
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    toggleSidebar,
    toggleSidebarVisibility,
    toggleToolbarVisibility,
    toggleFullscreen,
    resetLayout,
  ]);
}
