import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2, 
  Minimize2,
  Grid,
  Map,
  Settings,
  Save,
  Play,
  Square
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlowControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleFullscreen: () => void;
  onToggleGrid: () => void;
  onToggleMiniMap: () => void;
  onSave: () => void;
  onPlay: () => void;
  onStop: () => void;
  isFullscreen: boolean;
  showGrid: boolean;
  showMiniMap: boolean;
  isPlaying: boolean;
  className?: string;
}

export function FlowControls({
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleFullscreen,
  onToggleGrid,
  onToggleMiniMap,
  onSave,
  onPlay,
  onStop,
  isFullscreen,
  showGrid,
  showMiniMap,
  isPlaying,
  className
}: FlowControlsProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Controles principales */}
      <div className="flex items-center gap-1 bg-background/95 backdrop-blur border border-border rounded-lg p-1 shadow-lg">
        {/* Zoom */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomOut}
          className="p-2"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onZoomIn}
          className="p-2"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Reset */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onResetView}
          className="p-2"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Grid */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleGrid}
          className={cn(
            "p-2",
            showGrid && "bg-primary/10 text-primary"
          )}
          title="Toggle Grid"
        >
          <Grid className="w-4 h-4" />
        </Button>

        {/* Mini Map */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleMiniMap}
          className={cn(
            "p-2",
            showMiniMap && "bg-primary/10 text-primary"
          )}
          title="Toggle Mini Map"
        >
          <Map className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Fullscreen */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleFullscreen}
          className="p-2"
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Controles de reproducción */}
      <div className="flex items-center gap-1 bg-background/95 backdrop-blur border border-border rounded-lg p-1 shadow-lg">
        {isPlaying ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onStop}
            className="p-2 text-destructive hover:text-destructive"
            title="Stop"
          >
            <Square className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={onPlay}
            className="p-2 text-success hover:text-success"
            title="Play"
          >
            <Play className="w-4 h-4" />
          </Button>
        )}

        <div className="w-px h-6 bg-border mx-1" />

        <Button
          variant="ghost"
          size="sm"
          onClick={onSave}
          className="p-2"
          title="Save Flow"
        >
          <Save className="w-4 h-4" />
        </Button>
      </div>

      {/* Controles avanzados */}
      <div className="flex items-center gap-1 bg-background/95 backdrop-blur border border-border rounded-lg p-1 shadow-lg">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            "p-2",
            showAdvanced && "bg-primary/10 text-primary"
          )}
          title="Advanced Controls"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Panel de controles avanzados */}
      {showAdvanced && (
        <div className="absolute top-full right-0 mt-2 bg-background/95 backdrop-blur border border-border rounded-lg p-3 shadow-lg z-10 min-w-48">
          <div className="space-y-3">
            <div className="text-sm font-medium text-foreground">Controles Avanzados</div>
            
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">Atajos de Teclado:</div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Zoom In:</span>
                  <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Ctrl +</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Zoom Out:</span>
                  <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Ctrl -</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Reset View:</span>
                  <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Ctrl 0</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Fullscreen:</span>
                  <kbd className="px-1 py-0.5 bg-muted rounded text-xs">F11</kbd>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">Gestos:</div>
              <div className="text-xs space-y-1">
                <div>• Arrastra para navegar</div>
                <div>• Scroll para zoom</div>
                <div>• Pinch para zoom táctil</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
