import { ReactNode, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { LayoutControls } from './LayoutControls';
import { MobileSidebar } from './MobileSidebar';
import { useLayoutState } from '@/hooks/useLayoutState';
import { useResponsive } from '@/hooks/useResponsive';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useSwipeGestures } from '@/hooks/useSwipeGestures';
import { cn } from '@/lib/utils';

interface ResponsiveLayoutProps {
  children: ReactNode;
  showToolbar?: boolean;
  toolbarContent?: ReactNode;
}

export function ResponsiveLayout({ 
  children, 
  showToolbar = false, 
  toolbarContent 
}: ResponsiveLayoutProps) {
  const { layoutState } = useLayoutState();
  const { isMobile } = useResponsive();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Activar atajos de teclado
  useKeyboardShortcuts();

  // Gestos táctiles para abrir/cerrar sidebar móvil
  useSwipeGestures({
    onSwipeRight: () => {
      if (isMobile && !isMobileMenuOpen) {
        console.log('Swipe right detected - opening menu');
        setIsMobileMenuOpen(true);
      }
    },
    onSwipeLeft: () => {
      if (isMobile && isMobileMenuOpen) {
        console.log('Swipe left detected - closing menu');
        setIsMobileMenuOpen(false);
      }
    },
    threshold: 50, // Reducir threshold para mayor sensibilidad
  });

  const toggleMobileMenu = () => {
    console.log('Toggle mobile menu clicked, current state:', isMobileMenuOpen);
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // En modo fullscreen, solo mostrar el contenido
  if (layoutState.fullscreenMode) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        {children}
      </div>
    );
  }

  // En móvil, usar layout vertical con sidebar móvil
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header siempre visible en móvil */}
        <div className="flex-shrink-0">
          <Header 
            onMobileMenuToggle={toggleMobileMenu}
            isMobileMenuOpen={isMobileMenuOpen}
          />
        </div>

        {/* Toolbar (solo si está habilitado y no está oculto) */}
        {showToolbar && !layoutState.toolbarHidden && (
          <div className="flex-shrink-0 border-b border-border bg-background">
            <div className="flex items-center justify-between px-4 py-2">
              {toolbarContent}
              <LayoutControls />
            </div>
          </div>
        )}

        {/* Contenido */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>

        {/* Sidebar móvil */}
        <MobileSidebar 
          isOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
        />
      </div>
    );
  }

  // Layout desktop (mantiene el diseño actual)
  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      {!layoutState.sidebarHidden && (
        <div className="flex-shrink-0 transition-all duration-300 ease-in-out">
          <Sidebar />
        </div>
      )}

      {/* Área principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0">
          <Header />
        </div>

        {/* Toolbar (solo si está habilitado y no está oculto) */}
        {showToolbar && !layoutState.toolbarHidden && (
          <div className="flex-shrink-0 border-b border-border bg-background">
            <div className="flex items-center justify-between px-4 py-2">
              {toolbarContent}
              <LayoutControls />
            </div>
          </div>
        )}

        {/* Contenido */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
