import { useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useResponsive } from "@/hooks/useResponsive";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Building,
  MapPin,
  DollarSign,
  Calendar,
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Play,
  Pause,
  UserPlus,
  BarChart3,
  Eye,
  User,
  Mail,
  Phone,
  TrendingUp,
  UserCheck,
  List,
  Columns,
  MoreHorizontal,
} from "lucide-react";
import { useUpdateVacancyStatus, useApplications } from "@/hooks/useApiQueries";
import { cn } from "@/lib/utils";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { ApplicationStatusChanger } from "@/components/shared/ApplicationStatusChanger";

interface Vacancy {
  id_vacante: number;
  cargo_solicitado: string;
  descripcion?: string;
  requisitos?: string;
  salario?: number;
  ciudad: string;
  estado: string;
  fecha_apertura: string;
  fecha_cierre?: string;
  empresa: string;
  aplicaciones?: number;
}

interface VacancyDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  vacancy: Vacancy | null;
  onPostulateCandidate?: (vacancy: Vacancy) => void;
}

const STATUS_OPTIONS = [
  { value: "Abierta", label: "Abierta", color: "bg-green-100 text-green-800" },
  { value: "En Proceso", label: "En Proceso", color: "bg-blue-100 text-blue-800" },
  { value: "Entrevistas", label: "Entrevistas", color: "bg-yellow-100 text-yellow-800" },
  { value: "Cerrada", label: "Cerrada", color: "bg-gray-100 text-gray-800" },
  { value: "Pausada", label: "Pausada", color: "bg-orange-100 text-orange-800" },
];

const STATUS_ICONS = {
  "Abierta": Play,
  "En Proceso": Clock,
  "Entrevistas": AlertCircle,
  "Cerrada": CheckCircle,
  "Pausada": Pause,
};

// Componente para aplicaciones con menú de click
function ApplicationCard({ application, vacancy }: { application: any; vacancy?: any }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-all duration-200">
      {/* Header con nombre y menú */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-3 h-3 text-blue-600" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="font-medium text-sm text-gray-900 block truncate">{application.nombre_completo}</span>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
              <span className="font-mono text-[10px] bg-gray-100 px-1 rounded">ID: {application.id_afiliado}</span>
              <Building className="w-3 h-3 flex-shrink-0 ml-1" />
              <span className="truncate">{application.empresa}</span>
            </div>
          </div>
        </div>
        
        <ApplicationStatusChanger
          application={{
            id_postulacion: application.id_postulacion,
            id_afiliado: application.id_afiliado,
            id_vacante: application.id_vacante || vacancy?.id_vacante || 0,
            nombre_completo: application.nombre_completo,
            cargo_solicitado: vacancy?.cargo_solicitado,
            estado: application.estado,
            cv_url: application.cv_url,
            email: application.email,
            telefono: application.telefono
          }}
          trigger={
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 flex-shrink-0">
              <MoreHorizontal className="w-3 h-3" />
            </Button>
          }
        />
      </div>
      
      {/* Información de contacto y fecha */}
      <div className="space-y-1 mb-2">
        {application.telefono && (
          <div className="flex items-center gap-1 text-xs text-gray-700">
            <Phone className="w-3 h-3 text-green-600" />
            <a href={`tel:${application.telefono}`} className="hover:underline font-medium">
              {application.telefono}
            </a>
          </div>
        )}
        {application.email && (
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <Mail className="w-3 h-3" />
            <span className="truncate">{application.email}</span>
          </div>
        )}
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          <span>Aplicó: {new Date(application.fecha_aplicacion).toLocaleDateString()}</span>
        </div>
      </div>
      
      {/* Comentarios si existen */}
      {application.comentarios && (
        <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
          <div className="line-clamp-2">{application.comentarios}</div>
        </div>
      )}
      
      {/* Estado actual */}
      <div className="mt-2 flex justify-end">
        <Badge 
          variant="outline" 
          className="text-xs bg-blue-50 text-blue-700 border-blue-200"
        >
          {application.estado || 'Pendiente'}
        </Badge>
      </div>
    </div>
  );
}

