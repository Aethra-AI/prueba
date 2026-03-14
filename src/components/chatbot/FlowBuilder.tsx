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
  Play,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Grid,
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

export function FlowBuilder() {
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
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [connections, setConnections] = useState<Array<{ from: string; to: string }>>([]);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Initialize connections based on node data
  useEffect(() => {
    const newConnections: Array<{ from: string; to: string }> = [];
    nodes.forEach(node => {
      node.connections.forEach(targetId => {
        newConnections.push({ from: node.id, to: targetId });
      });
    });
    setConnections(newConnections);
  }, [nodes]);

  const handleNodeDrag = useCallback((nodeId: string, newPosition: { x: number; y: number }) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId 
        ? { ...node, position: newPosition }
        : node
    ));
  }, []);

  const addNode = useCallback((type: string, position: { x: number; y: number }) => {
    const newNode: FlowNode = {
      id: `node_${Date.now()}`,
      type: type as FlowNode["type"],
      position,
      data: {
        title: `Nuevo ${type}`,
        content: type === "message" ? "Contenido del mensaje..." : undefined,
      },
      connections: [],
    };
    setNodes(prev => [...prev, newNode]);
  }, []);

  const NodeComponent = ({ node }: { node: FlowNode }) => {
    const nodeType = nodeTypes.find(t => t.type === node.type);
    const Icon = nodeType?.icon || MessageSquare;
    const isSelected = selectedNode === node.id;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        drag
        dragMomentum={false}
        onDragEnd={(_, info) => {
          const newPosition = {
            x: node.position.x + info.offset.x,
            y: node.position.y + info.offset.y
          };
          handleNodeDrag(node.id, newPosition);
        }}
        className={`absolute cursor-move group`}
        style={{ 
          left: node.position.x, 
          top: node.position.y,
          transform: `scale(${zoom})`,
        }}
        onClick={() => setSelectedNode(node.id)}
        onDoubleClick={() => setShowNodeEditor(true)}
      >
        <Card className={`
          w-64 border-2 transition-all duration-200 bg-gradient-card
          ${isSelected ? 'border-primary shadow-glow' : 'border-border hover:border-primary/50'}
          ${isDragging ? 'shadow-xl' : 'shadow-md'}
        `}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={`
                w-10 h-10 rounded-lg flex items-center justify-center text-white
                ${nodeType?.color || 'bg-muted'}
              `}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm text-foreground">{node.data.title}</h4>
                <Badge variant="secondary" className="text-xs mt-1">
                  {nodeType?.title}
                </Badge>
              </div>
            </div>

            {node.data.content && (
              <p className="text-xs text-muted-foreground line-clamp-3 mb-3">
                {node.data.content}
              </p>
            )}

            {node.data.conditions && (
              <div className="space-y-1 mb-3">
                {node.data.conditions.slice(0, 2).map((condition, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {condition}
                  </Badge>
                ))}
                {node.data.conditions.length > 2 && (
                  <Badge variant="outline" className="text-xs">
                    +{node.data.conditions.length - 2} más
                  </Badge>
                )}
              </div>
            )}

            {/* Connection points */}
            <div className="flex justify-between items-center">
              <div className="w-3 h-3 bg-muted border-2 border-card rounded-full -ml-6" />
              <div className="text-xs text-muted-foreground">
                {node.connections.length} conexiones
              </div>
              <div className="w-3 h-3 bg-primary border-2 border-card rounded-full -mr-6" />
            </div>
          </CardContent>
        </Card>

        {/* Connection lines */}
        {node.connections.map(targetId => {
          const targetNode = nodes.find(n => n.id === targetId);
          if (!targetNode) return null;

          const startX = node.position.x + 256; // Card width
          const startY = node.position.y + 80; // Approximate center
          const endX = targetNode.position.x;
          const endY = targetNode.position.y + 80;

          return (
            <svg
              key={targetId}
              className="absolute pointer-events-none"
              style={{
                left: -node.position.x,
                top: -node.position.y,
                width: "100%",
                height: "100%",
                zIndex: -1,
              }}
            >
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3.5, 0 7"
                    fill="hsl(var(--connection-line))"
                  />
                </marker>
              </defs>
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5 }}
                d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${startY - 50} ${endX} ${endY}`}
                stroke="hsl(var(--connection-line))"
                strokeWidth="2"
                fill="none"
                markerEnd="url(#arrowhead)"
                className="animate-connection-flow"
                strokeDasharray="5,5"
              />
            </svg>
          );
        })}
      </motion.div>
    );
  };

  return (
    <div className="flex h-full bg-background">
      {/* Toolbar */}
      <div className="w-80 border-r border-border bg-gradient-card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Constructor de Flujos</h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline">
              <Save className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline">
              <Play className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Node Types */}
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

        {/* Controls */}
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Zoom</span>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}>
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="px-2 py-1 text-xs bg-secondary rounded">
                {Math.round(zoom * 100)}%
              </span>
              <Button size="sm" variant="outline" onClick={() => setZoom(Math.min(2, zoom + 0.1))}>
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="flex-1">
              <Undo className="w-4 h-4 mr-2" />
              Deshacer
            </Button>
            <Button size="sm" variant="outline" className="flex-1">
              <Redo className="w-4 h-4 mr-2" />
              Rehacer
            </Button>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden">
        <div
          ref={canvasRef}
          className="w-full h-full relative bg-grid-pattern"
          style={{
            backgroundImage: `
              linear-gradient(hsl(var(--border)) 1px, transparent 1px),
              linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)
            `,
            backgroundSize: "20px 20px",
          }}
        >
          <AnimatePresence>
            {nodes.map(node => (
              <NodeComponent key={node.id} node={node} />
            ))}
          </AnimatePresence>
        </div>

        {/* Floating Action Button */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute bottom-6 right-6"
        >
          <Button
            size="lg"
            className="rounded-full w-14 h-14 shadow-lg bg-gradient-primary hover:shadow-xl"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </motion.div>
      </div>

      {/* Node Editor Modal */}
      <Dialog open={showNodeEditor} onOpenChange={setShowNodeEditor}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Nodo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Título</label>
              <Input placeholder="Título del nodo" />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Contenido</label>
              <Textarea placeholder="Contenido del nodo..." rows={4} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowNodeEditor(false)}>
                Cancelar
              </Button>
              <Button onClick={() => setShowNodeEditor(false)}>
                Guardar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}