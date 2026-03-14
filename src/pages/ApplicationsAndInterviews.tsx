import { useState } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { ApplicationDetailsModal } from "@/components/modals/ApplicationDetailsModal";
import { InterviewDetailsModal } from "@/components/modals/InterviewDetailsModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  User,
  Building,
  Briefcase,
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Users,
  CalendarDays,
  Video,
  Phone,
  MapPin,
} from "lucide-react";
import { safeFormatDate } from "@/lib/date";
import { useApplications, useInterviews, useUpdateApplicationStatus, useCreateInterview, useVacancies, useCandidates, useDeleteApplication, useDeleteInterview } from "@/hooks/useApiQueries";
import { useResponsive } from "@/hooks/useResponsive";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { getApiUrl } from "@/config/environment";
import { APPLICATION_STATUSES, INTERVIEW_TYPES, INTERVIEW_STATUSES } from "@/lib/constants";
import { ApplicationStatusChanger } from "@/components/shared/ApplicationStatusChanger";

export default function ApplicationsAndInterviews() {
  const { isMobile, isTablet } = useResponsive();
  const [activeTab, setActiveTab] = useState("applications");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateInterviewModalOpen, setIsCreateInterviewModalOpen] = useState(false);
  const [isScheduleInterviewModalOpen, setIsScheduleInterviewModalOpen] = useState(false);
  const [isHireModalOpen, setIsHireModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [selectedInterview, setSelectedInterview] = useState<any>(null);
  const [isApplicationDetailsOpen, setIsApplicationDetailsOpen] = useState(false);
  const [isInterviewDetailsOpen, setIsInterviewDetailsOpen] = useState(false);
  
  // Estado para el modal de crear entrevista
  const [newInterview, setNewInterview] = useState({
    id_postulacion: "",
    interview_date: "",
    interview_time: "",
    tipo: "presencial",
    interviewer: "",
    notes: "",
  });

  // Estado para programar entrevista desde cambio de estado
  const [scheduleInterviewData, setScheduleInterviewData] = useState({
    interview_date: "",
    interview_time: "",
    tipo: "presencial",
    interviewer: "",
    notes: "",
  });

  // Estado para contratar candidato
  const [hireData, setHireData] = useState({
    salario_final: "",
    tarifa_servicio: "",
  });

  // Hooks para datos
  const { data: applicationsData, isLoading: applicationsLoading, error: applicationsError } = useApplications({ limit: 100 });
  const applications = Array.isArray(applicationsData) ? applicationsData : (applicationsData?.data || []);
  
  const { data: interviewsData, isLoading: interviewsLoading, error: interviewsError } = useInterviews({ limit: 100 });
  const interviews = interviewsData?.data || [];
  
  const { data: vacanciesData } = useVacancies();
  const vacancies = vacanciesData?.data || [];
  
  const { data: candidatesData } = useCandidates();
  const candidates = candidatesData?.data || [];
  
  const updateApplicationStatusMutation = useUpdateApplicationStatus();
  const createInterviewMutation = useCreateInterview();
  const deleteApplicationMutation = useDeleteApplication();
  const deleteInterviewMutation = useDeleteInterview();

  // Eliminar postulación
  const handleDeleteApplication = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta postulación? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      await deleteApplicationMutation.mutateAsync(id);
    } catch (error) {
      console.error("Error deleting application:", error);
    }
  };

  // Eliminar entrevista
  const handleDeleteInterview = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta entrevista? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      await deleteInterviewMutation.mutateAsync(id);
    } catch (error) {
      console.error("Error deleting interview:", error);
    }
  };

  // Filtrar postulaciones
  const filteredApplications = applications.filter((app: any) => {
    const matchesSearch = 
      app.nombre_completo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.cargo_solicitado?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.empresa?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || app.estado === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Filtrar entrevistas
  const filteredInterviews = interviews.filter((interview: any) => {
    const matchesSearch = 
      interview.candidate_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interview.interviewer?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  // Actualizar estado de postulación
  const handleUpdateApplicationStatus = async (application: any, newStatus: string) => {
    // Si el nuevo estado es "Entrevista", abrir modal para programar entrevista
    if (newStatus === "Entrevista") {
      setSelectedApplication(application);
      setScheduleInterviewData({
        interview_date: "",
        interview_time: "",
        tipo: "presencial",
        interviewer: "",
        notes: "",
      });
      setIsScheduleInterviewModalOpen(true);
      return;
    }

    // Si el nuevo estado es "Contratado", abrir modal para capturar datos de contratación
    if (newStatus === "Contratado") {
      setSelectedApplication(application);
      setHireData({
        salario_final: "",
        tarifa_servicio: "",
      });
      setIsHireModalOpen(true);
      return;
    }

    // Para otros estados, cambiar directamente
    try {
      await updateApplicationStatusMutation.mutateAsync({ id: application.id_postulacion, status: newStatus });
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  // Confirmar programación de entrevista
  const handleScheduleInterview = async () => {
    if (!scheduleInterviewData.interview_date || !scheduleInterviewData.interview_time || !scheduleInterviewData.interviewer) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa fecha, hora y entrevistador",
        variant: "destructive",
      });
      return;
    }

    try {
      const fecha_hora = `${scheduleInterviewData.interview_date}T${scheduleInterviewData.interview_time}`;
      
      // Crear la entrevista
      await createInterviewMutation.mutateAsync({
        id_postulacion: parseInt(selectedApplication.id_postulacion),
        fecha_hora,
        tipo: scheduleInterviewData.tipo,
        entrevistador: scheduleInterviewData.interviewer,
        notas: scheduleInterviewData.notes,
      });

      // Cambiar el estado de la postulación a "Entrevista"
      await updateApplicationStatusMutation.mutateAsync({ 
        id: selectedApplication.id_postulacion, 
        status: "Entrevista" 
      });

      setIsScheduleInterviewModalOpen(false);
      setSelectedApplication(null);
    } catch (error) {
      console.error("Error scheduling interview:", error);
    }
  };

  // Confirmar contratación
  const handleConfirmHire = async () => {
    if (!hireData.salario_final) {
      toast({
        title: "Campo requerido",
        description: "Por favor completa el salario final",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();
      
      // Crear registro en tabla Contratados
      const response = await fetch(`${apiUrl}/api/hired`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_afiliado: selectedApplication.id_afiliado,
          id_vacante: selectedApplication.id_vacante,
          salario_final: parseFloat(hireData.salario_final),
          tarifa_servicio: hireData.tarifa_servicio ? parseFloat(hireData.tarifa_servicio) : 0,
        }),
      });

      if (!response.ok) {
        throw new Error("Error al registrar la contratación");
      }

      // Cambiar el estado de la postulación a "Contratado"
      await updateApplicationStatusMutation.mutateAsync({ 
        id: selectedApplication.id_postulacion, 
        status: "Contratado" 
      });

      toast({
        title: "Candidato contratado",
        description: "La contratación se ha registrado correctamente",
      });

      setIsHireModalOpen(false);
      setSelectedApplication(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo registrar la contratación",
        variant: "destructive",
      });
      console.error("Error hiring candidate:", error);
    }
  };

  // Crear entrevista
  const handleCreateInterview = async () => {
    if (!newInterview.id_postulacion || !newInterview.interview_date || !newInterview.interview_time || !newInterview.interviewer) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa todos los campos obligatorios",
        variant: "destructive",
      });
      return;
    }

    try {
      const fecha_hora = `${newInterview.interview_date}T${newInterview.interview_time}`;
      
      await createInterviewMutation.mutateAsync({
        id_postulacion: parseInt(newInterview.id_postulacion),
        fecha_hora,
        tipo: newInterview.tipo,
        entrevistador: newInterview.interviewer,
        notas: newInterview.notes,
      });

      setNewInterview({
        id_postulacion: "",
        interview_date: "",
        interview_time: "",
        tipo: "presencial",
        interviewer: "",
        notes: "",
      });
      setIsCreateInterviewModalOpen(false);
    } catch (error) {
      console.error("Error creating interview:", error);
    }
  };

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
        className="p-4 md:p-6 lg:p-8 space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Postulaciones y Entrevistas
            </h1>
            <p className="text-muted-foreground mt-1">
              Gestiona el proceso de selección de candidatos
            </p>
          </div>
          
          {/* Desktop Actions */}
          {!isMobile && activeTab === "interviews" && (
            <Button onClick={() => setIsCreateInterviewModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nueva Entrevista
            </Button>
          )}
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              <span>Postulaciones ({applications.length})</span>
            </TabsTrigger>
            <TabsTrigger value="interviews" className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              <span>Entrevistas ({interviews.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* PESTAÑA DE POSTULACIONES */}
          <TabsContent value="applications" className="space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por candidato, vacante o empresa..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Filtrar por estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {APPLICATION_STATUSES.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Results Info */}
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {filteredApplications.length} postulaciones encontradas
              </p>
            </div>

            {/* Applications Grid/List */}
            {applicationsLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-20 w-full" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : applicationsError ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Error al cargar las postulaciones. Por favor, intenta de nuevo.
                </AlertDescription>
              </Alert>
            ) : filteredApplications.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No hay postulaciones</h3>
                <p className="text-muted-foreground">
                  {searchQuery || statusFilter !== "all"
                    ? "No se encontraron postulaciones con los filtros aplicados"
                    : "Aún no hay postulaciones registradas"}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredApplications.map((application: any) => {
                  const statusInfo = APPLICATION_STATUSES.find(s => s.value === application.estado) || APPLICATION_STATUSES[0];
                  
                  return (
                    <motion.div
                      key={application.id_postulacion}
                      variants={itemVariants}
                      whileHover={{ scale: 1.02 }}
                      className="group h-full"
                    >
                      <Card 
                        className="border-l-4 hover:shadow-lg transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer" 
                        style={{ borderLeftColor: application.estado === "Contratado" ? "#10b981" : application.estado === "Rechazado" ? "#ef4444" : "#3b82f6" }}
                        onClick={() => {
                          setSelectedApplication(application);
                          setIsApplicationDetailsOpen(true);
                        }}
                      >
                        <CardContent className="p-4 flex flex-col flex-1">
                          <div className="flex items-start justify-between mb-3 gap-2">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                <User className="w-5 h-5 text-primary" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-foreground truncate">
                                  {application.nombre_completo}
                                </h3>
                                <p className="text-xs text-muted-foreground truncate">
                                  ID: {application.id_afiliado} • {application.email}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                            <ApplicationStatusChanger 
                              application={application}
                              trigger={
                                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              }
                                onStatusChanged={() => {}}
                                additionalMenuItems={
                                  <>
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedApplication(application);
                                        setIsApplicationDetailsOpen(true);
                                      }}
                                    >
                                      <Eye className="w-4 h-4 mr-2" />
                                      Ver Detalles
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteApplication(application.id_postulacion);
                                      }}
                                      className="text-destructive focus:text-destructive"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Eliminar
                                    </DropdownMenuItem>
                                  </>
                                }
                              />
                            </div>
                          </div>

                          <div className="space-y-2 mb-3 flex-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Briefcase className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{application.cargo_solicitado}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm">
                              <Building className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{application.empresa}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <CalendarIcon className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">
                                Aplicó: {safeFormatDate(application.fecha_aplicacion)}
                              </span>
                            </div>
                          </div>

                          {application.comentarios && (
                            <div className="mb-3 p-2 bg-muted rounded text-xs line-clamp-2">
                              <strong>Comentarios:</strong> {application.comentarios}
                            </div>
                          )}

                          <div className="flex justify-between items-center mt-auto">
                            <Badge className={cn(statusInfo.color)}>
                              {application.estado || "Pendiente"}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* PESTAÑA DE ENTREVISTAS */}
          <TabsContent value="interviews" className="space-y-4">
            {/* Search */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por candidato o entrevistador..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {isMobile && (
                <Button onClick={() => setIsCreateInterviewModalOpen(true)} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Entrevista
                </Button>
              )}
            </div>

            {/* Results Info */}
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {filteredInterviews.length} entrevistas encontradas
              </p>
            </div>

            {/* Interviews Grid/List */}
            {interviewsLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-20 w-full" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : interviewsError ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Error al cargar las entrevistas. Por favor, intenta de nuevo.
                </AlertDescription>
              </Alert>
            ) : filteredInterviews.length === 0 ? (
              <div className="text-center py-12">
                <CalendarDays className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No hay entrevistas programadas</h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? "No se encontraron entrevistas con los filtros aplicados"
                    : "Programa tu primera entrevista con un candidato"}
                </p>
                <Button onClick={() => setIsCreateInterviewModalOpen(true)} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Entrevista
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredInterviews.map((interview: any) => {
                  const statusInfo = INTERVIEW_STATUSES.find(s => s.value === interview.status) || INTERVIEW_STATUSES[0];
                  const interviewDate = new Date(interview.interview_date);
                  
                  return (
                    <motion.div
                      key={interview.id}
                      variants={itemVariants}
                      whileHover={{ scale: 1.02 }}
                      className="group h-full"
                    >
                      <Card 
                        className="hover:shadow-lg transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer"
                        onClick={() => {
                          setSelectedInterview(interview);
                          setIsInterviewDetailsOpen(true);
                        }}
                      >
                        <CardContent className="p-4 flex flex-col flex-1">
                          <div className="flex items-start justify-between mb-3 gap-2">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <CalendarDays className="w-5 h-5 text-blue-600" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-foreground truncate">
                                  {interview.nombre_completo || interview.candidate_name || "Candidato"}
                                </h3>
                                <p className="text-xs text-muted-foreground truncate">
                                  ID: {interview.id_afiliado || "N/A"} • {interview.cargo_solicitado || interview.vacancy_title || "Vacante"}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedInterview(interview);
                                      setIsInterviewDetailsOpen(true);
                                    }}
                                  >
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ver Detalles
                                </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                    }}
                                  >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-destructive focus:text-destructive"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteInterview(interview.id_entrevista || interview.id);
                                    }}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Eliminar Entrevista
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                            </div>
                          </div>

                          <div className="space-y-2 mb-3 flex-1">
                            <div className="flex items-center gap-2 text-sm">
                              <CalendarIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{interviewDate.toLocaleDateString()}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{interview.interview_time || "Por definir"}</span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm">
                              <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                              <span className="truncate">{interview.interviewer}</span>
                            </div>
                          </div>

                          {interview.notes && (
                            <div className="mb-3 p-2 bg-muted rounded text-xs line-clamp-2">
                              <strong>Notas:</strong> {interview.notes}
                            </div>
                          )}

                          <div className="flex justify-between items-center mt-auto gap-2">
                            <Badge className={cn(statusInfo.color)}>
                              {statusInfo.label}
                            </Badge>
                            {interview.tipo && (
                              <Badge variant="outline" className="text-xs">
                                {interview.tipo}
                              </Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Modal para crear entrevista */}
        <Dialog open={isCreateInterviewModalOpen} onOpenChange={setIsCreateInterviewModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Programar Nueva Entrevista</DialogTitle>
              <DialogDescription>
                Selecciona una postulación y programa una entrevista con el candidato
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="postulacion">Postulación *</Label>
                <Select
                  value={newInterview.id_postulacion}
                  onValueChange={(value) => setNewInterview({ ...newInterview, id_postulacion: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una postulación" />
                  </SelectTrigger>
                  <SelectContent>
                    {applications.map((app: any) => (
                      <SelectItem key={app.id_postulacion} value={app.id_postulacion.toString()}>
                        {app.nombre_completo} - {app.cargo_solicitado}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="interview_date">Fecha *</Label>
                  <Input
                    id="interview_date"
                    type="date"
                    value={newInterview.interview_date}
                    onChange={(e) => setNewInterview({ ...newInterview, interview_date: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="interview_time">Hora *</Label>
                  <Input
                    id="interview_time"
                    type="time"
                    value={newInterview.interview_time}
                    onChange={(e) => setNewInterview({ ...newInterview, interview_time: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="tipo">Tipo de Entrevista</Label>
                <Select
                  value={newInterview.tipo}
                  onValueChange={(value) => setNewInterview({ ...newInterview, tipo: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INTERVIEW_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="interviewer">Entrevistador *</Label>
                <Input
                  id="interviewer"
                  value={newInterview.interviewer}
                  onChange={(e) => setNewInterview({ ...newInterview, interviewer: e.target.value })}
                  placeholder="Nombre del entrevistador"
                />
              </div>

              <div>
                <Label htmlFor="notes">Notas / Observaciones</Label>
                <Textarea
                  id="notes"
                  value={newInterview.notes}
                  onChange={(e) => setNewInterview({ ...newInterview, notes: e.target.value })}
                  placeholder="Agrega notas sobre la entrevista..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateInterviewModalOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateInterview}
                  disabled={createInterviewMutation.isPending}
                >
                  {createInterviewMutation.isPending ? "Creando..." : "Programar Entrevista"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Modal para programar entrevista al cambiar estado */}
        <Dialog open={isScheduleInterviewModalOpen} onOpenChange={setIsScheduleInterviewModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Programar Entrevista</DialogTitle>
              <DialogDescription>
                {selectedApplication && (
                  <>Candidato: <strong>{selectedApplication.nombre_completo}</strong> - Vacante: <strong>{selectedApplication.cargo_solicitado}</strong></>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="schedule_date">Fecha de Entrevista *</Label>
                  <Input
                    id="schedule_date"
                    type="date"
                    value={scheduleInterviewData.interview_date}
                    onChange={(e) => setScheduleInterviewData({ ...scheduleInterviewData, interview_date: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="schedule_time">Hora *</Label>
                  <Input
                    id="schedule_time"
                    type="time"
                    value={scheduleInterviewData.interview_time}
                    onChange={(e) => setScheduleInterviewData({ ...scheduleInterviewData, interview_time: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="schedule_tipo">Tipo de Entrevista</Label>
                <Select
                  value={scheduleInterviewData.tipo}
                  onValueChange={(value) => setScheduleInterviewData({ ...scheduleInterviewData, tipo: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INTERVIEW_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="schedule_interviewer">Entrevistador *</Label>
                <Input
                  id="schedule_interviewer"
                  value={scheduleInterviewData.interviewer}
                  onChange={(e) => setScheduleInterviewData({ ...scheduleInterviewData, interviewer: e.target.value })}
                  placeholder="Nombre del entrevistador"
                />
              </div>

              <div>
                <Label htmlFor="schedule_notes">Notas / Observaciones</Label>
                <Textarea
                  id="schedule_notes"
                  value={scheduleInterviewData.notes}
                  onChange={(e) => setScheduleInterviewData({ ...scheduleInterviewData, notes: e.target.value })}
                  placeholder="Agrega notas sobre la entrevista..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsScheduleInterviewModalOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleScheduleInterview}
                  disabled={createInterviewMutation.isPending}
                >
                  {createInterviewMutation.isPending ? "Programando..." : "Programar y Cambiar Estado"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Modal para registrar contratación */}
        <Dialog open={isHireModalOpen} onOpenChange={setIsHireModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar Contratación</DialogTitle>
              <DialogDescription>
                {selectedApplication && (
                  <>Candidato: <strong>{selectedApplication.nombre_completo}</strong> - Vacante: <strong>{selectedApplication.cargo_solicitado}</strong></>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-800">
                  📅 La fecha de contratación se registrará automáticamente como la fecha actual
                </p>
              </div>

              <div>
                <Label htmlFor="hire_salary">Salario Final *</Label>
                <Input
                  id="hire_salary"
                  type="number"
                  step="0.01"
                  value={hireData.salario_final}
                  onChange={(e) => setHireData({ ...hireData, salario_final: e.target.value })}
                  placeholder="Ej: 25000.00"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Salario acordado con el candidato
                </p>
              </div>

              <div>
                <Label htmlFor="hire_fee">Tarifa de Servicio (Comisión)</Label>
                <Input
                  id="hire_fee"
                  type="number"
                  step="0.01"
                  value={hireData.tarifa_servicio}
                  onChange={(e) => setHireData({ ...hireData, tarifa_servicio: e.target.value })}
                  placeholder="Ej: 2500.00"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Tarifa cobrada por el servicio de reclutamiento
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Información a Registrar:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Se creará un registro en la tabla <strong>Contratados</strong></li>
                  <li>• Se asociará con el candidato: <strong>{selectedApplication?.nombre_completo}</strong></li>
                  <li>• Se asociará con la vacante: <strong>{selectedApplication?.cargo_solicitado}</strong></li>
                  <li>• El estado de la postulación cambiará a <strong>"Contratado"</strong></li>
                </ul>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsHireModalOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleConfirmHire}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Registrar Contratación
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Modal de detalles de Postulación */}
        {selectedApplication && isApplicationDetailsOpen && (
          <ApplicationDetailsModal
            isOpen={isApplicationDetailsOpen}
            onClose={() => {
              setIsApplicationDetailsOpen(false);
              setSelectedApplication(null);
            }}
            application={selectedApplication}
          />
        )}

        {/* Modal de detalles de Entrevista */}
        {selectedInterview && isInterviewDetailsOpen && (
          <InterviewDetailsModal
            isOpen={isInterviewDetailsOpen}
            onClose={() => {
              setIsInterviewDetailsOpen(false);
              setSelectedInterview(null);
            }}
            interview={selectedInterview}
          />
        )}
      </motion.div>
    </Layout>
  );
}

