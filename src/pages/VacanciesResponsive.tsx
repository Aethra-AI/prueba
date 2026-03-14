import { useState } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ResponsiveCard } from "@/components/shared/ResponsiveCard";
import { ApplicationModal } from "@/components/modals/ApplicationModal";
import { VacancyDetailsModal } from "@/components/modals/VacancyDetailsModal";
import { AdaptiveGrid } from "@/components/shared/AdaptiveGrid";
import { FloatingActions } from "@/components/shared/FloatingActions";
import { SmartPagination } from "@/components/shared/SmartPagination";
import { HorizontalFilterPanel } from "@/components/shared/HorizontalFilterPanel";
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
  DollarSign,
  Calendar,
  Users,
  AlertCircle,
  Edit,
  Trash2,
  Eye,
  UserPlus,
} from "lucide-react";
import { useVacancies, useCreateVacancy, useUpdateVacancyStatus, useClients, useDeleteVacancy } from "@/hooks/useApiQueries";
import { useResponsive } from "@/hooks/useResponsive";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions"; // 🔐 MÓDULO F6
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate"; // 🔐 MÓDULO F6
import { useAuth } from "@/contexts/AuthContext"; // 🔐 Fase 4 tabs
import { safeFormatDate } from "@/lib/date";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function VacanciesResponsive() {
  const { isMobile, isTablet } = useResponsive();
  const { canCreate, canEdit, canDelete } = usePermissions(); // 🔐 MÓDULO F6
  const { canTab, uiFlags } = useAuth(); // 🔐 Fase 4
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [showFloatingActions, setShowFloatingActions] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);
  const [applicationModal, setApplicationModal] = useState<{
    isOpen: boolean;
    vacancy?: any;
  }>({ isOpen: false });
  
  const [detailsModal, setDetailsModal] = useState<{
    isOpen: boolean;
    vacancy?: any;
  }>({ isOpen: false });
  
  const [newVacancy, setNewVacancy] = useState({
    id_cliente: "",
    cargo_solicitado: "",
    descripcion: "",
    requisitos: "",
    salario_min: "",
    salario_max: "",
    salario: "",
    ciudad: "",
  });

  const { data: vacanciesResponse, isLoading, error } = useVacancies({
    page: currentPage,
    limit: itemsPerPage,
    status: statusFilter !== 'all' ? statusFilter : undefined
  });
  const vacancies = vacanciesResponse?.data || [];
  const { data: clientsData } = useClients();
  // El backend devuelve el array directamente, no envuelto en un objeto "data"
  const clients = Array.isArray(clientsData) ? clientsData : [];
  const createVacancyMutation = useCreateVacancy();
  const updateStatusMutation = useUpdateVacancyStatus();
  const deleteVacancyMutation = useDeleteVacancy();

  const handleDeleteVacancy = async (id: number) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta vacante? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      await deleteVacancyMutation.mutateAsync(id.toString());
    } catch (error) {
      console.error("Error deleting vacancy:", error);
    }
  };

  const statusColors = {
    Abierta: "bg-success text-success-foreground",
    Cerrada: "bg-destructive text-destructive-foreground",
    Pausada: "bg-warning text-warning-foreground",
  };

  const handleCreateVacancy = async () => {
    if (!newVacancy.id_cliente || !newVacancy.cargo_solicitado || !newVacancy.ciudad || !newVacancy.requisitos) {
      return;
    }

    try {
      await createVacancyMutation.mutateAsync({
        id_cliente: parseInt(newVacancy.id_cliente),
        cargo_solicitado: newVacancy.cargo_solicitado,
        descripcion: newVacancy.descripcion,
        ciudad: newVacancy.ciudad,
        requisitos: newVacancy.requisitos,
        salario_min: newVacancy.salario_min ? parseFloat(newVacancy.salario_min) : undefined,
        salario_max: newVacancy.salario_max ? parseFloat(newVacancy.salario_max) : undefined,
        salario: newVacancy.salario ? parseFloat(newVacancy.salario) : undefined,
      });
      
      setNewVacancy({
        id_cliente: "",
        cargo_solicitado: "",
        descripcion: "",
        requisitos: "",
        salario_min: "",
        salario_max: "",
        salario: "",
        ciudad: "",
      });
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error("Error creating vacancy:", error);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id, status: newStatus });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // Filtrar solo por búsqueda (el estado ya se filtra en el backend)
  const filteredVacancies = vacancies.filter((vacancy: any) => {
    if (!searchQuery) return true;
    return vacancy.cargo_solicitado.toLowerCase().includes(searchQuery.toLowerCase()) ||
           vacancy.ciudad.toLowerCase().includes(searchQuery.toLowerCase()) ||
           vacancy.empresa.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Información de paginación
  const paginationInfo = {
    currentPage,
    totalPages: vacanciesResponse?.pagination?.total_pages || 1,
    totalVacancies: vacanciesResponse?.pagination?.total || 0,
    showingFrom: vacanciesResponse?.pagination?.total > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0,
    showingTo: Math.min(currentPage * itemsPerPage, vacanciesResponse?.pagination?.total || 0)
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const filterGroups = [
    {
      title: "Estado",
      key: "status",
      type: "checkbox" as const,
      options: [
        { value: "Abierta", label: "Abierta", count: 0 },
        { value: "Cerrada", label: "Cerrada", count: 0 },
        { value: "Pausada", label: "Pausada", count: 0 },
      ],
    },
  ];

  const floatingActions = canTab('vacancies','create') ? [
    {
      icon: <Plus className="w-4 h-4" />,
      label: "Nueva Vacante",
      onClick: () => setIsCreateModalOpen(true),
    },
  ] : [];

  if (error) {
    return (
      <Layout>
        <div className="p-4 md:p-6 lg:p-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error al cargar las vacantes: {error.message}
            </AlertDescription>
          </Alert>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Vacantes
            </h1>
            <p className="text-muted-foreground mt-1">
              Gestiona las ofertas de trabajo disponibles
            </p>
          </div>
          
          {/* Desktop Actions */}
          {!isMobile && (
            <div className="flex items-center gap-2">
              {canTab('vacancies','create') && (
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Vacante
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar vacantes por cargo, ciudad o empresa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Horizontal Filter Panel */}
        <HorizontalFilterPanel
          filters={filterGroups}
          activeFilters={{ status: statusFilter === "all" ? [] : [statusFilter] }}
          onFilterChange={(key, values) => setStatusFilter(values.length === 0 ? "all" : values[0])}
          onClearAll={() => setStatusFilter("all")}
        />

        {/* Results Info */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Mostrando {paginationInfo.showingFrom}-{paginationInfo.showingTo} de {paginationInfo.totalVacancies} vacantes
          </p>
          
          <div className="flex items-center gap-2">
            {/* Selector de items por página */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">Por página:</span>
              <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="200">200</SelectItem>
                  <SelectItem value="500">500</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Vacancies Grid */}
        {isLoading ? (
          <AdaptiveGrid
            cols={{
              default: 1,
              sm: 2,
              md: 2,
              lg: 3,
              xl: 4
            }}
          >
            {[...Array(6)].map((_, i) => (
              <ResponsiveCard key={i}>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-20 w-full" />
                </div>
              </ResponsiveCard>
            ))}
          </AdaptiveGrid>
        ) : (
          <AdaptiveGrid
            cols={{
              default: 1,
              sm: 2,
              md: 2,
              lg: 3,
              xl: 4
            }}
            gap={{
              default: "4",
              md: "6",
              lg: "6"
            }}
          >
            {filteredVacancies.map((vacancy: any) => (
              <ResponsiveCard
                key={vacancy.id_vacante}
                title={vacancy.cargo_solicitado}
                className="group hover:shadow-lg transition-all duration-200 cursor-pointer"
                onClick={() => setDetailsModal({ 
                  isOpen: true, 
                  vacancy 
                })}
                headerActions={
                  <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailsModal({ 
                              isOpen: true, 
                              vacancy 
                            });
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver detalles
                        </DropdownMenuItem>
                        {/* Postular candidato: requiere permiso de applications.create */}
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            setApplicationModal({ 
                              isOpen: true, 
                              vacancy 
                            });
                          }}
                        >
                          <UserPlus className="w-4 h-4 mr-2" />
                          Postular Candidato
                        </DropdownMenuItem>
                        {canTab('vacancies','write') && (
                          <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        )}
                        {canTab('vacancies','write') && (
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteVacancy(vacancy.id_vacante);
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Eliminar Vacante
                        </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{uiFlags('vacancies').hide_client_info ? '—' : vacancy.empresa}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{vacancy.ciudad}</span>
                  </div>
                  
                  {vacancy.salario && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">${(vacancy.salario || 0).toLocaleString()}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{safeFormatDate(vacancy.fecha_apertura)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge className={statusColors[vacancy.estado as keyof typeof statusColors]}>
                      {vacancy.estado}
                    </Badge>
                    {!uiFlags('vacancies').hide_stats && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>{vacancy.aplicaciones_count || vacancy.aplicaciones || 0}</span>
                      </div>
                    )}
                  </div>
                </div>
              </ResponsiveCard>
            ))}
          </AdaptiveGrid>
        )}

        {/* Pagination */}
        {paginationInfo.totalVacancies > 0 && (
          <div className="flex flex-col items-center gap-4">
            {paginationInfo.totalPages > 1 ? (
              <>
                <SmartPagination
                  currentPage={currentPage}
                  totalPages={paginationInfo.totalPages}
                  onPageChange={handlePageChange}
                  totalItems={paginationInfo.totalVacancies}
                  itemsPerPage={itemsPerPage}
                  compact={isMobile}
                />
                <p className="text-xs text-muted-foreground">
                  Página {currentPage} de {paginationInfo.totalPages} ({paginationInfo.totalVacancies} vacantes en total)
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Mostrando {paginationInfo.totalVacancies} vacante{paginationInfo.totalVacancies !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        )}

        {/* Floating Actions (Mobile) */}
        {isMobile && (
          <FloatingActions
            actions={floatingActions}
            expanded={showFloatingActions}
            onToggle={() => setShowFloatingActions(!showFloatingActions)}
            position="bottom-right"
          />
        )}

        {/* Create Vacancy Modal */}
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Crear Nueva Vacante</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Cliente - CAMPO OBLIGATORIO */}
              <div>
                <Label htmlFor="cliente">Cliente / Empresa *</Label>
                <Select
                  value={newVacancy.id_cliente}
                  onValueChange={(value) => setNewVacancy({ ...newVacancy, id_cliente: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona el cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.length === 0 ? (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No hay clientes disponibles. Crea un cliente primero.
                      </div>
                    ) : (
                      clients.map((client: any) => (
                        <SelectItem key={client.id_cliente} value={client.id_cliente.toString()}>
                          {client.empresa}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Cargo Solicitado */}
              <div>
                <Label htmlFor="cargo">Cargo Solicitado *</Label>
                <Input
                  id="cargo"
                  value={newVacancy.cargo_solicitado}
                  onChange={(e) => setNewVacancy({ ...newVacancy, cargo_solicitado: e.target.value })}
                  placeholder="Ej: Desarrollador Frontend"
                />
              </div>

              {/* Descripción */}
              <div>
                <Label htmlFor="descripcion">Descripción de la Vacante</Label>
                <Textarea
                  id="descripcion"
                  value={newVacancy.descripcion}
                  onChange={(e) => setNewVacancy({ ...newVacancy, descripcion: e.target.value })}
                  placeholder="Describe las responsabilidades y el perfil del puesto..."
                  rows={3}
                />
              </div>

              {/* Ciudad */}
              <div>
                <Label htmlFor="ciudad">Ciudad *</Label>
                <Input
                  id="ciudad"
                  value={newVacancy.ciudad}
                  onChange={(e) => setNewVacancy({ ...newVacancy, ciudad: e.target.value })}
                  placeholder="Ej: Tegucigalpa"
                />
              </div>

              {/* Rango Salarial */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="salario_min">Salario Mínimo</Label>
                  <Input
                    id="salario_min"
                    type="number"
                    value={newVacancy.salario_min}
                    onChange={(e) => setNewVacancy({ ...newVacancy, salario_min: e.target.value })}
                    placeholder="Ej: 15000"
                  />
                </div>
                <div>
                  <Label htmlFor="salario_max">Salario Máximo</Label>
                  <Input
                    id="salario_max"
                    type="number"
                    value={newVacancy.salario_max}
                    onChange={(e) => setNewVacancy({ ...newVacancy, salario_max: e.target.value })}
                    placeholder="Ej: 25000"
                  />
                </div>
              </div>

              {/* Salario Fijo (alternativa al rango) */}
              <div>
                <Label htmlFor="salario">O Salario Fijo</Label>
                <Input
                  id="salario"
                  type="number"
                  value={newVacancy.salario}
                  onChange={(e) => setNewVacancy({ ...newVacancy, salario: e.target.value })}
                  placeholder="Ej: 20000"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Si usas salario fijo, deja el rango en blanco
                </p>
              </div>

              {/* Requisitos */}
              <div>
                <Label htmlFor="requisitos">Requisitos *</Label>
                <Textarea
                  id="requisitos"
                  value={newVacancy.requisitos}
                  onChange={(e) => setNewVacancy({ ...newVacancy, requisitos: e.target.value })}
                  placeholder="Describe los requisitos para la posición (educación, experiencia, habilidades)..."
                  rows={4}
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button 
                  onClick={handleCreateVacancy}
                  disabled={createVacancyMutation.isPending || !newVacancy.id_cliente}
                >
                  {createVacancyMutation.isPending ? "Creando..." : "Crear Vacante"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

               {/* Application Modal */}
               <ApplicationModal
                 isOpen={applicationModal.isOpen}
                 onClose={() => setApplicationModal({ isOpen: false })}
                 vacancy={applicationModal.vacancy}
                 mode="from-vacancy"
               />

               {/* Vacancy Details Modal */}
               <VacancyDetailsModal
                 isOpen={detailsModal.isOpen}
                 onClose={() => setDetailsModal({ isOpen: false })}
                 vacancy={detailsModal.vacancy}
                 onPostulateCandidate={() => {
                   setDetailsModal({ isOpen: false });
                   setApplicationModal({ 
                     isOpen: true, 
                     vacancy: detailsModal.vacancy 
                   });
                 }}
               />
             </div>
           </Layout>
         );
       }
