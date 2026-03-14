// 🚀 MÓDULO 1: Indicador de progreso para asignaciones masivas en tiempo real
import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  X,
  Clock,
  Zap,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface BatchProgressIndicatorProps {
  jobId: string;
  onComplete?: () => void;
  onCancel?: () => void;
  className?: string;
}

interface BatchStatus {
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  total: number;
  processed: number;
  errors: number;
  progress_percent: number;
  start_time: number;
  stats?: {
    duration_seconds: number;
    candidates_per_second: number;
    efficiency: string;
  };
}

export function BatchProgressIndicator({ 
  jobId, 
  onComplete, 
  onCancel,
  className 
}: BatchProgressIndicatorProps) {
  const { token } = useAuth();
  const [status, setStatus] = useState<BatchStatus | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!jobId) return;

    // Polling cada 2 segundos para obtener el estado
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${getApiUrl()}/api/candidates/batch-status/${jobId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setStatus(data.job);

          // Si se completó o falló, detener el polling
          if (data.job.status === 'completed' || data.job.status === 'failed' || data.job.status === 'cancelled') {
            clearInterval(interval);
            
            if (data.job.status === 'completed') {
              toast.success('Asignación masiva completada', {
                description: `${data.job.processed} candidatos asignados exitosamente`
              });
              if (onComplete) {
                onComplete();
              }
            } else if (data.job.status === 'failed') {
              toast.error('Error en asignación masiva', {
                description: `${data.job.errors} errores encontrados`
              });
            }
          }
        }
      } catch (error) {
        console.error('Error fetching batch status:', error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId, token, onComplete]);

  const handleCancel = async () => {
    if (!jobId) return;

    setIsCancelling(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/candidates/cancel-batch/${jobId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast.info('Asignación masiva cancelada');
        if (onCancel) {
          onCancel();
        }
        setIsVisible(false);
      } else {
        toast.error('Error al cancelar la asignación');
      }
    } catch (error) {
      console.error('Error cancelling batch:', error);
      toast.error('Error al cancelar');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible || !status) return null;

  const getStatusIcon = () => {
    switch (status.status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'cancelled':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />;
    }
  };

  const getStatusBadge = () => {
    switch (status.status) {
      case 'completed':
        return <Badge className="bg-green-600">Completado</Badge>;
      case 'failed':
        return <Badge variant="destructive">Error</Badge>;
      case 'cancelled':
        return <Badge variant="secondary">Cancelado</Badge>;
      case 'processing':
        return <Badge className="bg-blue-600">Procesando</Badge>;
      default:
        return <Badge variant="outline">Pendiente</Badge>;
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${minutes}m ${secs}s`;
  };

  const isInProgress = status.status === 'processing' || status.status === 'pending';

  return (
    <Card className={cn(
      "fixed bottom-4 right-4 w-96 shadow-lg border-2 z-50 animate-in slide-in-from-bottom-5",
      className
    )}>
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {getStatusIcon()}
            <div>
              <h3 className="font-semibold text-sm">Asignación Masiva</h3>
              <p className="text-xs text-muted-foreground">Job ID: {jobId.slice(-8)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge()}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {status.processed} / {status.total} candidatos
            </span>
            <span className="font-medium">{Math.round(status.progress_percent)}%</span>
          </div>
          <Progress value={status.progress_percent} className="h-2" />
        </div>

        {/* Stats */}
        {status.stats && (
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{formatDuration(status.stats.duration_seconds)}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Zap className="h-3 w-3" />
              <span>{Math.round(status.stats.candidates_per_second)}/s</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              <span>{status.stats.efficiency}</span>
            </div>
          </div>
        )}

        {/* Errors */}
        {status.errors > 0 && (
          <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded">
            <AlertCircle className="h-4 w-4" />
            <span>{status.errors} error{status.errors !== 1 ? 'es' : ''} encontrado{status.errors !== 1 ? 's' : ''}</span>
          </div>
        )}

        {/* Actions */}
        {isInProgress && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={isCancelling}
            className="w-full"
          >
            {isCancelling ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Cancelando...
              </>
            ) : (
              'Cancelar Asignación'
            )}
          </Button>
        )}
      </div>
    </Card>
  );
}
