import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Minimize2, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MiniMapProps {
  isVisible: boolean;
  onToggle: () => void;
  className?: string;
}

export function MiniMap({ isVisible, onToggle, className }: MiniMapProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "absolute bottom-4 right-4 z-20",
            className
          )}
        >
          <div className={cn(
            "bg-background/95 backdrop-blur border border-border rounded-lg shadow-lg overflow-hidden",
            isExpanded ? "w-64 h-48" : "w-32 h-24"
          )}>
            {/* Header */}
            <div className="flex items-center justify-between p-2 border-b border-border">
              <span className="text-xs font-medium text-foreground">
                {isExpanded ? "Mapa de Navegación" : "Mini Mapa"}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-1 h-auto"
                >
                  {isExpanded ? (
                    <Minimize2 className="w-3 h-3" />
                  ) : (
                    <Maximize2 className="w-3 h-3" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggle}
                  className="p-1 h-auto"
                >
                  ×
                </Button>
              </div>
            </div>

            {/* Mapa */}
            <div 
              ref={mapRef}
              className={cn(
                "relative bg-muted/20",
                isExpanded ? "h-40" : "h-16"
              )}
            >
              {/* Representación simplificada del canvas */}
              <div className="absolute inset-2 border border-border/50 rounded bg-background/50">
                {/* Nodos simulados */}
                <div className="absolute top-2 left-2 w-2 h-2 bg-primary rounded-full" />
                <div className="absolute top-6 left-8 w-2 h-2 bg-success rounded-full" />
                <div className="absolute top-10 left-4 w-2 h-2 bg-warning rounded-full" />
                <div className="absolute top-4 right-4 w-2 h-2 bg-accent rounded-full" />
                
                {/* Conexiones simuladas */}
                <svg className="absolute inset-0 w-full h-full">
                  <line
                    x1="8"
                    y1="8"
                    x2="32"
                    y2="24"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    strokeDasharray="2,2"
                    className="text-muted-foreground"
                  />
                  <line
                    x1="32"
                    y1="24"
                    x2="16"
                    y2="40"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    strokeDasharray="2,2"
                    className="text-muted-foreground"
                  />
                  <line
                    x1="32"
                    y1="24"
                    x2="48"
                    y2="16"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    strokeDasharray="2,2"
                    className="text-muted-foreground"
                  />
                </svg>

                {/* Viewport indicator */}
                <div className="absolute top-1 left-1 w-4 h-3 border border-primary rounded-sm bg-primary/10" />
              </div>

              {/* Información adicional cuando está expandido */}
              {isExpanded && (
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-background/80 backdrop-blur text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Nodos: 4</span>
                    <span>Zoom: 100%</span>
                  </div>
                  <div className="mt-1 text-center">
                    Haz clic para navegar
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
