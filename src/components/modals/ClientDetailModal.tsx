import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useResponsive } from "@/hooks/useResponsive";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Building,
  Briefcase,
  Users,
  UserCheck,
  TrendingUp,
  Calendar,
  MapPin,
  Phone,
  Mail,
  AlertCircle,
  Loader2,
  DollarSign,
  BarChart3,
  MoreHorizontal,
  Target,
  Clock,
  CheckCircle,
  XCircle,
  User,
  FileText,
  PieChart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import { ApplicationStatusChanger } from "@/components/shared/ApplicationStatusChanger";
import { getApplicationStatusInfo } from "@/lib/constants";
import { formatCurrency } from "@/lib/currency-utils";

interface ClientDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: {
    id_cliente: number;
    empresa: string;
    contacto: string;
    email: string;
    telefono?: string;
    direccion?: string;
    descripcion?: string;
    fecha_registro: string;
  };
  initialTab?: string;
}

interface Vacancy {
  id_vacante: number;
  cargo_solicitado: string;
  ciudad: string;
  requisitos: string;
  salario: number;
  fecha_apertura: string;
  fecha_cierre: string;
  estado: 'Abierta' | 'Cerrada' | 'Pausada';
  created_at: string;
}

interface Application {
  id_postulacion: number;
  id_afiliado: number;
  nombre_completo: string;
  email: string;
  telefono: string;
  fecha_aplicacion: string;
  estado: 'Pendiente' | 'En Revisión' | 'Entrevistado' | 'Aprobado' | 'Rechazado';
  cargo_solicitado: string;
  id_vacante: number;
  notas?: string;
}

interface HiredCandidate {
  id_contratado?: number;
  id_afiliado: number;
  nombre_completo: string;
  email?: string;
  telefono?: string;
  cargo_contratado: string;
  fecha_contratacion: string;
  salario: number;
  tarifa_servicio?: number;
  monto_pagado?: number;
  vacante_id?: number;
}

interface ClientMetrics {
  totalVacancies: number;
  activeVacancies: number;
  inactiveVacancies: number;
  totalApplications: number;
  totalHired: number;
  conversionRate: number;
  averageHiringTime: number;
}

