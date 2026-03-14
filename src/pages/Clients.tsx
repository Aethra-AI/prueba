import { useState } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ClientDetailModal } from "@/components/modals/ClientDetailModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Building,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Users,
  AlertCircle,
  Edit,
  Trash2,
  Eye,
  BarChart3,
  Briefcase,
} from "lucide-react";
import { safeFormatDate } from "@/lib/date";
import { useClients, useCreateClient, useDeleteClient } from "@/hooks/useApiQueries";
import { toast } from "@/hooks/use-toast";
import { usePermissions } from "@/hooks/usePermissions"; // 🔐 MÓDULO F6
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate"; // 🔐 MÓDULO F6
import { useAuth } from "@/contexts/AuthContext"; // 🔐 Fase 4 tabs

export default function Clients() {
  const { canCreate, canEdit, canDelete } = usePermissions(); // 🔐 MÓDULO F6
  const { canTab, redactions } = useAuth(); // 🔐 Fase 4
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    empresa: "",
    contacto_nombre: "",
    email: "",
    telefono: "",
    sector: "",
    observaciones: "",
  });
  const [dashboardModal, setDashboardModal] = useState<{
    isOpen: boolean;
    client?: any;
    initialTab?: string;
  }>({ isOpen: false });

  // Hooks para datos
  const { data: clientsData, isLoading, error } = useClients();
  // El backend devuelve el array directamente, no envuelto en un objeto "data"
  const clients = Array.isArray(clientsData) ? clientsData : [];
  const createClientMutation = useCreateClient();
  const deleteClientMutation = useDeleteClient();

  const handleDeleteClient = async (id: number) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      await deleteClientMutation.mutateAsync(id.toString());
    } catch (error) {
      console.error("Error deleting client:", error);
    }
  };

  const handleCreateClient = async () => {
    if (!newClient.empresa || !newClient.contacto_nombre || !newClient.email || !newClient.telefono) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa todos los campos obligatorios (empresa, contacto, email, teléfono)",
        variant: "destructive",
      });
      return;
    }

    try {
      await createClientMutation.mutateAsync(newClient);
      
      // Limpiar el formulario y cerrar modal
      setNewClient({
        empresa: "",
        contacto_nombre: "",
        email: "",
        telefono: "",
        sector: "",
        observaciones: "",
      });
      setIsCreateModalOpen(false);
    } catch (error) {
      // El error ya se maneja en el hook useCreateClient
      console.error("Error creating client:", error);
    }
  };

  const filteredClients = clients.filter((client: any) =>
    client.empresa.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.contacto.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error al cargar los clientes. Por favor, intenta de nuevo.
            </AlertDescription>
          </Alert>
        </div>
      </Layout>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <Layout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-6 space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Clientes</h1>
            <p className="text-muted-foreground">
              Gestiona las empresas y contactos de tus clientes
            </p>
          </div>
          {canTab('clients','create') && (
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-primary shadow-md hover:shadow-lg">
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Cliente
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Crear Nuevo Cliente</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="empresa">Empresa *</Label>
                  <Input
                    id="empresa"
                    value={newClient.empresa}
                    onChange={(e) => setNewClient({ ...newClient, empresa: e.target.value })}
                    placeholder="Ej: Tech Corp"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contacto_nombre">Contacto Principal *</Label>
                  <Input
                    id="contacto_nombre"
                    value={newClient.contacto_nombre}
                    onChange={(e) => setNewClient({ ...newClient, contacto_nombre: e.target.value })}
                    placeholder="Nombre del contacto principal"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    placeholder="Ej: contacto@techcorp.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="telefono">Teléfono *</Label>
                  <Input
                    id="telefono"
                    value={newClient.telefono}
                    onChange={(e) => setNewClient({ ...newClient, telefono: e.target.value })}
                    placeholder="Ej: +504 9999-9999"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sector">Sector / Rubro</Label>
                  <Input
                    id="sector"
                    value={newClient.sector}
                    onChange={(e) => setNewClient({ ...newClient, sector: e.target.value })}
                    placeholder="Ej: Tecnología, Finanzas, Salud..."
                  />
                </div>
                <div>
                  <Label htmlFor="observaciones">Observaciones</Label>
                  <Textarea
                    id="observaciones"
                    value={newClient.observaciones}
                    onChange={(e) => setNewClient({ ...newClient, observaciones: e.target.value })}
                    placeholder="Notas u observaciones sobre el cliente..."
                    rows={3}
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateModalOpen(false)}
                    disabled={createClientMutation.isPending}
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleCreateClient}
                    className="flex-1"
                    disabled={!newClient.empresa || !newClient.contacto_nombre || !newClient.email || !newClient.telefono || createClientMutation.isPending}
                  >
                    {createClientMutation.isPending ? "Creando..." : "Crear Cliente"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          )}
        </motion.div>

        {/* Filters */}
        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar clientes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-secondary border-0 focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </motion.div>

        {/* Clients Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            // Skeleton loading
            [...Array(6)].map((_, index) => (
              <Card key={index} className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-12 h-12 rounded-xl" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="w-8 h-8 rounded" />
                  </div>
                  <div className="space-y-3">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-5 w-16 rounded-full" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : filteredClients.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="text-muted-foreground">
                <Building className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No se encontraron clientes</h3>
                <p>Intenta ajustar los filtros de búsqueda o crea nuevos clientes.</p>
              </div>
            </div>
          ) : (
            filteredClients.map((client: any, index: number) => (
              <motion.div
                key={client.id_cliente}
                variants={itemVariants}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="group h-full"
              >
                <Card className="bg-gradient-card border-border/50 hover:shadow-lg transition-all duration-300 flex flex-col h-full overflow-hidden">
                  <CardContent className="p-6 flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-4 gap-2">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                          <Building className="w-6 h-6" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                            {redactions('clients').includes('empresa') ? '—' : client.empresa}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">{client.contacto}</p>
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={() => setDashboardModal({ 
                                isOpen: true, 
                                client 
                              })}
                            >
                              <BarChart3 className="w-4 h-4 mr-2" />
                              Ver Dashboard
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              Ver Detalles
                            </DropdownMenuItem>
                            {canTab('clients','write') && (
                            <DropdownMenuItem>
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            )}
                            {canTab('clients','write') && (
                            <DropdownMenuItem 
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDeleteClient(client.id_cliente)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Eliminar Cliente
                            </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="bg-success text-success-foreground">
                        Activo
                      </Badge>
                      <Badge variant="outline">
                        {client.vacantes_count || 0} vacantes
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm text-muted-foreground mb-3 flex-1">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{client.email}</span>
                      </div>
                      {client.telefono && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{client.telefono}</span>
                        </div>
                      )}
                      {client.direccion && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{client.direccion}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">Registrado: {safeFormatDate(client.fecha_registro)}</span>
                      </div>
                    </div>

                    {client.descripcion && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {client.descripcion}
                      </p>
                    )}

                    <div className="flex gap-2 mt-auto">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setDashboardModal({ 
                          isOpen: true, 
                          client 
                        })}
                      >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Dashboard
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setDashboardModal({ 
                          isOpen: true, 
                          client,
                          initialTab: 'vacancies'
                        })}
                      >
                        <Briefcase className="w-4 h-4 mr-2" />
                        Vacantes
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        {/* Client Detail Modal */}
        {dashboardModal.client && (
          <ClientDetailModal
            isOpen={dashboardModal.isOpen}
            onClose={() => setDashboardModal({ isOpen: false })}
            client={dashboardModal.client}
            initialTab={dashboardModal.initialTab}
          />
        )}
      </motion.div>
    </Layout>
  );
}

