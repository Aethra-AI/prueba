import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, QrCode, CheckCircle, AlertCircle, Smartphone, Play, Square } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { whatsappConfigClientSimple as whatsappConfigClient } from '@/lib/whatsapp-config-client-simple';

interface SessionStatus {
  status: 'initializing' | 'qr_ready' | 'authenticated' | 'disconnected' | 'closed';
  message: string;
  qr_code?: string;
  session_id?: string;
}

export function WhatsAppWebIntegration() {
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
  }, []);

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
    const colors = {
      'initializing': 'bg-yellow-100 text-yellow-800',
      'qr_ready': 'bg-blue-100 text-blue-800',
      'authenticated': 'bg-green-100 text-green-800',
      'disconnected': 'bg-red-100 text-red-800',
      'closed': 'bg-gray-100 text-gray-800'
    };

    const labels = {
      'initializing': 'Inicializando',
      'qr_ready': 'QR Listo',
      'authenticated': 'Conectado',
      'disconnected': 'Desconectado',
      'closed': 'Cerrado'
    };

    return (
      <Badge className={colors[status as keyof typeof colors]}>
        {labels[status as keyof typeof labels]}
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
    <div className="flex items-center justify-between p-4 border border-border rounded-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
          <Smartphone className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <p className="font-medium">WhatsApp Web</p>
          <p className="text-sm text-muted-foreground">Conecta tu cuenta personal de WhatsApp</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        {/* Estado de la sesión */}
        <div className="flex items-center gap-2">
          {getStatusIcon(sessionStatus?.status || 'disconnected')}
          <div className="text-right">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Estado:</span>
              {getStatusBadge(sessionStatus?.status || 'disconnected')}
            </div>
            <p className="text-xs text-muted-foreground">
              {sessionStatus?.message || 'Sin sesión activa'}
            </p>
          </div>
        </div>

        {/* Botones de acción */}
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
              {closing ? 'Cerrando...' : 'Cerrar'}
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
              {initializing ? 'Iniciando...' : 'Conectar'}
            </Button>
          )}
        </div>
      </div>

      {/* Código QR Modal */}
      {sessionStatus?.qr_code && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-semibold">Conectar WhatsApp Web</h3>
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
              <Button 
                onClick={() => setSessionStatus(prev => prev ? {...prev, qr_code: undefined} : null)}
                variant="outline"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
