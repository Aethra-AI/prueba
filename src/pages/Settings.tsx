import { Layout } from "@/components/layout/Layout";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Settings as SettingsIcon, 
  Shield, 
  MessageSquare, 
  Key, 
  Trash2, 
  Save, 
  AlertCircle,
  CheckCircle,
  Info,
  Bot,
} from "lucide-react";
import { WhatsAppWebIntegration } from "@/components/whatsapp/WhatsAppWebIntegration";
import { WhatsAppApiIntegration } from "@/components/whatsapp/WhatsAppApiIntegration";
import { WhatsAppModeManager } from "@/components/whatsapp/WhatsAppModeManager";
import { PublicAPIKeysManager } from "@/components/settings/PublicAPIKeysManager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/contexts/AuthContext";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("integrations");
  const { user } = useAuth();

  const settingsTabs = [
    { id: "integrations", label: "Integraciones", icon: MessageSquare },
    { id: "security", label: "Seguridad", icon: Shield },
    { id: "system", label: "Sistema", icon: SettingsIcon },
  ];

  return (
    <Layout>
      <div className="p-4 lg:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Configuración</h1>
          <p className="text-muted-foreground">
            Gestiona las integraciones, seguridad y configuración del sistema
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Settings Navigation */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-card border-0 shadow-md">
              <CardContent className="p-0">
                <div className="space-y-1">
                  {settingsTabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <motion.button
                        key={tab.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-secondary/50 ${
                          activeTab === tab.id ? 'bg-primary text-primary-foreground' : ''
                        }`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{tab.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Settings Content */}
          <div className="lg:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* TAB: INTEGRACIONES */}
              {activeTab === "integrations" && (
                <div className="space-y-6">
                <Card className="bg-gradient-card border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        Integraciones de WhatsApp
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                      {/* Información sobre los modos */}
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Elige el modo de integración de WhatsApp según tus necesidades. Puedes cambiar entre modos en cualquier momento.
                        </AlertDescription>
                      </Alert>

                      {/* Comparación de Modos */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* WhatsApp API */}
                        <Card className="border-2 border-green-200 bg-green-50/50">
                          <CardContent className="p-6">
                            <div className="flex items-center gap-2 mb-4">
                              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                                <MessageSquare className="w-5 h-5 text-white" />
                      </div>
                              <div>
                                <h3 className="font-semibold text-lg">WhatsApp API</h3>
                                <Badge className="bg-green-100 text-green-800">Recomendado</Badge>
                      </div>
                    </div>

                            <div className="space-y-2 mb-4">
                              <p className="text-sm font-medium text-green-900">✨ Características:</p>
                              <ul className="text-sm text-green-800 space-y-1 pl-4">
                                <li>✓ Gestión completa de conversaciones</li>
                                <li>✓ Persistencia de chats y datos</li>
                                <li>✓ Nombres y perfiles de contactos</li>
                                <li>✓ Mensajes automáticos y campañas</li>
                                <li>✓ Webhooks y notificaciones</li>
                                <li>✓ Integración con pestaña Conversaciones</li>
                              </ul>
                    </div>

                            <div className="bg-green-100 border border-green-200 rounded-lg p-3">
                              <p className="text-xs text-green-700">
                                <strong>💡 Uso:</strong> Para gestionar chats completos, enviar mensajes automáticos y mantener historial de conversaciones.
                              </p>
                    </div>
                  </CardContent>
                </Card>

                        {/* WhatsApp Web */}
                        <Card className="border-2 border-blue-200 bg-blue-50/50">
                          <CardContent className="p-6">
                            <div className="flex items-center gap-2 mb-4">
                              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                                <Bot className="w-5 h-5 text-white" />
                              </div>
                        <div>
                                <h3 className="font-semibold text-lg">WhatsApp Web</h3>
                                <Badge className="bg-blue-100 text-blue-800">Limitado</Badge>
                        </div>
                      </div>

                            <div className="space-y-2 mb-4">
                              <p className="text-sm font-medium text-blue-900">📤 Funciones:</p>
                              <ul className="text-sm text-blue-800 space-y-1 pl-4">
                                <li>✓ Notificaciones de postulación</li>
                                <li>✓ Cambios de estado de candidatos</li>
                                <li>✓ Felicitaciones por contratación</li>
                                <li>✓ Campañas preparadas por bot</li>
                                <li>✗ NO gestiona conversaciones</li>
                                <li>✗ Sin persistencia de chats</li>
                              </ul>
                      </div>

                            <div className="bg-blue-100 border border-blue-200 rounded-lg p-3">
                              <p className="text-xs text-blue-700">
                                <strong>⚠️ Limitación:</strong> Solo para mensajes automáticos y notificaciones. No usar para chat en tiempo real.
                              </p>
                        </div>
                          </CardContent>
                        </Card>
                    </div>

                    <Separator />

                      {/* Selector de Modo y Configuración */}
                      <WhatsAppModeManager>
                        <div className="space-y-6">
                          <WhatsAppApiIntegration />
                          <WhatsAppWebIntegration />
                        </div>
                      </WhatsAppModeManager>
                  </CardContent>
                </Card>

                {/* API Keys Públicas */}
                <Card className="bg-gradient-card border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Key className="w-5 h-5 text-primary" />
                      API Keys Públicas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PublicAPIKeysManager />
                  </CardContent>
                </Card>
                </div>
              )}

              {/* TAB: SEGURIDAD */}
              {activeTab === "security" && (
                <Card className="bg-gradient-card border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-primary" />
                      Seguridad y Privacidad
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Password Change */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Cambiar Contraseña</h3>
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Contraseña Actual</Label>
                        <Input id="currentPassword" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Nueva Contraseña</Label>
                        <Input id="newPassword" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                        <Input id="confirmPassword" type="password" />
                      </div>
                      <Button variant="outline">Actualizar Contraseña</Button>
                    </div>

                    <Separator />

                    {/* Two Factor Authentication */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Autenticación de Dos Factores</h3>
                      <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div>
                          <p className="font-medium">2FA</p>
                          <p className="text-sm text-muted-foreground">
                            Añade una capa extra de seguridad a tu cuenta
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">Desactivado</Badge>
                          <Button variant="outline" size="sm">
                            Configurar
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* API Keys */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Claves de API</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                          <div>
                            <p className="font-medium">API Key Principal</p>
                            <p className="text-sm text-muted-foreground font-mono">znn_••••••••••••••••</p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Key className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline">
                        <Key className="w-4 h-4 mr-2" />
                        Generar Nueva Clave
                      </Button>
                    </div>

                    <Separator />

                    {/* Sesiones Activas */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Gestión de Sesiones</h3>
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                          Las sesiones ahora se cierran automáticamente al cerrar el navegador o cuando el token vence.
                        </AlertDescription>
                      </Alert>
                      
                      <div className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                        <div>
                            <p className="font-medium">Sesión Actual</p>
                            <p className="text-sm text-muted-foreground">
                              {user?.nombre || 'Usuario'} • Activo ahora
                            </p>
                        </div>
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            Activa
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Tu sesión se cerrará automáticamente al cerrar el navegador o pestaña.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* TAB: SISTEMA */}
              {activeTab === "system" && (
                <Card className="bg-gradient-card border-0 shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <SettingsIcon className="w-5 h-5 text-primary" />
                      Configuración del Sistema
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* System Info */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Información del Sistema</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 border border-border rounded-lg">
                          <p className="text-sm text-muted-foreground">Versión</p>
                          <p className="font-medium">Zenno CRM v2.5.0</p>
                        </div>
                        <div className="p-4 border border-border rounded-lg">
                          <p className="text-sm text-muted-foreground">Última Actualización</p>
                          <p className="font-medium">{new Date().toLocaleDateString('es-ES')}</p>
                        </div>
                        <div className="p-4 border border-border rounded-lg">
                          <p className="text-sm text-muted-foreground">Base de Datos</p>
                          <p className="font-medium">MySQL 8.0</p>
                        </div>
                        <div className="p-4 border border-border rounded-lg">
                          <p className="text-sm text-muted-foreground">Estado del Sistema</p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <p className="font-medium">En Línea</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Backup Settings */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Copias de Seguridad</h3>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Backup Automático</p>
                          <p className="text-sm text-muted-foreground">Realizar copias de seguridad diarias</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="space-y-2">
                        <Label>Frecuencia de Backup</Label>
                        <Select defaultValue="daily">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hourly">Cada hora</SelectItem>
                            <SelectItem value="daily">Diario</SelectItem>
                            <SelectItem value="weekly">Semanal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button variant="outline">Crear Backup Ahora</Button>
                    </div>

                    <Separator />

                    {/* Storage Info */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Almacenamiento</h3>
                      <div className="p-4 border border-border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Archivos de CVs</span>
                          <span className="text-sm font-medium">2.4 GB</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Base de Datos</span>
                          <span className="text-sm font-medium">156 MB</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Logs del Sistema</span>
                          <span className="text-sm font-medium">48 MB</span>
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between font-semibold">
                          <span>Total Usado</span>
                          <span>2.6 GB / 50 GB</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-primary h-2 rounded-full" style={{ width: '5.2%' }}></div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Danger Zone */}
                    <div className="space-y-4">
                      <h3 className="font-medium text-destructive">Zona de Peligro</h3>
                      
                      <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg space-y-3">
                        <div>
                        <p className="font-medium mb-2">Limpiar Cache del Sistema</p>
                        <p className="text-sm text-muted-foreground mb-4">
                          Esto limpiará toda la cache y puede afectar el rendimiento temporalmente.
                        </p>
                        <Button variant="destructive" size="sm">
                          Limpiar Cache
                        </Button>
                        </div>
                        
                        <Separator />
                        
                        <div>
                          <p className="font-medium mb-2">Reiniciar Sistema</p>
                          <p className="text-sm text-muted-foreground mb-4">
                            Reinicia todos los servicios del sistema. Los usuarios serán desconectados temporalmente.
                          </p>
                          <Button variant="destructive" size="sm">
                            Reiniciar Sistema
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}