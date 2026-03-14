import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Bot,
  Users,
  Phone,
  Mail,
  Calendar,
  Plus,
  Settings,
  Grid,
  Save,
  GripVertical,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FlowCanvas } from "./FlowCanvas";
import { FlowControls } from "./FlowControls";
import { MiniMap } from "./MiniMap";
import { MobileDrawer } from "@/components/shared/MobileDrawer";
import { useResponsive } from "@/hooks/useResponsive";
import { cn } from "@/lib/utils";

interface FlowNode {
  id: string;
  type: "message" | "condition" | "action" | "input" | "webhook";
  position: { x: number; y: number };
  data: {
    title: string;
    content?: string;
    conditions?: string[];
    actions?: string[];
  };
  connections: string[];
}

const nodeTypes = [
  {
    type: "message",
    icon: MessageSquare,
    title: "Mensaje",
    color: "bg-primary",
    description: "Envía un mensaje al usuario",
  },
  {
    type: "condition",
    icon: Settings,
    title: "Condición",
    color: "bg-warning",
    description: "Evalúa una condición",
  },
  {
    type: "action",
    icon: Bot,
    title: "Acción",
    color: "bg-success",
    description: "Ejecuta una acción",
  },
  {
    type: "input",
    icon: Users,
    title: "Entrada",
    color: "bg-accent",
    description: "Recibe entrada del usuario",
  },
];