// Componente para las columnas del pipeline
function PipelineColumn({ stage, applications, vacancy }: { stage: any; applications: any[]; vacancy?: any }) {
  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border">
      {/* Header de la columna */}
      <div className={`${stage.color} rounded-t-lg p-3 border-b-2 border-gray-200`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm truncate">{stage.label}</h3>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-white/30 text-white border-0 backdrop-blur-sm text-xs">
              {applications.length}
            </Badge>
          </div>
        </div>
      </div>
      
      {/* Contenido de la columna */}
      <div className="bg-gray-50 rounded-b-lg p-3 min-h-[400px] flex-1 overflow-y-auto">
        <div className="space-y-3">
          {applications.map((application) => (
            <ApplicationCard 
              key={application.id_postulacion} 
              application={application} 
              vacancy={vacancy}
            />
          ))}
          {applications.length === 0 && (
            <div className="flex flex-col items-center justify-center h-32 text-gray-400">
              <Users className="w-8 h-8 mb-2" />
              <span className="text-sm">Sin candidatos</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VacancyDetailsModal({
  isOpen,
  onClose,
  vacancy,
  onPostulateCandidate,
}: VacancyDetailsModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [showApplications, setShowApplications] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [applicationsView, setApplicationsView] = useState<"list" | "pipeline">("list");
  const updateStatusMutation = useUpdateVacancyStatus();
  
  // Hook para obtener las aplicaciones de la vacante
  const { data: applicationsData, isLoading: applicationsLoading, error: applicationsError } = useApplications({
    id_vacante: vacancy?.id_vacante,
    limit: 100
  });
  
  // Asegurar que applications sea siempre un array
  const applications: any[] = Array.isArray(applicationsData) ? applicationsData : [];
  
  // Estados del pipeline
  const pipelineStages = [
    { id: "Pendiente", label: "Pendiente", color: "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white" },
    { id: "En Revisión", label: "En Revisión", color: "bg-gradient-to-br from-blue-400 to-blue-600 text-white" },
    { id: "Entrevista", label: "Entrevista", color: "bg-gradient-to-br from-purple-400 to-purple-600 text-white" },
    { id: "Contratado", label: "Contratado", color: "bg-gradient-to-br from-green-400 to-green-600 text-white" },
    { id: "Rechazado", label: "Rechazado", color: "bg-gradient-to-br from-red-400 to-red-600 text-white" }
  ];
  

  // Inicializar estado seleccionado cuando se abre el modal
  useState(() => {
    if (vacancy) {
      setSelectedStatus(vacancy.estado);
    }
  });

  const handleStatusChange = async () => {
    if (!vacancy || selectedStatus === vacancy.estado) return;

    try {
      await updateStatusMutation.mutateAsync({
        id: vacancy.id_vacante.toString(),
        status: selectedStatus,
      });
      onClose();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const getStatusInfo = (estado: string) => {
    const statusOption = STATUS_OPTIONS.find(opt => opt.value === estado);
    const IconComponent = STATUS_ICONS[estado as keyof typeof STATUS_ICONS];
    
    return {
      ...statusOption,
      icon: IconComponent,
    };
  };

  if (!vacancy) return null;

  const statusInfo = getStatusInfo(vacancy.estado);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        size={isMobile ? "full" : isTablet ? "xl" : "xl"}
        fullscreen={isMobile}
        className="overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <statusInfo.icon className="w-6 h-6" />
            <span>{vacancy.cargo_solicitado}</span>
            <Badge className={cn("ml-auto", statusInfo.color)}>
              {vacancy.estado}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Detalles completos de la vacante y sus aplicaciones
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información básica */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Información General</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Empresa:</span>
                    <span className="text-sm">{vacancy.empresa}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Ubicación:</span>
                    <span className="text-sm">{vacancy.ciudad}</span>
                  </div>
                  
                  {vacancy.salario && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Salario:</span>
                      <span className="text-sm">${(vacancy.salario || 0).toLocaleString()}</span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Fecha de apertura:</span>
                    <span className="text-sm">
                      {new Date(vacancy.fecha_apertura).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {vacancy.fecha_cierre && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Fecha de cierre:</span>
                      <span className="text-sm">
                        {new Date(vacancy.fecha_cierre).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Aplicaciones:</span>
                    <span className="text-sm">{vacancy.aplicaciones || 0}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs con información detallada */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="overflow-x-auto">
              <TabsList className="grid w-full grid-cols-5 min-w-[600px]">
                <TabsTrigger value="description" className="text-xs md:text-sm">Descripción</TabsTrigger>
                <TabsTrigger value="requirements" className="text-xs md:text-sm">Requisitos</TabsTrigger>
                <TabsTrigger value="applications" className="text-xs md:text-sm">Aplicaciones</TabsTrigger>
                <TabsTrigger value="statistics" className="text-xs md:text-sm">Estadísticas</TabsTrigger>
                <TabsTrigger value="actions" className="text-xs md:text-sm">Acciones</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="description" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Descripción del Puesto
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    {vacancy.descripcion ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {vacancy.descripcion}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        No hay descripción disponible para esta vacante.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="requirements" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Requisitos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    {vacancy.requisitos ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {vacancy.requisitos}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        No hay requisitos especificados para esta vacante.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="applications" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Aplicaciones ({applications?.length || 0})
                    </CardTitle>
                    
                    {/* Toggle entre vistas */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant={applicationsView === "list" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setApplicationsView("list")}
                      >
                        <List className="w-4 h-4 mr-1" />
                        Lista
                      </Button>
                      <Button
                        variant={applicationsView === "pipeline" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setApplicationsView("pipeline")}
                      >
                        <Columns className="w-4 h-4 mr-1" />
                        Pipeline
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {applicationsLoading ? (
                    <div className="text-center py-8">
                      <div className="text-muted-foreground">Cargando aplicaciones...</div>
                    </div>
                  ) : applicationsError ? (
                    <div className="text-center py-8">
                      <div className="text-destructive">Error al cargar las aplicaciones</div>
                    </div>
                  ) : !applications || applications.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <div className="text-muted-foreground">No hay aplicaciones para esta vacante</div>
                    </div>
                  ) : (
                    <>
                      {/* Vista Lista */}
                      {applicationsView === "list" && (
                        <div className="space-y-3">
                          {applications.map((application: any) => (
                            <Card key={application.id_postulacion} className="border-l-4 border-l-blue-500">
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <User className="w-4 h-4 text-muted-foreground" />
                                      <span className="font-medium">{application.nombre_completo}</span>
                                      <Badge variant="secondary" className="text-xs font-mono">
                                        ID: {application.id_afiliado}
                                      </Badge>
                                      <Badge variant="outline" className="text-xs">
                                        {application.estado || 'Pendiente'}
                                      </Badge>
                                    </div>
                                    
                                    <div className="space-y-1 text-sm text-muted-foreground">
                                      <div className="flex items-center gap-2">
                                        <Building className="w-3 h-3" />
                                        <span>{application.empresa}</span>
                                      </div>
                                      
                                      {application.telefono && (
                                        <div className="flex items-center gap-2">
                                          <Phone className="w-3 h-3 text-green-600" />
                                          <a href={`tel:${application.telefono}`} className="hover:underline font-medium text-gray-900">
                                            {application.telefono}
                                          </a>
                                        </div>
                                      )}
                                      
                                      {application.email && (
                                        <div className="flex items-center gap-2">
                                          <Mail className="w-3 h-3" />
                                          <span className="truncate">{application.email}</span>
                                        </div>
                                      )}
                                      
                                      <div className="flex items-center gap-2">
                                        <Calendar className="w-3 h-3" />
                                        <span>Aplicó: {new Date(application.fecha_aplicacion).toLocaleDateString()}</span>
                                      </div>
                                      
                                      {application.comentarios && (
                                        <div className="mt-2 p-2 bg-muted rounded text-xs">
                                          <strong>Comentarios:</strong> {application.comentarios}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                      <Eye className="w-3 h-3 mr-1" />
                                      Ver
                                    </Button>
                                    
                                    <ApplicationStatusChanger
                                      application={{
                                        id_postulacion: application.id_postulacion,
                                        id_afiliado: application.id_afiliado,
                                        id_vacante: vacancy?.id_vacante || 0,
                                        nombre_completo: application.nombre_completo,
                                        cargo_solicitado: vacancy?.cargo_solicitado,
                                        estado: application.estado,
                                        cv_url: application.cv_url,
                                        email: application.email,
                                        telefono: application.telefono
                                      }}
                                      trigger={
                                        <Button size="sm" variant="outline">
                                          <MoreHorizontal className="w-3 h-3" />
                                        </Button>
                                      }
                                    />
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                      {/* Vista Pipeline */}
                      {applicationsView === "pipeline" && (
                        <div className="space-y-4">
                          {/* Header del Pipeline */}
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">Pipeline de Candidatos</h3>
                                <p className="text-sm text-gray-600">Haz click en el menú (⋮) de cada candidato para cambiar su estado</p>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-blue-600">{applications.length}</div>
                                <div className="text-sm text-gray-500">Total candidatos</div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Pipeline Grid - Scroll horizontal en PC */}
                          <div className="overflow-x-auto">
                            <div className="flex gap-4 min-w-max pb-4">
                              {pipelineStages.map((stage) => {
                                const stageApplications = applications.filter(
                                  (app) => (app.estado || 'Pendiente') === stage.id
                                );
                                
                                return (
                                  <div key={stage.id} className="w-80 flex-shrink-0">
                                    <PipelineColumn 
                                      stage={stage} 
                                      applications={stageApplications} 
                                      vacancy={vacancy}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="statistics" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Estadísticas de Aplicaciones */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Estadísticas de Aplicaciones
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total de Aplicaciones:</span>
                        <Badge variant="outline" className="text-lg font-bold">
                          {applications?.length || 0}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Última Aplicación:</span>
                        <span className="text-sm text-muted-foreground">
                          {applications && applications.length > 0 
                            ? new Date(applications[applications.length - 1]?.fecha_aplicacion).toLocaleDateString()
                            : 'Sin aplicaciones'
                          }
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Aplicaciones por Estado:</span>
                        <div className="text-sm text-muted-foreground">
                          {applications?.filter((app: any) => app.estado === 'Pendiente').length || 0} Pendientes
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Estadísticas de Contrataciones */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <UserCheck className="w-5 h-5" />
                      Estadísticas de Contrataciones
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Candidatos Contratados:</span>
                        <Badge variant="outline" className="text-lg font-bold">
                          0
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Tasa de Conversión:</span>
                        <Badge variant="outline" className="text-lg font-bold">
                          {applications && applications.length > 0 
                            ? `${((0 / applications.length) * 100).toFixed(1)}%`
                            : '0%'
                          }
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Promedio de Tiempo:</span>
                        <span className="text-sm text-muted-foreground">
                          {applications && applications.length > 0 
                            ? `${Math.round((new Date().getTime() - new Date(vacancy.fecha_apertura).getTime()) / (1000 * 60 * 60 * 24))} días`
                            : 'N/A'
                          }
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Información de la Vacante */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Información Temporal
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Días Abierta:</span>
                        <Badge variant="outline">
                          {Math.round((new Date().getTime() - new Date(vacancy.fecha_apertura).getTime()) / (1000 * 60 * 60 * 24))} días
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Fecha de Apertura:</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(vacancy.fecha_apertura).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {vacancy.fecha_cierre && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Fecha de Cierre:</span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(vacancy.fecha_cierre).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Rendimiento de la Vacante */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Rendimiento
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Estado Actual:</span>
                        <Badge className={cn(
                          vacancy.estado === 'Abierta' && 'bg-green-100 text-green-800',
                          vacancy.estado === 'Cerrada' && 'bg-red-100 text-red-800',
                          vacancy.estado === 'Pausada' && 'bg-orange-100 text-orange-800'
                        )}>
                          {vacancy.estado}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Aplicaciones por Día:</span>
                        <span className="text-sm text-muted-foreground">
                          {applications && applications.length > 0 
                            ? (applications.length / Math.max(1, Math.round((new Date().getTime() - new Date(vacancy.fecha_apertura).getTime()) / (1000 * 60 * 60 * 24)))).toFixed(2)
                            : '0'
                          }
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Última Actividad:</span>
                        <span className="text-sm text-muted-foreground">
                          {applications && applications.length > 0 
                            ? new Date(applications[applications.length - 1]?.fecha_aplicacion).toLocaleDateString()
                            : 'Sin actividad'
                          }
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="actions" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cambiar estado */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Cambiar Estado
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select
                      value={selectedStatus}
                      onValueChange={setSelectedStatus}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Button
                      onClick={handleStatusChange}
                      disabled={selectedStatus === vacancy.estado || updateStatusMutation.isPending}
                      className="w-full"
                    >
                      {updateStatusMutation.isPending ? "Actualizando..." : "Actualizar Estado"}
                    </Button>
                  </CardContent>
                </Card>

                {/* Acciones rápidas */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <UserPlus className="w-5 h-5" />
                      Acciones Rápidas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => onPostulateCandidate?.(vacancy)}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Postular Candidato
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => {
                        setShowApplications(true);
                        setActiveTab("applications");
                      }}
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Ver Aplicaciones ({applications?.length || 0})
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => {
                        // TODO: Implementar edición de vacante
                        console.log("Editar vacante:", vacancy.id_vacante);
                      }}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Editar Vacante
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
