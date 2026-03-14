import { useState, useRef, useCallback, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Button } from '@/components/ui/button';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2, 
  Minimize2,
  Grid,
  MousePointer2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlowCanvasProps {
  children: ReactNode;
  onZoom?: (scale: number) => void;
  onPan?: (position: { x: number; y: number }) => void;
  transformRef?: React.RefObject<any>;
  isDraggingNode?: boolean;
  className?: string;
  showGrid?: boolean;
  showControls?: boolean;
}

export function FlowCanvas({ 
  children, 
  onZoom, 
  onPan, 
  transformRef,
  isDraggingNode = false,
  className,
  showGrid = true,
  showControls = true
}: FlowCanvasProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGridLines, setShowGridLines] = useState(showGrid);
  const localTransformRef = useRef<any>(null);
  const actualTransformRef = transformRef || localTransformRef;

  const handleZoom = useCallback((scale: number) => {
    onZoom?.(scale);
  }, [onZoom]);

  const handlePan = useCallback((position: { x: number; y: number }) => {
    onPan?.(position);
  }, [onPan]);

  const resetView = () => {
    if (actualTransformRef.current) {
      actualTransformRef.current.resetTransform();
    }
  };

  const zoomIn = () => {
    if (actualTransformRef.current) {
      actualTransformRef.current.zoomIn();
    }
  };

  const zoomOut = () => {
    if (transformRef.current) {
      transformRef.current.zoomOut();
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleGrid = () => {
    setShowGridLines(!showGridLines);
  };

  return (
    <div className={cn(
      "relative w-full h-full bg-background",
      isFullscreen && "fixed inset-0 z-50",
      className
    )}>
      <TransformWrapper
        ref={actualTransformRef}
        initialScale={1}
        minScale={0.1}
        maxScale={3}
        centerOnInit={false}
        wheel={{ step: 0.1 }}
        pinch={{ step: 5 }}
        doubleClick={{ disabled: true }}
        onZoom={handleZoom}
        onPanning={handlePan}
        limitToBounds={false}
        centerZoomedOut={false}
        panning={{ 
          disabled: isDraggingNode,
          velocityDisabled: true,
          velocityEqualToMove: true,
          lockAxisX: false,
          lockAxisY: false
        }}
        className="w-full h-full"
      >
        <TransformComponent
          wrapperClass="w-full h-full"
          contentClass="w-full h-full"
        >
          <div className={cn(
            "relative",
            showGridLines && "bg-grid-pattern"
          )}
          style={{
            minWidth: '2000px',
            minHeight: '2000px',
            width: '2000px',
            height: '2000px'
          }}>
            {/* Área de panning del canvas - solo responde a clicks en áreas vacías */}
            <div 
              className="absolute inset-0 pointer-events-auto"
              style={{
                zIndex: 0
              }}
            />
            
            {/* Contenido (nodos) con z-index mayor */}
            <div 
              className="relative"
              style={{
                zIndex: 10,
                pointerEvents: 'auto'
              }}
            >
              {children}
            </div>
          </div>
        </TransformComponent>

        {/* Controles de navegación */}
        {showControls && (
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
            {/* Controles de zoom */}
            <div className="flex flex-col gap-1 bg-background/95 backdrop-blur border border-border rounded-lg p-1 shadow-lg">
              <Button
                variant="ghost"
                size="sm"
                onClick={zoomIn}
                className="p-2"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={zoomOut}
                className="p-2"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={resetView}
                className="p-2"
                title="Reset View"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            {/* Controles adicionales */}
            <div className="flex flex-col gap-1 bg-background/95 backdrop-blur border border-border rounded-lg p-1 shadow-lg">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleGrid}
                className={cn(
                  "p-2",
                  showGridLines && "bg-primary/10 text-primary"
                )}
                title="Toggle Grid"
              >
                <Grid className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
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
          </div>
        )}

        {/* Indicador de cursor */}
        <div className="absolute bottom-4 left-4 bg-background/95 backdrop-blur border border-border rounded-lg p-2 shadow-lg">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MousePointer2 className="w-4 h-4" />
            <span>Drag to pan • Scroll to zoom</span>
          </div>
        </div>
      </TransformWrapper>

      {/* Estilos para el grid */}
      <style>{`
        .bg-grid-pattern {
          background-image: 
            linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </div>
  );
}
