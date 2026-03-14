import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, QrCode, CheckCircle, AlertCircle, Smartphone, Trash2, Play, Square } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { whatsappConfigClientSimple as whatsappConfigClient } from '@/lib/whatsapp-config-client-simple';

interface WhatsAppWebConfigProps {
  tenantId: number;
  onConfigSaved?: () => void;
}

interface SessionStatus {
  status: 'initializing' | 'qr_ready' | 'authenticated' | 'disconnected' | 'closed';
  message: string;
  qr_code?: string;
  session_id?: string;
}

export function WhatsAppWebConfig({ tenantId, onConfigSaved }: WhatsAppWebConfigProps) {
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [closing, setClosing] = useState(false);
  const { toast } = useToast();

  // Cargar estado de sesión
  useEffect(() => {
    loadSessionStatus();
    // Polling para actualizar estado cada 5 segundos
    const interval = setInterval(loadSessionStatus, 5000);
    return () => clearInterval(interval);
  }, [tenantId]);

  const loadSessionStatus = async () => {
    try {
      const data = await whatsappConfigClient.getWebSessionStatus();
      setSessionStatus(data);
    } catch (error) {
      // Si no hay sesión activa, es normal - no es un error real
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      
      if (errorMessage.includes('No hay sesión activa')) {
        setSessionStatus({
          status: 'disconnected',
          message: 'No hay sesión activa'
        });
      } else {
        console.error('Error cargando estado de sesión:', error);
        setSessionStatus({
          status: 'disconnected',
          message: 'Error de conexión'
        });
      }
    }
  };

  const handleInitialize = async () => {
    setInitializing(true);
    setLoading(true);

    try {
      const data = await whatsappConfigClient.initWebSession(1);
      setSessionStatus(data);
      toast({
        title: "Sesión iniciada",
        description: "Escanea el código QR con WhatsApp para conectar",
      });
      onConfigSaved?.();
    } catch (error) {
      console.error('Error iniciando sesión:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error iniciando sesión",
        variant: "destructive"
      });
    } finally {
      setInitializing(false);
      setLoading(false);
    }
  };

  const handleClose = async () => {
    setClosing(true);

    try {
      const data = await whatsappConfigClient.closeWebSession();
      setSessionStatus({
        status: 'closed',
        message: 'Sesión cerrada correctamente'
      });
      toast({
        title: "Sesión cerrada",
        description: "La sesión de WhatsApp Web se cerró correctamente",
      });
      onConfigSaved?.();
    } catch (error) {
      console.error('Error cerrando sesión:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error cerrando sesión",
        variant: "destructive"
      });
    } finally {
      setClosing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      'initializing': 'secondary',
      'qr_ready': 'default',
      'authenticated': 'default',
      'disconnected': 'destructive',
      'closed': 'outline'
    } as const;

    const colors = {
      'initializing': 'bg-yellow-100 text-yellow-800',
      'qr_ready': 'bg-blue-100 text-blue-800',
      'authenticated': 'bg-green-100 text-green-800',
      'disconnected': 'bg-red-100 text-red-800',
      'closed': 'bg-gray-100 text-gray-800'
    };

    return (
      <Badge variant={variants[status as keyof typeof variants]} className={colors[status as keyof typeof colors]}>
        {status === 'initializing' && 'Inicializando'}
        {status === 'qr_ready' && 'QR Listo'}
        {status === 'authenticated' && 'Conectado'}
        {status === 'disconnected' && 'Desconectado'}
        {status === 'closed' && 'Cerrado'}
      </Badge>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'authenticated':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'qr_ready':
        return <QrCode className="h-5 w-5 text-blue-600" />;
      case 'initializing':
        return <Loader2 className="h-5 w-5 text-yellow-600 animate-spin" />;
      case 'disconnected':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Smartphone className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Configuración WhatsApp Web.js
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Estado de la sesión */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            {getStatusIcon(sessionStatus?.status || 'disconnected')}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Estado de la sesión:</span>
                {getStatusBadge(sessionStatus?.status || 'disconnected')}
              </div>
              <p className="text-sm text-muted-foreground">
                {sessionStatus?.message || 'Sin sesión activa'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {sessionStatus?.status === 'authenticated' ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleClose}
                disabled={closing}
                className="flex items-center gap-2"
              >
                {closing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
                {closing ? 'Cerrando...' : 'Cerrar Sesión'}
              </Button>
            ) : (
              <Button
                onClick={handleInitialize}
                disabled={initializing || sessionStatus?.status === 'initializing'}
                className="flex items-center gap-2"
              >
                {initializing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {initializing ? 'Iniciando...' : 'Iniciar Sesión'}
              </Button>
            )}
          </div>
        </div>

        {/* Código QR */}
        {sessionStatus?.qr_code && (
          <div className="text-center space-y-4">
            <Alert>
              <QrCode className="h-4 w-4" />
              <AlertDescription>
                Escanea este código QR con WhatsApp para conectar tu cuenta
              </AlertDescription>
            </Alert>
            <div className="flex justify-center">
              <div className="p-4 bg-white rounded-lg border">
                <img 
                  src={sessionStatus.qr_code} 
                  alt="Código QR de WhatsApp" 
                  className="w-48 h-48"
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Abre WhatsApp → Configuración → Dispositivos vinculados → Vincular un dispositivo
            </p>
          </div>
        )}

        {/* Información de la sesión */}
        {sessionStatus?.session_id && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm">
              <span className="font-medium">ID de Sesión:</span> {sessionStatus.session_id}
            </p>
          </div>
        )}

        {/* Instrucciones */}
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <h4 className="font-semibold mb-2">¿Cómo funciona WhatsApp Web.js?</h4>
          <ol className="text-sm space-y-1 list-decimal list-inside">
            <li>Haz clic en "Iniciar Sesión" para generar un código QR</li>
            <li>Escanea el código QR con WhatsApp en tu teléfono</li>
            <li>Una vez conectado, podrás enviar y recibir mensajes</li>
            <li>La sesión se mantiene activa hasta que la cierres manualmente</li>
          </ol>
        </div>

        {/* Alertas de estado */}
        {sessionStatus?.status === 'authenticated' && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              ¡WhatsApp Web está conectado! Puedes enviar y recibir mensajes normalmente.
            </AlertDescription>
          </Alert>
        )}

        {sessionStatus?.status === 'disconnected' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              WhatsApp Web está desconectado. Inicia una nueva sesión para continuar.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
