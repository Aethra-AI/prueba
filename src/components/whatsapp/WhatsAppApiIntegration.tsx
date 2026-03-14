import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Save, CheckCircle, AlertCircle, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { whatsappConfigClientSimple as whatsappConfigClient } from '@/lib/whatsapp-config-client-simple';

interface ApiConfig {
  api_token: string;
  phone_number_id: string;
  business_account_id: string;
  webhook_verify_token: string;
}

export function WhatsAppApiIntegration() {
  const [config, setConfig] = useState<ApiConfig>({
    api_token: '',
    phone_number_id: '',
    business_account_id: '',
    webhook_verify_token: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const { toast } = useToast();

  // Cargar configuración existente
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const data = await whatsappConfigClient.getConfig();
      if (data.config) {
        setConfig({
          api_token: data.config.api_token || '',
          phone_number_id: data.config.phone_number_id || '',
          business_account_id: data.config.business_account_id || '',
          webhook_verify_token: data.config.webhook_verify_token || ''
        });
        setIsConfigured(!!(data.config.api_token && data.config.phone_number_id));
      }
    } catch (error) {
      console.error('Error cargando configuración:', error);
      toast({
        title: "Error",
        description: "No se pudo cargar la configuración",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setTestResult(null);

    try {
      await whatsappConfigClient.saveConfig({
        mode: 'business_api',
        ...config
      });

      setIsConfigured(true);
      toast({
        title: "Éxito",
        description: "Configuración de WhatsApp API guardada correctamente",
      });
    } catch (error) {
      console.error('Error guardando configuración:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error guardando configuración",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const result = await whatsappConfigClient.testConfig(config);
      
      setTestResult({
        success: true,
        message: result.message || 'Conexión exitosa'
      });

      toast({
        title: "Prueba exitosa",
        description: "La configuración de WhatsApp API funciona correctamente",
      });
    } catch (error) {
      console.error('Error probando configuración:', error);
      setTestResult({
        success: false,
        message: 'Error de conexión'
      });
      toast({
        title: "Error",
        description: "Error probando la configuración",
        variant: "destructive"
      });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-between p-4 border border-border rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium">WhatsApp Business API</p>
            <p className="text-sm text-muted-foreground">Cargando configuración...</p>
          </div>
        </div>
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header compacto */}
      <div className="flex items-center justify-between p-4 border border-border rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium">WhatsApp Business API</p>
            <p className="text-sm text-muted-foreground">Integración oficial de Meta</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {isConfigured ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <AlertCircle className="h-5 w-5 text-yellow-600" />
            )}
            <span className="text-sm font-medium">
              {isConfigured ? 'Configurado' : 'Sin configurar'}
            </span>
          </div>
          
          <Button
            onClick={() => setShowConfig(!showConfig)}
            variant="outline"
            size="sm"
          >
            {showConfig ? 'Ocultar' : 'Configurar'}
          </Button>
        </div>
      </div>

      {/* Formulario de configuración */}
      {showConfig && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Configuración WhatsApp Business API</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="api_token">Token de API *</Label>
                <Input
                  id="api_token"
                  type="password"
                  placeholder="EAAxxxxxxxxxxxxxxxxxxxxx"
                  value={config.api_token}
                  onChange={(e) => setConfig({ ...config, api_token: e.target.value })}
                />
                <p className="text-sm text-muted-foreground">
                  Token de acceso permanente de WhatsApp Business API
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone_number_id">ID del Número de Teléfono *</Label>
                <Input
                  id="phone_number_id"
                  placeholder="123456789012345"
                  value={config.phone_number_id}
                  onChange={(e) => setConfig({ ...config, phone_number_id: e.target.value })}
                />
                <p className="text-sm text-muted-foreground">
                  ID del número de teléfono de WhatsApp Business
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="business_account_id">ID de Cuenta Empresarial</Label>
                <Input
                  id="business_account_id"
                  placeholder="123456789012345"
                  value={config.business_account_id}
                  onChange={(e) => setConfig({ ...config, business_account_id: e.target.value })}
                />
                <p className="text-sm text-muted-foreground">
                  ID de la cuenta empresarial de Meta
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="webhook_verify_token">Token de Verificación Webhook</Label>
                <Input
                  id="webhook_verify_token"
                  placeholder="mi_token_secreto"
                  value={config.webhook_verify_token}
                  onChange={(e) => setConfig({ ...config, webhook_verify_token: e.target.value })}
                />
                <p className="text-sm text-muted-foreground">
                  Token para verificar webhooks de WhatsApp
                </p>
              </div>
            </div>

            {testResult && (
              <Alert variant={testResult.success ? "default" : "destructive"}>
                {testResult.success ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>
                  {testResult.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                disabled={saving || !config.api_token || !config.phone_number_id}
                className="flex items-center gap-2"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? 'Guardando...' : 'Guardar Configuración'}
              </Button>

              <Button
                variant="outline"
                onClick={handleTest}
                disabled={testing || !config.api_token || !config.phone_number_id}
                className="flex items-center gap-2"
              >
                {testing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
                {testing ? 'Probando...' : 'Probar Conexión'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