export function ClientDetailModal({ isOpen, onClose, client, initialTab = "overview" }: ClientDetailModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [hiredCandidates, setHiredCandidates] = useState<HiredCandidate[]>([]);
  const [metrics, setMetrics] = useState<ClientMetrics | null>(null);

  useEffect(() => {
    if (isOpen && client && client.id_cliente) {
      fetchClientData();
    }
  }, [isOpen, client]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const fetchClientData = async () => {
    try {
      setLoading(true);
      
      // Fetch vacancies
      const vacanciesRes = await apiClient.getClientVacancies(client.id_cliente);
      setVacancies(vacanciesRes.data || []);

      // Fetch applications
      const applicationsRes = await apiClient.getClientApplications(client.id_cliente);
      setApplications(applicationsRes.data || []);

      // Fetch hired candidates
      const hiredRes = await apiClient.getClientHiredCandidates(client.id_cliente);
      setHiredCandidates(hiredRes.data || []);

      // Calculate metrics
      const clientMetrics: ClientMetrics = {
        totalVacancies: vacanciesRes.data?.length || 0,
        activeVacancies: vacanciesRes.data?.filter((v: Vacancy) => v.estado === 'Abierta').length || 0,
        inactiveVacancies: vacanciesRes.data?.filter((v: Vacancy) => v.estado === 'Cerrada' || v.estado === 'Pausada').length || 0,
        totalApplications: applicationsRes.data?.length || 0,
        totalHired: hiredRes.data?.length || 0,
        conversionRate: applicationsRes.data?.length > 0 
          ? Math.round((hiredRes.data?.length || 0) / applicationsRes.data.length * 100)
          : 0,
        averageHiringTime: 0, // TODO: Calculate based on dates
      };
      
      setMetrics(clientMetrics);
    } catch (error) {
      console.error('Error fetching client data:', error);
      toast.error('Error al cargar los datos del cliente');
    } finally {
      setLoading(false);
    }
  };


  const getStatusBadge = (status: string) => {
    const statusInfo = getApplicationStatusInfo(status);
    return (
      <Badge className={cn("text-xs", statusInfo.color)}>
        {statusInfo.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // La función formatCurrency ahora se importa desde currency-utils

  if (!client || !client.id_cliente) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              Cliente no encontrado
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">No se pudo cargar la información del cliente.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building className="w-5 h-5" />
              <Skeleton className="h-6 w-48" />
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        size={isMobile ? "full" : isTablet ? "2xl" : "2xl"}
        fullscreen={isMobile}
        className="overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            {client.empresa}
          </DialogTitle>
          <DialogDescription>
            Información detallada del cliente y gestión de vacantes
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`w-full ${isMobile ? 'grid-cols-3 h-auto' : 'grid-cols-5'} ${isTablet ? 'grid-cols-4' : ''}`}>
            <TabsTrigger value="overview" className={isMobile ? 'text-xs px-2 py-2' : ''}>
              {isMobile ? 'Resumen' : 'Resumen'}
            </TabsTrigger>
            <TabsTrigger value="vacancies" className={isMobile ? 'text-xs px-2 py-2' : ''}>
              {isMobile ? 'Vacantes' : 'Vacantes'}
            </TabsTrigger>
            <TabsTrigger value="applications" className={isMobile ? 'text-xs px-2 py-2' : ''}>
              {isMobile ? 'Apps' : 'Postulaciones'}
            </TabsTrigger>
            <TabsTrigger value="hired" className={isMobile ? 'text-xs px-2 py-2' : ''}>
              {isMobile ? 'Hired' : 'Contratados'}
            </TabsTrigger>
            <TabsTrigger value="reports" className={isMobile ? 'text-xs px-2 py-2' : ''}>
              {isMobile ? 'Reports' : 'Reportes'}
            </TabsTrigger>
          </TabsList>

          {/* Tab: Overview */}
          <TabsContent value="overview" className="space-y-6">
            {/* Client Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Información del Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Empresa</label>
                    <p className="text-lg font-semibold">{client.empresa}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Contacto</label>
                    <p className="font-medium">{client.contacto}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{client.email}</span>
                  </div>
                  {client.telefono && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{client.telefono}</span>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  {client.direccion && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                      <span>{client.direccion}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Registrado: {formatDate(client.fecha_registro)}</span>
                  </div>
                  {client.descripcion && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Descripción</label>
                      <p className="text-sm">{client.descripcion}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Metrics Cards */}
            {metrics && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-2xl font-bold">{metrics.totalVacancies}</p>
                        <p className="text-sm text-muted-foreground">Total Vacantes</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold">{metrics.totalApplications}</p>
                        <p className="text-sm text-muted-foreground">Postulaciones</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="text-2xl font-bold">{metrics.totalHired}</p>
                        <p className="text-sm text-muted-foreground">Contratados</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-orange-600" />
                      <div>
                        <p className="text-2xl font-bold">{metrics.conversionRate}%</p>
                        <p className="text-sm text-muted-foreground">Conversión</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Tab: Vacancies */}
          <TabsContent value="vacancies" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Vacantes</h3>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-green-600 border-green-600">
                  {metrics?.activeVacancies} Abiertas
                </Badge>
                <Badge variant="outline" className="text-gray-600 border-gray-600">
                  {metrics?.inactiveVacancies} Cerradas/Pausadas
                </Badge>
              </div>
            </div>

            <div className="grid gap-4">
              {vacancies.map((vacancy) => (
                <Card key={vacancy.id_vacante}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-lg">{vacancy.cargo_solicitado}</h4>
                          {getStatusBadge(vacancy.estado)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{vacancy.requisitos}</p>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <span>📍 {vacancy.ciudad}</span>
                          <span>💰 {formatCurrency(vacancy.salario)}</span>
                          <span>📅 Abierta: {formatDate(vacancy.fecha_apertura)}</span>
                          {vacancy.fecha_cierre && (
                            <span>⏰ Cierre: {formatDate(vacancy.fecha_cierre)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Tab: Applications */}
          <TabsContent value="applications" className="space-y-4">
            <h3 className="text-lg font-semibold">Postulaciones ({applications.length})</h3>

            <div className="space-y-3">
              {applications.map((application) => (
                <Card key={application.id_postulacion}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold">{application.nombre_completo}</h4>
                          <Badge variant="secondary" className="text-xs font-mono">
                            ID: {application.id_afiliado}
                          </Badge>
                          {getStatusBadge(application.estado)}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <span>📧 {application.email}</span>
                          <span>📱 {application.telefono}</span>
                          <span>💼 {application.cargo_solicitado}</span>
                          <span>📅 {formatDate(application.fecha_aplicacion)}</span>
                        </div>
                        {application.notas && (
                          <p className="text-sm mt-2 p-2 bg-muted rounded">
                            <strong>Notas:</strong> {application.notas}
                          </p>
                        )}
                      </div>
                      
                      <ApplicationStatusChanger
                        application={{
                          id_postulacion: application.id_postulacion,
                          id_afiliado: application.id_afiliado,
                          id_vacante: application.id_vacante,
                          nombre_completo: application.nombre_completo,
                          cargo_solicitado: application.cargo_solicitado,
                          estado: application.estado,
                          cv_url: application.cv_url,
                          email: application.email,
                          telefono: application.telefono
                        }}
                        trigger={
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        }
                        onStatusChanged={fetchClientData}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Tab: Hired Candidates */}
          <TabsContent value="hired" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Candidatos Contratados</h3>
              <Badge variant="secondary" className="text-sm">
                {hiredCandidates.length} contratado{hiredCandidates.length !== 1 ? 's' : ''}
              </Badge>
            </div>

            {loading ? (
              <div className="grid gap-4">
                {[...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : hiredCandidates.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <UserCheck className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">
                    No hay candidatos contratados para este cliente aún.
                  </p>
                </CardContent>
              </Card>
            ) : (
            <div className="grid gap-4">
              {hiredCandidates.map((candidate) => (
                  <Card key={`${candidate.id_afiliado}-${candidate.id_contratado || candidate.vacante_id}`}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <UserCheck className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <h4 className="font-semibold text-lg">{candidate.nombre_completo}</h4>
                          <Badge variant="secondary" className="text-xs font-mono">
                            ID: {candidate.id_afiliado}
                          </Badge>
                          <Badge className="bg-green-100 text-green-800">
                            Contratado
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                            {candidate.email && (
                              <div className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                <span className="truncate">{candidate.email}</span>
                              </div>
                            )}
                            {candidate.telefono && (
                              <div className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                <span>{candidate.telefono}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Briefcase className="w-3 h-3" />
                              <span className="truncate">{candidate.cargo_contratado}</span>
                            </div>
                            {candidate.salario && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3" />
                                <span>{formatCurrency(candidate.salario)}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>Contratado: {formatDate(candidate.fecha_contratacion)}</span>
                            </div>
                            {candidate.tarifa_servicio && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3 text-blue-600" />
                                <span>Tarifa: {formatCurrency(candidate.tarifa_servicio)}</span>
                              </div>
                            )}
                          </div>
                          {candidate.monto_pagado !== undefined && candidate.tarifa_servicio && (
                            <div className="mt-2 flex items-center gap-2">
                              <Badge variant={candidate.monto_pagado >= candidate.tarifa_servicio ? "default" : "outline"} 
                                     className={candidate.monto_pagado >= candidate.tarifa_servicio ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                                {candidate.monto_pagado >= candidate.tarifa_servicio ? "Pagado" : "Pago Pendiente"}
                              </Badge>
                              {candidate.monto_pagado < candidate.tarifa_servicio && (
                                <span className="text-xs text-muted-foreground">
                                  Pendiente: {formatCurrency(candidate.tarifa_servicio - candidate.monto_pagado)}
                                </span>
                              )}
                        </div>
                          )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            )}
          </TabsContent>

          {/* Tab: Reports */}
          <TabsContent value="reports" className="space-y-6">
            <h3 className="text-lg font-semibold">Reportes y Métricas</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Conversion Rate Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Tasa de Conversión
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-600 mb-2">
                      {metrics?.conversionRate}%
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {metrics?.totalHired} de {metrics?.totalApplications} candidatos contratados
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Hiring Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Resumen de Actividad
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Vacantes Abiertas</span>
                    <Badge variant="outline" className="text-green-600">
                      {metrics?.activeVacancies}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Vacantes Cerradas/Pausadas</span>
                    <Badge variant="outline" className="text-gray-600">
                      {metrics?.inactiveVacancies}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Postulaciones Pendientes</span>
                    <Badge variant="outline" className="text-yellow-600">
                      {applications.filter(a => a.estado === 'Pendiente').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">En Entrevista</span>
                    <Badge variant="outline" className="text-purple-600">
                      {applications.filter(a => a.estado === 'Entrevistado').length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Métricas Detalladas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{metrics?.totalVacancies}</div>
                    <div className="text-sm text-blue-700">Total Vacantes</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{metrics?.totalApplications}</div>
                    <div className="text-sm text-green-700">Total Postulaciones</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{metrics?.totalHired}</div>
                    <div className="text-sm text-purple-700">Contrataciones</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{metrics?.conversionRate}%</div>
                    <div className="text-sm text-orange-700">Tasa Conversión</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
