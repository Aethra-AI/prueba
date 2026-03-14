import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { whatsappConfigClientSimple as whatsappConfigClient } from '@/lib/whatsapp-config-client-simple';

interface WhatsAppModeManagerProps {
  children: React.ReactNode;
  onModeChange?: () => void;
}

export function WhatsAppModeManager({ children, onModeChange }: WhatsAppModeManagerProps) {
  const [currentMode, setCurrentMode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadCurrentMode();
  }, []);

  const loadCurrentMode = async () => {
    try {
      const data = await whatsappConfigClient.getMode();
      setCurrentMode(data.mode);
    } catch (error) {
      console.error('Error cargando modo:', error);
      setCurrentMode(null);
    } finally {
      setLoading(false);
    }
  };

  const switchToWebMode = async () => {
    try {
      await whatsappConfigClient.saveConfig({ mode: 'web_js' });
      setCurrentMode('web_js');
      toast({
        title: "Modo cambiado",
        description: "Ahora estás usando WhatsApp Web",
      });
      onModeChange?.();
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cambiar el modo",
        variant: "destructive"
      });
    }
  };

  const switchToApiMode = async () => {
    try {
      await whatsappConfigClient.saveConfig({ mode: 'business_api' });
      setCurrentMode('business_api');
      toast({
        title: "Modo cambiado",
        description: "Ahora estás usando WhatsApp Business API",
      });
      onModeChange?.();
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cambiar el modo",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return <div className="space-y-4">{children}</div>;
  }

  return (
    <div className="space-y-4">
      {/* Información del modo actual */}
      {currentMode && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Modo actual:</strong> {currentMode === 'web_js' ? 'WhatsApp Web' : 'WhatsApp Business API'}
            <br />
            <span className="text-sm text-muted-foreground">
              Solo puedes tener un modo activo a la vez. Cambiar de modo desconectará el modo anterior.
            </span>
          </AlertDescription>
        </Alert>
      )}

      {/* Controles de cambio de modo */}
      <div className="flex gap-2 p-3 bg-muted rounded-lg">
        <span className="text-sm font-medium self-center">Cambiar modo:</span>
        <Button
          variant={currentMode === 'web_js' ? 'default' : 'outline'}
          size="sm"
          onClick={switchToWebMode}
          disabled={currentMode === 'web_js'}
        >
          WhatsApp Web
        </Button>
        <Button
          variant={currentMode === 'business_api' ? 'default' : 'outline'}
          size="sm"
          onClick={switchToApiMode}
          disabled={currentMode === 'business_api'}
        >
          WhatsApp API
        </Button>
      </div>

      {/* Componentes hijos */}
      {children}
    </div>
  );
}