export function FlowBuilderEnhanced() {
  const { isMobile } = useResponsive();
  const [nodes, setNodes] = useState<FlowNode[]>([
    {
      id: "start",
      type: "message",
      position: { x: 100, y: 100 },
      data: {
        title: "Mensaje de Bienvenida",
        content: "¡Hola! Soy el asistente virtual de Zenno CRM. ¿En qué puedo ayudarte hoy?",
      },
      connections: ["node2"],
    },
    {
      id: "node2",
      type: "condition",
      position: { x: 400, y: 200 },
      data: {
        title: "Tipo de Consulta",
        conditions: ["Vacante de trabajo", "Información general", "Soporte técnico"],
      },
      connections: ["node3", "node4"],
    },
    {
      id: "node3",
      type: "message",
      position: { x: 700, y: 150 },
      data: {
        title: "Info de Vacantes",
        content: "Te ayudo con información sobre nuestras vacantes disponibles.",
      },
      connections: [],
    },
    {
      id: "node4",
      type: "action",
      position: { x: 700, y: 350 },
      data: {
        title: "Derivar a Humano",
        actions: ["Crear ticket", "Notificar agente", "Programar llamada"],
      },
      connections: [],
    },
  ]);

  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [editingNode, setEditingNode] = useState<FlowNode | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showMobileToolbar, setShowMobileToolbar] = useState(false);
  const [isMobileToolbarExpanded, setIsMobileToolbarExpanded] = useState(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const transformRef = useRef<any>(null);

  const addNode = useCallback((type: string, position: { x: number; y: number }) => {
    const newNode: FlowNode = {
      id: `node_${Date.now()}`,
      type: type as FlowNode["type"],
      position,
      data: {
        title: `Nuevo ${type}`,
        content: "",
      },
      connections: [],
    };
    setNodes(prev => [...prev, newNode]);
  }, []);

  const handleNodeClick = (nodeId: string) => {
    setSelectedNode(nodeId);
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setEditingNode(node);
      setShowNodeEditor(true);
    }
  };

  const handleSaveNode = () => {
    if (editingNode) {
      setNodes(prev => prev.map(node => 
        node.id === editingNode.id ? editingNode : node
      ));
      setShowNodeEditor(false);
      setEditingNode(null);
    }
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes(prev => prev.filter(node => node.id !== nodeId));
    setSelectedNode(null);
  };

  const handleSave = () => {
    console.log("Guardando flujo:", nodes);
    // Aquí implementarías la lógica de guardado
  };

  const handlePlay = () => {
    setIsPlaying(true);
    console.log("Reproduciendo flujo...");
    // Aquí implementarías la lógica de reproducción
    setTimeout(() => setIsPlaying(false), 3000);
  };

  const handleStop = () => {
    setIsPlaying(false);
    console.log("Deteniendo reproducción...");
  };

  const NodeComponent = ({ node }: { node: FlowNode }) => {
    const nodeType = nodeTypes.find(nt => nt.type === node.type);
    const Icon = nodeType?.icon || MessageSquare;
    const isSelected = selectedNode === node.id;
    const isDragging = draggingNodeId === node.id;

    const handleDragStart = (event: any, info: any) => {
      setDraggingNodeId(node.id);
    };

    const handleDragEnd = (event: any, info: any) => {
      setDraggingNodeId(null);
      
      // Actualizar la posición del nodo
      const newPosition = {
        x: node.position.x + info.offset.x,
        y: node.position.y + info.offset.y,
      };
      
      setNodes(prevNodes =>
        prevNodes.map(n =>
          n.id === node.id ? { ...n, position: newPosition } : n
        )
      );
    };


    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        drag
        dragMomentum={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className={`absolute cursor-move ${isSelected ? 'z-10' : 'z-0'} ${isDragging ? 'z-20' : ''}`}
        style={{
          left: node.position.x,
          top: node.position.y,
        }}
        onClick={(e) => {
          e.stopPropagation();
          handleNodeClick(node.id);
        }}
      >
        <Card className={cn(
          "transition-all duration-200",
          isMobile ? "w-48" : "w-64",
          isSelected ? 'ring-2 ring-primary' : '',
          isDragging ? 'shadow-2xl ring-2 ring-blue-500' : ''
        )}>
          <CardContent className="p-4">
            {/* Header del nodo */}
            <div className="flex items-center gap-3 mb-2">
              <GripVertical className="w-4 h-4 text-muted-foreground" />
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${nodeType?.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-sm">{node.data.title}</h3>
                <p className="text-xs text-muted-foreground">{nodeType?.description}</p>
              </div>
            </div>
            
            {/* Botón de eliminar - Fuera del área de drag */}
            {isSelected && (
              <div className="flex justify-end mb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNode(node.id);
                  }}
                  className="p-1 h-auto text-destructive hover:text-destructive"
                >
                  ×
                </Button>
              </div>
            )}
            
            {node.data.content && (
              <p className="text-sm text-muted-foreground mb-2">{node.data.content}</p>
            )}
            
            {node.data.conditions && (
              <div className="space-y-1">
                {node.data.conditions.map((condition, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {condition}
                  </Badge>
                ))}
              </div>
            )}
            
            {node.data.actions && (
              <div className="space-y-1">
                {node.data.actions.map((action, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {action}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className={cn(
      "flex h-full bg-background",
      isMobile && "flex-col"
    )}>
      {/* Toolbar */}
      <div className={cn(
        "border-r border-border bg-gradient-card transition-all duration-300",
        isMobile ? "w-full border-r-0 border-b" : "w-80",
        isMobile && !isMobileToolbarExpanded ? "h-16 p-2" : "p-4 space-y-4"
      )}>
        <div className="flex items-center justify-between">
          <h3 className={cn(
            "font-semibold",
            isMobile ? "text-base" : "text-lg"
          )}>
            Constructor de Flujos
          </h3>
          
          {/* Mobile Toggle */}
          {isMobile && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileToolbarExpanded(!isMobileToolbarExpanded)}
            >
              {isMobileToolbarExpanded ? "−" : "+"}
            </Button>
          )}
        </div>

        {/* Node Types - Solo visible cuando está expandido */}
        {(!isMobile || isMobileToolbarExpanded) && (
          <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Tipos de Nodos</h4>
          {nodeTypes.map(nodeType => {
            const Icon = nodeType.icon;
            return (
              <motion.div
                key={nodeType.type}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="p-3 border border-border rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => addNode(nodeType.type, { x: 200, y: 200 })}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${nodeType.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{nodeType.title}</p>
                    <p className="text-xs text-muted-foreground">{nodeType.description}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
          </div>
        )}
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Controls */}
        <div className={cn(
          "flex-shrink-0 border-b border-border bg-background",
          isMobile ? "p-2" : "p-4"
        )}>
          <div className={cn(
            "flex items-center",
            isMobile ? "justify-between gap-2" : "justify-between"
          )}>
            {/* Desktop Controls */}
            {!isMobile && (
              <FlowControls
                onZoomIn={() => {}}
                onZoomOut={() => {}}
                onResetView={() => {}}
                onToggleFullscreen={() => {}}
                onToggleGrid={() => setShowGrid(!showGrid)}
                onToggleMiniMap={() => setShowMiniMap(!showMiniMap)}
                onSave={handleSave}
                onPlay={handlePlay}
                onStop={handleStop}
                isFullscreen={false}
                showGrid={showGrid}
                showMiniMap={showMiniMap}
                isPlaying={isPlaying}
              />
            )}

            {/* Mobile Controls */}
            {isMobile && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowGrid(!showGrid)}
                  className={cn(
                    "h-8 w-8 p-0",
                    showGrid && "bg-primary/10 text-primary"
                  )}
                >
                  <Grid className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSave}
                  className="h-8 w-8 p-0"
                >
                  <Save className="w-4 h-4" />
                </Button>
              </div>
            )}
            
            {/* Mobile Toolbar Toggle */}
            {isMobile && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowMobileToolbar(!showMobileToolbar)}
                className="h-8 px-3 text-xs"
              >
                <Plus className="w-4 h-4 mr-1" />
                Nodos
              </Button>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative">
          <FlowCanvas
            showGrid={showGrid}
            onZoom={setZoom}
            transformRef={transformRef}
            isDraggingNode={draggingNodeId !== null}
          >
            {nodes.map(node => (
              <NodeComponent key={node.id} node={node} />
            ))}
          </FlowCanvas>

          {/* Mini Map - Solo en desktop */}
          {!isMobile && (
            <MiniMap
              isVisible={showMiniMap}
              onToggle={() => setShowMiniMap(!showMiniMap)}
            />
          )}
        </div>
      </div>

      {/* Node Editor Dialog */}
      <Dialog open={showNodeEditor} onOpenChange={setShowNodeEditor}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Nodo</DialogTitle>
          </DialogHeader>
          
          {editingNode && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Título</label>
                <Input
                  value={editingNode.data.title}
                  onChange={(e) => setEditingNode({
                    ...editingNode,
                    data: { ...editingNode.data, title: e.target.value }
                  })}
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Contenido</label>
                <Textarea
                  value={editingNode.data.content || ""}
                  onChange={(e) => setEditingNode({
                    ...editingNode,
                    data: { ...editingNode.data, content: e.target.value }
                  })}
                  className="mt-1"
                  rows={4}
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowNodeEditor(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveNode}>
                  Guardar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Mobile Toolbar Drawer */}
      <MobileDrawer
        isOpen={showMobileToolbar}
        onClose={() => setShowMobileToolbar(false)}
        title="Herramientas"
        side="left"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Tipos de Nodos</h4>
            {nodeTypes.map(nodeType => {
              const Icon = nodeType.icon;
              return (
                <div
                  key={nodeType.type}
                  className="p-3 border border-border rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors"
                  onClick={() => {
                    addNode(nodeType.type, { x: 200, y: 200 });
                    setShowMobileToolbar(false);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${nodeType.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{nodeType.title}</p>
                      <p className="text-xs text-muted-foreground">{nodeType.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </MobileDrawer>
    </div>
  );
}
