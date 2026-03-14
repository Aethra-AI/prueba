/**
 * Componente centralizado para cambiar el estado de una postulación
 * Este componente maneja toda la lógica de cambio de estado, incluyendo:
 * - Mostrar modales cuando se requiera (Entrevista, Contratado)
 * - Actualizar el estado en la base de datos
 * - Mantener consistencia en toda la aplicación
 */

import { useState } from "react";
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
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MoreHorizontal, Trash2, Eye } from "lucide-react";
import { APPLICATION_STATUSES, INTERVIEW_TYPES, statusChangeRequiresModal } from "@/lib/constants";
import { useUpdateApplicationStatus, useCreateInterview, useDeleteHired, useDeleteApplication } from "@/hooks/useApiQueries";
import { toast } from "@/hooks/use-toast";
import { getApiUrl } from "@/config/environment";

interface ApplicationStatusChangerProps {
  application: {
    id_postulacion: number | string;
    id_afiliado: number;
    id_vacante: number;
    nombre_completo: string;
    cargo_solicitado?: string;
    estado: string;
    cv_url?: string;
    email?: string;
    telefono?: string;
  };
  trigger?: React.ReactNode;
  align?: "start" | "center" | "end";
  onStatusChanged?: () => void;
  additionalMenuItems?: React.ReactNode;
}

export function ApplicationStatusChanger({ 
  application, 
  trigger,
  align = "end",
  onStatusChanged,
  additionalMenuItems
}: ApplicationStatusChangerProps) {
  const [isScheduleInterviewModalOpen, setIsScheduleInterviewModalOpen] = useState(false);
  const [isHireModalOpen, setIsHireModalOpen] = useState(false);
  
  const [scheduleInterviewData, setScheduleInterviewData] = useState({
    interview_date: "",
    interview_time: "",
    tipo: "presencial",
    interviewer: "",
    notes: "",
  });

  const [hireData, setHireData] = useState({
    salario_final: "",
    tarifa_servicio: "",
  });

  const updateApplicationStatusMutation = useUpdateApplicationStatus();
  const createInterviewMutation = useCreateInterview();
  const deleteHiredMutation = useDeleteHired();
  const deleteApplicationMutation = useDeleteApplication();

  // Función para eliminar contratación si el estado anterior era "Contratado"
  const deleteHiredIfExists = async () => {
    if (application.estado === "Contratado") {
      try {
        const token = sessionStorage.getItem("auth_token");
        const apiUrl = getApiUrl();
        
        // Buscar el registro de contratación
        const response = await fetch(`${apiUrl}/api/hired?id_afiliado=${application.id_afiliado}&id_vacante=${application.id_vacante}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const hired = await response.json();
          // El backend devuelve array directo
          const hiredRecords = Array.isArray(hired) ? hired : [];
          
          if (hiredRecords.length > 0) {
            const hiredRecord = hiredRecords[0];
            await deleteHiredMutation.mutateAsync(hiredRecord.id_contratado.toString());
            console.log(`✅ Contratación eliminada automáticamente: ID ${hiredRecord.id_contratado}`);
          }
        }
      } catch (error) {
        console.error("Error eliminando contratación:", error);
      }
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    // Si el nuevo estado requiere un modal, abrirlo
    if (newStatus === "Entrevista") {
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

    if (newStatus === "Contratado") {
      setHireData({
        salario_final: "",
        tarifa_servicio: "",
      });
      setIsHireModalOpen(true);
      return;
    }

    // Para otros estados, cambiar directamente
    try {
      // Si el estado anterior era "Contratado", eliminar la contratación primero
      if (application.estado === "Contratado") {
        await deleteHiredIfExists();
      }

      await updateApplicationStatusMutation.mutateAsync({ 
        id: application.id_postulacion.toString(), 
        status: newStatus 
      });
      onStatusChanged?.();
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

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
      
      await createInterviewMutation.mutateAsync({
        id_postulacion: Number(application.id_postulacion),
        fecha_hora,
        tipo: scheduleInterviewData.tipo,
        entrevistador: scheduleInterviewData.interviewer,
        notas: scheduleInterviewData.notes,
      });

      await updateApplicationStatusMutation.mutateAsync({ 
        id: application.id_postulacion.toString(), 
        status: "Entrevista" 
      });

      onStatusChanged?.();
      setIsScheduleInterviewModalOpen(false);
    } catch (error) {
      console.error("Error scheduling interview:", error);
    }
  };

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
      
      const response = await fetch(`${apiUrl}/api/hired`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_afiliado: application.id_afiliado,
          id_vacante: application.id_vacante,
          salario_final: parseFloat(hireData.salario_final),
          tarifa_servicio: hireData.tarifa_servicio ? parseFloat(hireData.tarifa_servicio) : 0,
        }),
      });

      if (!response.ok) {
        throw new Error("Error al registrar la contratación");
      }

      await updateApplicationStatusMutation.mutateAsync({ 
        id: application.id_postulacion.toString(), 
        status: "Contratado" 
      });

      toast({
        title: "Candidato contratado",
        description: "La contratación se ha registrado correctamente",
      });

      onStatusChanged?.();
      setIsHireModalOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo registrar la contratación",
        variant: "destructive",
      });
      console.error("Error hiring candidate:", error);
    }
  };

  const handleDeleteApplication = async () => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta postulación? Esta acción no se puede deshacer y eliminará también las entrevistas asociadas.")) {
      return;
    }

    try {
      // Si está contratado, eliminar la contratación primero
      if (application.estado === "Contratado") {
        await deleteHiredIfExists();
      }

      await deleteApplicationMutation.mutateAsync(application.id_postulacion.toString());
      onStatusChanged?.();
    } catch (error) {
      console.error("Error deleting application:", error);
    }
  };

  const handleViewCV = () => {
    if (application.cv_url) {
      // Abrir el CV en una nueva pestaña
      window.open(application.cv_url, '_blank');
    } else {
      toast({
        title: "CV no disponible",
        description: "Este candidato no tiene un CV cargado en el sistema.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger || (
            <Button size="sm" variant="outline">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align}>
          {additionalMenuItems}
          
          {/* Botón para ver CV */}
          <DropdownMenuItem
            onClick={handleViewCV}
            disabled={!application.cv_url}
          >
            <Eye className="w-4 h-4 mr-2" />
            {application.cv_url ? "Ver CV" : "Sin CV"}
          </DropdownMenuItem>
          
          {/* Separador visual */}
          <div className="border-t my-1" />
          
          {APPLICATION_STATUSES.map((status) => (
            <DropdownMenuItem
              key={status.value}
              onClick={() => handleStatusChange(status.value)}
              disabled={application.estado === status.value}
            >
              {status.label}
            </DropdownMenuItem>
          ))}
          
          {/* Separador visual */}
          <div className="border-t my-1" />
          
          <DropdownMenuItem
            onClick={handleDeleteApplication}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Eliminar Postulación
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modal para programar entrevista */}
      <Dialog open={isScheduleInterviewModalOpen} onOpenChange={setIsScheduleInterviewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Programar Entrevista</DialogTitle>
            <DialogDescription>
              Candidato: <strong>{application.nombre_completo}</strong>
              {application.cargo_solicitado && (
                <> - Vacante: <strong>{application.cargo_solicitado}</strong></>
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
              Candidato: <strong>{application.nombre_completo}</strong>
              {application.cargo_solicitado && (
                <> - Vacante: <strong>{application.cargo_solicitado}</strong></>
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
                <li>• Se asociará con el candidato: <strong>{application.nombre_completo}</strong></li>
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
    </>
  );
}
