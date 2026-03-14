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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  CheckCircle,
  Calendar,
  Briefcase,
  UserCheck,
  DollarSign,
  Clock,
  AlertCircle,
  Building,
  User,
  Mail,
  Phone,
  CreditCard,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getApiUrl } from "@/config/environment";

interface HiredDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hiredData: {
    id_contratado: number;
    id_afiliado: number;
    id_vacante: number;
    nombre_completo: string;
    cargo_solicitado: string;
    empresa: string;
    salario_final: number;
    tarifa_servicio: number;
    monto_pagado: number;
    fecha_contratacion: string;
    email?: string;
    telefono?: string;
  };
}

interface TimelineEvent {
  type: 'application' | 'interview' | 'hired' | 'payment' | 'completed';
  title: string;
  date: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  amount?: number;
}

export function HiredDetailsModal({ isOpen, onClose, hiredData }: HiredDetailsModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [applicationData, setApplicationData] = useState<any>(null);
  const [interviewData, setInterviewData] = useState<any[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen && hiredData) {
      fetchTimelineData();
    }
  }, [isOpen, hiredData]);

  const fetchTimelineData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();

      // Buscar la postulación del candidato para esta vacante
      const applicationsResponse = await fetch(
        `${apiUrl}/api/applications?id_afiliado=${hiredData.id_afiliado}&id_vacante=${hiredData.id_vacante}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let application = null;
      if (applicationsResponse.ok) {
        const applicationsData = await applicationsResponse.json();
        application = Array.isArray(applicationsData) && applicationsData.length > 0 
          ? applicationsData[0] 
          : null;
        setApplicationData(application);
      }

      // Buscar entrevistas relacionadas a esta postulación
      let interviews: any[] = [];
      if (application && application.id_postulacion) {
        const interviewsResponse = await fetch(
          `${apiUrl}/api/interviews?id_postulacion=${application.id_postulacion}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (interviewsResponse.ok) {
          const interviewsData = await interviewsResponse.json();
          interviews = Array.isArray(interviewsData) ? interviewsData : [];
          setInterviewData(interviews);
        }
      }

      // Calcular pagos basados en los datos disponibles
      // Si hay monto_pagado, podemos inferir que hubo al menos un pago
      let payments: any[] = [];
      if (hiredData.monto_pagado > 0) {
        // Crear un registro de pago inferido basado en el monto total pagado
        payments.push({
          fecha_pago: hiredData.fecha_contratacion, // Usar fecha de contratación como referencia
          monto: hiredData.monto_pagado,
        });
      }
      setPaymentHistory(payments);

      // Construir el timeline
      const events: TimelineEvent[] = [];

      // 1. Postulación
      if (application) {
        events.push({
          type: 'application',
          title: 'Postulación',
          date: new Date(application.fecha_aplicacion).toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          description: `Se postuló a ${hiredData.cargo_solicitado} en ${hiredData.empresa}`,
          icon: <Briefcase className="w-5 h-5" />,
          color: 'bg-blue-500',
        });
      }

      // 2. Entrevistas
      interviews.forEach((interview, index) => {
        const fechaEntrevista = interview.fecha_hora || interview.interview_date;
        const tipoEntrevista = interview.tipo || 'presencial';
        const observaciones = interview.observaciones || interview.notes || '';
        
        events.push({
          type: 'interview',
          title: `Entrevista ${interviews.length > 1 ? `#${index + 1}` : ''}`,
          date: new Date(fechaEntrevista).toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          description: `Entrevista ${tipoEntrevista} con ${interview.entrevistador}${observaciones ? ` - ${observaciones}` : ''}`,
          icon: <Video className="w-5 h-5" />,
          color: 'bg-purple-500',
        });
      });

      // 3. Contratación
      events.push({
        type: 'hired',
        title: 'Contratación',
        date: new Date(hiredData.fecha_contratacion).toLocaleString('es-ES', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }),
        description: `Contratado con un salario de L. ${(hiredData.salario_final || 0).toLocaleString()}`,
        icon: <UserCheck className="w-5 h-5" />,
        color: 'bg-green-500',
      });

      // 4. Pagos (si hay monto pagado)
      if (hiredData.monto_pagado > 0) {
        payments.forEach((payment, index) => {
          events.push({
            type: 'payment',
            title: payments.length > 1 ? `Pago #${index + 1}` : 'Pago Registrado',
            date: new Date(payment.fecha_pago).toLocaleString('es-ES', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            }),
            description: `Se registró un pago de L. ${(payment.monto || 0).toLocaleString()}`,
            icon: <CreditCard className="w-5 h-5" />,
            color: 'bg-yellow-500',
            amount: payment.monto,
          });
        });
      }

      // 5. Estado del pago
      const isPaid = hiredData.monto_pagado >= hiredData.tarifa_servicio;
      if (isPaid) {
        events.push({
          type: 'completed',
          title: 'Pago Completado',
          date: new Date(hiredData.fecha_contratacion).toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }),
          description: `Se completó el pago de la tarifa de servicio (L. ${(hiredData.tarifa_servicio || 0).toLocaleString()})`,
          icon: <CheckCircle className="w-5 h-5" />,
          color: 'bg-emerald-500',
        });
      } else if (hiredData.monto_pagado > 0) {
        // Pago parcial
        const pendingAmount = hiredData.tarifa_servicio - hiredData.monto_pagado;
        events.push({
          type: 'payment',
          title: 'Pago Parcial',
          date: new Date().toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }),
          description: `Pendiente de pago: L. ${(pendingAmount || 0).toLocaleString()}`,
          icon: <Clock className="w-5 h-5" />,
          color: 'bg-orange-500',
        });
      }

      // Ordenar eventos por fecha
      events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setTimeline(events);
    } catch (error) {
      console.error("Error fetching timeline data:", error);
      setError("No se pudo cargar el historial de la contratación");
    } finally {
      setIsLoading(false);
    }
  };

  const pendingAmount = hiredData.tarifa_servicio - hiredData.monto_pagado;
  const isPaid = pendingAmount <= 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn("max-w-4xl max-h-[90vh] overflow-y-auto", isMobile && "max-w-[95vw]")}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-success" />
            Detalles de Contratación
          </DialogTitle>
          <DialogDescription>
            Historial completo del proceso de contratación
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información del Candidato */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                  <User className="w-8 h-8 text-success" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold text-foreground mb-1">
                    {hiredData.nombre_completo}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    ID: {hiredData.id_afiliado}
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{hiredData.cargo_solicitado}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Building className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{hiredData.empresa}</span>
                    </div>
                    
                    {hiredData.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{hiredData.email}</span>
                      </div>
                    )}
                    
                    {hiredData.telefono && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{hiredData.telefono}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información Financiera */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Salario</span>
                </div>
                <p className="text-2xl font-bold">L. {(hiredData.salario_final || 0).toLocaleString()}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Tarifa de Servicio</span>
                </div>
                <p className="text-2xl font-bold">L. {(hiredData.tarifa_servicio || 0).toLocaleString()}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  {isPaid ? (
                    <CheckCircle className="w-4 h-4 text-success" />
                  ) : (
                    <Clock className="w-4 h-4 text-warning" />
                  )}
                  <span className="text-sm text-muted-foreground">
                    {isPaid ? "Pagado" : "Pendiente"}
                  </span>
                </div>
                <p className={cn("text-2xl font-bold", isPaid ? "text-success" : "text-warning")}>
                  L. {isPaid ? (hiredData.monto_pagado || 0).toLocaleString() : (pendingAmount || 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Timeline */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Línea de Tiempo
            </h3>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : (
              <div className="relative">
                {/* Línea vertical */}
                <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border" />
                
                <div className="space-y-6">
                  {timeline.map((event, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative flex gap-4"
                    >
                      {/* Icono */}
                      <div
                        className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center text-white flex-shrink-0 z-10",
                          event.color
                        )}
                      >
                        {event.icon}
                      </div>
                      
                      {/* Contenido */}
                      <div className="flex-1 pb-6">
                        <Card className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h4 className="font-semibold text-foreground">{event.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                <Calendar className="w-3 h-3 mr-1" />
                                {event.date}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{event.description}</p>
                            {event.amount && (
                              <p className="text-sm font-semibold text-success mt-2">
                                Monto: L. {(event.amount || 0).toLocaleString()}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Estado del Pago */}
          {!isPaid && (
            <Card className="border-warning/50 bg-warning/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-warning mb-1">Pago Pendiente</h4>
                    <p className="text-sm text-muted-foreground">
                      Aún faltan L. {(pendingAmount || 0).toLocaleString()} por pagar de la tarifa de servicio.
                    </p>
                    {paymentHistory.length > 0 && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Se han registrado {paymentHistory.length} pago(s) por un total de L. {(hiredData.monto_pagado || 0).toLocaleString()}.
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Botones de Acción */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
