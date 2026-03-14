import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { safeFormatDate } from "@/lib/date";

interface ClientDashboardModalProps {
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
}

interface ClientMetrics {
  totalVacancies: number;
  openVacancies: number;
  closedVacancies: number;
  totalApplications: number;
  hiredCandidates: number;
  conversionRate: number;
  averageHiringTime: number;
  totalRevenue?: number;
}

interface Vacancy {
  id_vacante: number;
  cargo_solicitado: string;
  ciudad: string;
  salario?: number;
  estado: string;
  fecha_apertura: string;
  fecha_cierre?: string;
  aplicaciones_count: number;
  contratados_count: number;
}

interface Application {
  id_postulacion: number;
  id_afiliado: number;
  nombre_completo: string;
  email?: string;
  telefono?: string;
  cargo_solicitado: string;
  fecha_aplicacion: string;
  estado: string;
}

interface HiredCandidate {
  id_contratado: number;
  id_afiliado: number;
  nombre_completo: string;
  cargo_solicitado: string;
  fecha_contratacion: string;
  salario_final: number;
}

export function ClientDashboardModal({ isOpen, onClose, client }: ClientDashboardModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [metrics, setMetrics] = useState<ClientMetrics | null>(null);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [hiredCandidates, setHiredCandidates] = useState<HiredCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && client) {
      loadClientData();
    }
  }, [isOpen, client]);

  const loadClientData = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      const token = sessionStorage.getItem("auth_token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Cargar métricas del cliente
      const metricsResponse = await fetch(`/api/clients/${client.id_cliente}/metrics`, {
        headers,
      });
      
      if (metricsResponse.ok) {
        const metricsData = await metricsResponse.json();
        setMetrics(metricsData);
      }

      // Cargar vacantes del cliente
      const vacanciesResponse = await fetch(`/api/vacancies?client_id=${client.id_cliente}`, {
        headers,
      });
      
      if (vacanciesResponse.ok) {
        const vacanciesData = await vacanciesResponse.json();
        // El endpoint retorna {data: [], pagination: {}}
        setVacancies(vacanciesData.data || vacanciesData);
      }

      // Cargar aplicaciones del cliente
      const applicationsResponse = await fetch(`/api/applications?client_id=${client.id_cliente}`, {
        headers,
      });
      
      if (applicationsResponse.ok) {
        const applicationsData = await applicationsResponse.json();
        setApplications(applicationsData);
      }

      // Cargar candidatos contratados
      const hiredResponse = await fetch(`/api/hired?client_id=${client.id_cliente}`, {
        headers,
      });
      
      if (hiredResponse.ok) {
        const hiredData = await hiredResponse.json();
        setHiredCandidates(hiredData);
      }

    } catch (error) {
      console.error("Error loading client data:", error);
      setError("Error al cargar los datos del cliente");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'abierta':
        return 'bg-green-100 text-green-800';
      case 'cerrada':
        return 'bg-red-100 text-red-800';
      case 'pausada':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getApplicationStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'recibida':
        return 'bg-blue-100 text-blue-800';
      case 'en revisión':
        return 'bg-yellow-100 text-yellow-800';
      case 'pre-seleccionado':
        return 'bg-purple-100 text-purple-800';
      case 'en entrevista':
        return 'bg-orange-100 text-orange-800';
      case 'contratado':
        return 'bg-green-100 text-green-800';
      case 'rechazado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { duration: 0.2, ease: "easeOut" as const }
    },
    exit: { 
      opacity: 0, 
      scale: 0.95, 
      y: 20,
      transition: { duration: 0.15, ease: "easeIn" as const }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl">
              <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                <Building className="w-6 h-6" />
              </div>
              Dashboard - {client?.empresa || 'Cliente'}
            </DialogTitle>
          </DialogHeader>|

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Resumen</TabsTrigger>
              <TabsTrigger value="vacancies">Vacantes</TabsTrigger>
              <TabsTrigger value="applications">Postulaciones</TabsTrigger>
              <TabsTrigger value="hired">Contratados</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Métricas principales */}
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[...Array(8)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-4 w-16 mb-2" />
                        <Skeleton className="h-8 w-12" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : metrics ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-muted-foreground">Total Vacantes</span>
                      </div>
                      <p className="text-2xl font-bold">{metrics.totalVacancies}</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-muted-foreground">Vacantes Abiertas</span>
                      </div>
                      <p className="text-2xl font-bold text-green-600">{metrics.openVacancies}</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-muted-foreground">Postulaciones</span>
                      </div>
                      <p className="text-2xl font-bold">{metrics.totalApplications}</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-muted-foreground">Contratados</span>
                      </div>
                      <p className="text-2xl font-bold">{metrics.hiredCandidates}</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-orange-600" />
                        <span className="text-sm text-muted-foreground">Tasa Conversión</span>
                      </div>
                      <p className="text-2xl font-bold">{metrics.conversionRate.toFixed(1)}%</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-muted-foreground">Tiempo Promedio</span>
                      </div>
                      <p className="text-2xl font-bold">{metrics.averageHiringTime} días</p>
                    </CardContent>
                  </Card>
                  
                  {metrics.totalRevenue && (
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-muted-foreground">Ingresos</span>
                        </div>
                        <p className="text-2xl font-bold">L. {(metrics.totalRevenue || 0).toLocaleString()}</p>
                      </CardContent>
                    </Card>
                  )}
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-muted-foreground">Cliente desde</span>
                      </div>
                      <p className="text-sm font-medium">{safeFormatDate(client?.fecha_registro)}</p>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {/* Información del cliente */}
              <Card>
                <CardHeader>
                  <CardTitle>Información del Cliente</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Empresa</label>
                        <p className="font-medium">{client?.empresa || 'No especificado'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Contacto Principal</label>
                        <p className="font-medium">{client?.contacto || 'No especificado'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Email</label>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <p>{client?.email || 'No especificado'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {client?.telefono && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Teléfono</label>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <p>{client?.telefono}</p>
                          </div>
                        </div>
                      )}
                      {client?.direccion && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Dirección</label>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <p>{client?.direccion}</p>
                          </div>
                        </div>
                      )}
                      {client?.descripcion && (
                        <div>
                          <label className="text-sm font-medium text-muted-foreground">Descripción</label>
                          <p className="text-sm">{client?.descripcion}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="vacancies" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Vacantes del Cliente</h3>
                <Badge variant="secondary">{vacancies.length} vacantes</Badge>
              </div>
              
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {vacancies.map((vacancy) => (
                    <Card key={vacancy.id_vacante}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{vacancy.cargo_solicitado}</h4>
                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                              <span>{vacancy.ciudad}</span>
                              {vacancy.salario && (
                                <span>L. {(vacancy.salario || 0).toLocaleString()}</span>
                              )}
                              <span>{vacancy.aplicaciones_count} aplicaciones</span>
                              <span>{vacancy.contratados_count} contratados</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(vacancy.estado)}>
                              {vacancy.estado}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="applications" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Postulaciones Recientes</h3>
                <Badge variant="secondary">{applications.length} postulaciones</Badge>
              </div>
              
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.slice(0, 10).map((application) => (
                    <Card key={application.id_postulacion}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{application.nombre_completo}</h4>
                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                              <span>{application.cargo_solicitado}</span>
                              <span>{safeFormatDate(application.fecha_aplicacion)}</span>
                              {application.email && <span>{application.email}</span>}
                            </div>
                          </div>
                          <Badge className={getApplicationStatusColor(application.estado)}>
                            {application.estado}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="hired" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Candidatos Contratados</h3>
                <Badge variant="secondary">{hiredCandidates.length} contratados</Badge>
              </div>
              
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {hiredCandidates.map((candidate) => (
                    <Card key={candidate.id_contratado}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{candidate.nombre_completo}</h4>
                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                              <span>{candidate.cargo_solicitado}</span>
                              <span>Contratado: {safeFormatDate(candidate.fecha_contratacion)}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">L. {(candidate.salario_final || 0).toLocaleString()}</p>
                            <Badge className="bg-green-100 text-green-800">Contratado</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end pt-4">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
