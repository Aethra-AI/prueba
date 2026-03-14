import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Settings, Smartphone, Globe, Info } from "lucide-react";
import { WhatsAppModeSelector } from './WhatsAppModeSelector';
import { WhatsAppApiConfig } from './WhatsAppApiConfig';
import { WhatsAppWebConfig } from './WhatsAppWebConfig';
import { useAuth } from '@/contexts/AuthContext';
import { whatsappConfigClientSimple as whatsappConfigClient } from '@/lib/whatsapp-config-client-simple';

interface WhatsAppConfigurationProps {
  className?: string;
}

interface WhatsAppMode {
  mode: 'web_js' | 'business_api';
  description: string;
}

export function WhatsAppConfiguration({ className }: WhatsAppConfigurationProps) {
  const [currentMode, setCurrentMode] = useState<'web' | 'api'>('web');
  const [whatsappMode, setWhatsappMode] = useState<WhatsAppMode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadWhatsAppMode();
  }, []);

  const loadWhatsAppMode = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await whatsappConfigClient.getMode();
      setWhatsappMode(data);
      
      // Mapear el modo del backend al modo del selector
      if (data.mode === 'business_api') {
        setCurrentMode('api');
      } else {
        setCurrentMode('web');
      }
    } catch (error) {
      console.error('Error cargando modo de WhatsApp:', error);
      setError(error instanceof Error ? error.message : 'Error cargando configuración');
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = async (mode: 'web' | 'api') => {
    setCurrentMode(mode);
    
    try {
      const backendMode = mode === 'api' ? 'business_api' : 'web_js';
      
      await whatsappConfigClient.saveConfig({ mode: backendMode });
      
      // Recargar la configuración
      await loadWhatsAppMode();
    } catch (error) {
      console.error('Error cambiando modo:', error);
      setError(error instanceof Error ? error.message : 'Error cambiando modo');
    }
  };

  const handleConfigSaved = () => {
    // Recargar la configuración cuando se guarde algo
    loadWhatsAppMode();
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="ml-2">Cargando configuración de WhatsApp...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuración de WhatsApp
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuración de WhatsApp
          </CardTitle>
          {whatsappMode && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Modo actual: <strong>{whatsappMode.description}</strong>
              </AlertDescription>
            </Alert>
          )}
        </CardHeader>
        <CardContent>
          {/* Selector de modo */}
          <div className="mb-6">
            <WhatsAppModeSelector
              currentMode={currentMode}
              onModeChange={handleModeChange}
            />
          </div>

          {/* Tabs de configuración */}
          <Tabs value={currentMode} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="web" className="flex items-center gap-2">
                <Smartphone className="h-4 w-4" />
                WhatsApp Web
              </TabsTrigger>
              <TabsTrigger value="api" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                WhatsApp API
              </TabsTrigger>
            </TabsList>

            <TabsContent value="web" className="mt-4">
              <WhatsAppWebConfig
                tenantId={user?.tenant_id || 1}
                onConfigSaved={handleConfigSaved}
              />
            </TabsContent>

            <TabsContent value="api" className="mt-4">
              <WhatsAppApiConfig
                tenantId={user?.tenant_id || 1}
                onConfigSaved={handleConfigSaved}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
