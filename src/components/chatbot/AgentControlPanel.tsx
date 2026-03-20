import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  Play, 
  Square, 
  ShieldCheck, 
  AlertCircle, 
  Cpu, 
  Zap,
  RefreshCw,
  Info
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { agentClient } from '@/lib/agent-client';
import { motion } from 'framer-motion';

export const AgentControlPanel: React.FC = () => {
  const [status, setStatus] = useState<string>('loading');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchStatus = async () => {
    try {
      const data = await agentClient.getStatus();
      setStatus(data.status);
    } catch (error) {
      console.error('Error fetching agent status:', error);
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000); // Poll cada 15s
    return () => clearInterval(interval);
  }, []);

  const handleDeploy = async () => {
    setIsProcessing(true);
    setStatus('starting');
    try {
      const data = await agentClient.deploy();
      if (data.success) {
        toast({ 
          title: "Clawdbot Activado", 
          description: "La instancia está arrancando en el contenedor Docker." 
        });
        // Esperar un poco antes de re-verificar
        setTimeout(fetchStatus, 5000);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      toast({ 
        title: "Error de Activación", 
        description: error instanceof Error ? error.message : "No se pudo iniciar el agente",
        variant: "destructive" 
      });
      fetchStatus();
    } finally {
      setIsProcessing(false);
    }
  };

  const statusConfig = {
    running: {
      label: 'Activo',
      color: 'bg-green-500/10 text-green-500 border-green-500/20',
      icon: <Zap className="h-3 w-3 animate-pulse" />,
      description: 'Clawdbot está en línea y procesando solicitudes.'
    },
    inactive: {
      label: 'Inactivo',
      color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
      icon: <Square className="h-3 w-3" />,
      description: 'El agente está detenido. Actívalo para automatizar reclutamiento.'
    },
    starting: {
      label: 'Iniciando',
      color: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      icon: <Loader2 className="h-3 w-3 animate-spin" />,
      description: 'El contenedor Docker se está aprovisionando...'
    },
    loading: {
      label: 'Cargando',
      color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
      icon: <Loader2 className="h-3 w-3 animate-spin" />,
      description: 'Consultando estado del sistema...'
    },
    error: {
      label: 'Error',
      color: 'bg-red-500/10 text-red-500 border-red-500/20',
      icon: <AlertCircle className="h-3 w-3" />,
      description: 'No se pudo conectar con el servicio de agentes.'
    }
  };

  const currentStatus = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;

  return (
    <div className="flex flex-col h-full bg-[#050505] text-white p-6 space-y-6">
      {/* Header Estilizado */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/20 rounded-lg border border-primary/30">
            <Cpu className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-lg tracking-tight">Clawdbot Agent</h3>
            <p className="text-xs text-zinc-500">Orquestador de Tenencia</p>
          </div>
        </div>
        <Badge variant="outline" className={`${currentStatus.color} px-2 py-0.5 flex items-center gap-1.5`}>
          {currentStatus.icon}
          {currentStatus.label}
        </Badge>
      </div>

      {/* Info Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className={`mt-1 p-1.5 rounded-full ${status === 'running' ? 'bg-green-500/20' : 'bg-zinc-800'}`}>
            <ShieldCheck className={`h-4 w-4 ${status === 'running' ? 'text-green-500' : 'text-zinc-500'}`} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-200">Estado del Sistema</p>
            <p className="text-xs text-zinc-500 leading-relaxed">
              {currentStatus.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-800/50 p-3 rounded-lg border border-zinc-700/50">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Tecnología</p>
            <p className="text-xs font-semibold">OpenClaw Gateway</p>
          </div>
          <div className="bg-zinc-800/50 p-3 rounded-lg border border-zinc-700/50">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Entorno</p>
            <p className="text-xs font-semibold">Docker Isolated</p>
          </div>
        </div>
      </motion.div>

      {/* Action Area */}
      <div className="flex-1 flex flex-col justify-end space-y-3">
        {status !== 'running' ? (
          <Button 
            onClick={handleDeploy} 
            disabled={isProcessing || status === 'starting'} 
            className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(102,126,234,0.3)] transition-all duration-300 active:scale-95 gap-2"
          >
            {isProcessing || status === 'starting' ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            {status === 'starting' ? 'DESPLEGANDO...' : 'ACTIVAR CLAWDBOT'}
          </Button>
        ) : (
          <Button 
            variant="outline" 
            className="w-full h-12 border-zinc-800 bg-transparent hover:bg-zinc-900 text-zinc-400 font-bold rounded-xl transition-all gap-2"
            disabled={isProcessing}
          >
            <RefreshCw className={`h-4 w-4 ${isProcessing ? 'animate-spin' : ''}`} />
            REINICIAR AGENTE
          </Button>
        )}
        
        <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-3 flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-400 shrink-0" />
          <p className="text-[10px] text-blue-300/80">
            El agente tiene memoria persistente y acceso seguro a los datos de tus candidatos.
          </p>
        </div>
      </div>
    </div>
  );
};
