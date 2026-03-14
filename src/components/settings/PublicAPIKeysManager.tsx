import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Calendar,
  Activity,
  Shield,
  Globe,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface APIKey {
  id: number;
  api_key_preview: string;
  nombre_descriptivo: string;
  descripcion: string;
  permisos: any;
  activa: boolean;
  fecha_creacion: string;
  fecha_expiracion: string | null;
  ultimo_uso: string | null;
  total_requests: number;
  requests_exitosos: number;
  requests_fallidos: number;
  rate_limit_per_minute: number;
  rate_limit_per_day: number;
}

interface CreateAPIKeyResponse {
  success: boolean;
  message?: string;
  api_key?: string;
  data?: APIKey;
  error?: string;
}

export function PublicAPIKeysManager() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedKeyId, setSelectedKeyId] = useState<number | null>(null);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [showNewApiKey, setShowNewApiKey] = useState(false);
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    permisos: {
      vacancies: true,
      candidates: true,
    },
  });

  useEffect(() => {
    loadAPIKeys();
  }, []);

  const loadAPIKeys = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/api/public-api-keys");
      
      if (response.success) {
        setApiKeys(response.data || []);
      }
    } catch (error) {
      console.error("Error cargando API Keys:", error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las API Keys",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAPIKey = async () => {
    try {
      if (!formData.nombre.trim()) {
        toast({
          title: "Error",
          description: "El nombre es requerido",
          variant: "destructive",
        });
        return;
      }

      const response = await apiClient.post("/api/public-api-keys", formData) as CreateAPIKeyResponse;

      console.log("📝 API Key Response:", response);
      console.log("🔑 API Key recibida:", response.api_key);
      console.log("🔑 Longitud:", response.api_key?.length);

      if (response.success && response.api_key) {
        setNewApiKey(response.api_key);
        setShowNewApiKey(true);
        setShowCreateDialog(false);
        
        // Reset form
        setFormData({
          nombre: "",
          descripcion: "",
          permisos: {
            vacancies: true,
            candidates: true,
          },
        });

        // Reload list
        await loadAPIKeys();

        toast({
          title: "✅ API Key creada",
          description: "Copia la API Key ahora, no podrás verla de nuevo",
        });
      } else {
        throw new Error(response.error || "Error creando API Key");
      }
    } catch (error: any) {
      console.error("Error creando API Key:", error);
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la API Key",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAPIKey = async () => {
    if (!selectedKeyId) return;

    try {
      const response = await apiClient.delete(`/api/public-api-keys/${selectedKeyId}`);

      if (response.success) {
        toast({
          title: "✅ API Key eliminada",
          description: "La API Key ha sido desactivada",
        });

        await loadAPIKeys();
      } else {
        throw new Error(response.error || "Error eliminando API Key");
      }
    } catch (error: any) {
      console.error("Error eliminando API Key:", error);
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar la API Key",
        variant: "destructive",
      });
    } finally {
      setShowDeleteDialog(false);
      setSelectedKeyId(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "✅ Copiado",
      description: "API Key copiada al portapapeles",
    });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Nunca";
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Verificar permisos de administrador
  if (!isAdmin()) {
    return (
      <Alert className="border-yellow-200 bg-yellow-50">
        <Shield className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          <strong>Acceso Restringido:</strong> Solo los administradores pueden gestionar API Keys.
          Contacta a un administrador si necesitas crear una API Key para integraciones externas.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            API Keys Públicas
          </h3>
          <p className="text-sm text-muted-foreground">
            Gestiona las claves de API para integraciones externas
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Nueva API Key
        </Button>
      </div>

      {/* Info Alert */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Las API Keys permiten que aplicaciones externas accedan a datos específicos de tu CRM de forma segura.
          Solo los administradores pueden crear y gestionar API Keys.
        </AlertDescription>
      </Alert>

      {/* API Keys List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : apiKeys.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Key className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No hay API Keys</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Crea tu primera API Key para comenzar a integrar aplicaciones externas
            </p>
            <Button onClick={() => setShowCreateDialog(true)} variant="outline" className="gap-2">
              <Plus className="w-4 h-4" />
              Crear API Key
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {apiKeys.map((apiKey) => (
            <motion.div
              key={apiKey.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card className={!apiKey.activa ? "opacity-60" : ""}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        {apiKey.nombre_descriptivo}
                        {apiKey.activa ? (
                          <Badge className="bg-green-100 text-green-800">Activa</Badge>
                        ) : (
                          <Badge variant="secondary">Inactiva</Badge>
                        )}
                      </CardTitle>
                      {apiKey.descripcion && (
                        <CardDescription className="mt-1">{apiKey.descripcion}</CardDescription>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedKeyId(apiKey.id);
                        setShowDeleteDialog(true);
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* API Key Preview */}
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg font-mono text-sm">
                    <Key className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <code className="flex-1">{apiKey.api_key_preview}</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(apiKey.api_key_preview)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        Total Requests
                      </p>
                      <p className="text-lg font-semibold">{apiKey.total_requests.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-green-500" />
                        Exitosos
                      </p>
                      <p className="text-lg font-semibold text-green-600">
                        {apiKey.requests_exitosos.toLocaleString()}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-red-500" />
                        Fallidos
                      </p>
                      <p className="text-lg font-semibold text-red-600">
                        {apiKey.requests_fallidos.toLocaleString()}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Último Uso
                      </p>
                      <p className="text-sm font-medium">{formatDate(apiKey.ultimo_uso)}</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Limits & Permissions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium mb-2">Límites de Rate</p>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• {apiKey.rate_limit_per_minute || 0} requests/minuto</li>
                        <li>• {(apiKey.rate_limit_per_day || 0).toLocaleString()} requests/día</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium mb-2">Permisos</p>
                      <div className="flex flex-wrap gap-2">
                        {apiKey.permisos?.vacancies && (
                          <Badge variant="outline">Vacantes</Badge>
                        )}
                        {apiKey.permisos?.candidates && (
                          <Badge variant="outline">Candidatos</Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="text-xs text-muted-foreground">
                    Creada: {formatDate(apiKey.fecha_creacion)}
                    {apiKey.fecha_expiracion && ` • Expira: ${formatDate(apiKey.fecha_expiracion)}`}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Crear Nueva API Key</DialogTitle>
            <DialogDescription>
              Crea una nueva clave de API para integrar aplicaciones externas con tu CRM
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                placeholder="Ej: Sitio Web Público"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea
                id="descripcion"
                placeholder="Ej: API Key para henmir-connect-hub.com"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                rows={3}
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <Label>Permisos</Label>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">Vacantes</p>
                    <p className="text-xs text-muted-foreground">
                      Permite obtener lista de vacantes activas
                    </p>
                  </div>
                  <Switch
                    checked={formData.permisos.vacancies}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        permisos: { ...formData.permisos, vacancies: checked },
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">Candidatos</p>
                    <p className="text-xs text-muted-foreground">
                      Permite registrar nuevos candidatos
                    </p>
                  </div>
                  <Switch
                    checked={formData.permisos.candidates}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        permisos: { ...formData.permisos, candidates: checked },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateAPIKey}>Crear API Key</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Show New API Key Dialog */}
      <Dialog open={showNewApiKey} onOpenChange={setShowNewApiKey}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              ¡API Key Creada Exitosamente!
            </DialogTitle>
            <DialogDescription>
              Copia esta API Key ahora. Por seguridad, no podrás verla de nuevo.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>Importante:</strong> Guarda esta API Key en un lugar seguro. No podrás recuperarla después de cerrar esta ventana.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Tu API Key</Label>
              <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
                <code className="flex-1 font-mono text-xs break-all whitespace-pre-wrap max-h-32 overflow-y-auto">{newApiKey}</code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => newApiKey && copyToClipboard(newApiKey)}
                  className="shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Longitud: {newApiKey?.length || 0} caracteres
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="font-medium text-blue-900 text-sm">Próximos pasos:</p>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Copia la API Key usando el botón de copiar</li>
                <li>Guárdala en el archivo .env de tu aplicación</li>
                <li>Úsala en el header: <code className="bg-blue-100 px-1 rounded">X-API-Key: tu_api_key</code></li>
              </ol>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowNewApiKey(false)}>Entendido</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción desactivará la API Key. Las aplicaciones que la usen dejarán de funcionar.
              Puedes crear una nueva API Key en cualquier momento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAPIKey} className="bg-destructive text-destructive-foreground">
              Sí, desactivar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
