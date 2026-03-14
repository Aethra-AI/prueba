import { Button } from '@/components/ui/button';
import { 
  PanelLeftClose, 
  PanelLeftOpen, 
  PanelRightClose, 
  PanelRightOpen,
  Maximize2,
  Minimize2,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react';
import { useLayoutState } from '@/hooks/useLayoutState';
import { useResponsive } from '@/hooks/useResponsive';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function LayoutControls() {
  const { 
    layoutState, 
    toggleSidebar, 
    toggleSidebarVisibility,
    toggleToolbarVisibility,
    toggleFullscreen,
    resetLayout 
  } = useLayoutState();
  
  const { isMobile } = useResponsive();

  // En móvil, solo mostrar controles esenciales
  if (isMobile) {
    return (
      <TooltipProvider>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSidebar}
                className="p-2"
              >
                {layoutState.sidebarHidden ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle Sidebar</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    );
  }

  // En desktop, mostrar todos los controles
  return (
    <TooltipProvider>
      <div className="flex items-center gap-1">
        {/* Toggle Sidebar Collapse */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="p-2"
            >
              {layoutState.sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Toggle Sidebar (Ctrl+B)</p>
          </TooltipContent>
        </Tooltip>

        {/* Toggle Sidebar Visibility */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebarVisibility}
              className="p-2"
            >
              {layoutState.sidebarHidden ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Hide/Show Sidebar (Ctrl+Shift+B)</p>
          </TooltipContent>
        </Tooltip>

        {/* Toggle Toolbar Visibility */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleToolbarVisibility}
              className="p-2"
            >
              {layoutState.toolbarHidden ? (
                <PanelRightOpen className="w-4 h-4" />
              ) : (
                <PanelRightClose className="w-4 h-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Hide/Show Toolbar (Ctrl+T)</p>
          </TooltipContent>
        </Tooltip>

        {/* Toggle Fullscreen */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFullscreen}
              className="p-2"
            >
              {layoutState.fullscreenMode ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Fullscreen Mode (F11)</p>
          </TooltipContent>
        </Tooltip>

        {/* Reset Layout */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetLayout}
              className="p-2"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Reset Layout (Ctrl+Shift+R)</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
