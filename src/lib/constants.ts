/**
 * Constantes centralizadas del CRM
 * Este archivo contiene todas las definiciones de estados y configuraciones
 * para mantener consistencia en toda la aplicación
 */

// ============================================
// ESTADOS DE POSTULACIONES
// ============================================
export const APPLICATION_STATUSES = [
  { 
    value: "Pendiente", 
    label: "Pendiente", 
    color: "bg-yellow-100 text-yellow-800",
    description: "La postulación está pendiente de revisión"
  },
  { 
    value: "En Revisión", 
    label: "En Revisión", 
    color: "bg-blue-100 text-blue-800",
    description: "La postulación está siendo revisada"
  },
  { 
    value: "Entrevista", 
    label: "Entrevista", 
    color: "bg-purple-100 text-purple-800",
    description: "El candidato tiene una entrevista programada",
    requiresModal: true
  },
  { 
    value: "Contratado", 
    label: "Contratado", 
    color: "bg-green-100 text-green-800",
    description: "El candidato ha sido contratado",
    requiresModal: true
  },
  { 
    value: "Rechazado", 
    label: "Rechazado", 
    color: "bg-red-100 text-red-800",
    description: "La postulación ha sido rechazada"
  },
] as const;

export type ApplicationStatusValue = typeof APPLICATION_STATUSES[number]['value'];

// ============================================
// TIPOS DE ENTREVISTA
// ============================================
export const INTERVIEW_TYPES = [
  { value: "presencial", label: "Presencial" },
  { value: "virtual", label: "Virtual" },
  { value: "telefonica", label: "Telefónica" },
] as const;

export type InterviewTypeValue = typeof INTERVIEW_TYPES[number]['value'];

// ============================================
// ESTADOS DE ENTREVISTAS
// ============================================
export const INTERVIEW_STATUSES = [
  { value: "scheduled", label: "Programada", color: "bg-blue-100 text-blue-800" },
  { value: "completed", label: "Completada", color: "bg-green-100 text-green-800" },
  { value: "cancelled", label: "Cancelada", color: "bg-red-100 text-red-800" },
  { value: "rescheduled", label: "Reprogramada", color: "bg-orange-100 text-orange-800" },
] as const;

export type InterviewStatusValue = typeof INTERVIEW_STATUSES[number]['value'];

// ============================================
// ESTADOS DE VACANTES
// ============================================
export const VACANCY_STATUSES = [
  { value: "Abierta", label: "Abierta", color: "bg-green-100 text-green-800" },
  { value: "Cerrada", label: "Cerrada", color: "bg-gray-100 text-gray-800" },
  { value: "Pausada", label: "Pausada", color: "bg-orange-100 text-orange-800" },
] as const;

export type VacancyStatusValue = typeof VACANCY_STATUSES[number]['value'];

// ============================================
// FUNCIONES HELPER
// ============================================

/**
 * Obtiene la información de un estado de postulación
 */
export function getApplicationStatusInfo(status: string) {
  return APPLICATION_STATUSES.find(s => s.value === status) || APPLICATION_STATUSES[0];
}

/**
 * Obtiene la información de un estado de entrevista
 */
export function getInterviewStatusInfo(status: string) {
  return INTERVIEW_STATUSES.find(s => s.value === status) || INTERVIEW_STATUSES[0];
}

/**
 * Obtiene la información de un estado de vacante
 */
export function getVacancyStatusInfo(status: string) {
  return VACANCY_STATUSES.find(s => s.value === status) || VACANCY_STATUSES[0];
}

/**
 * Verifica si un cambio de estado requiere abrir un modal
 */
export function statusChangeRequiresModal(newStatus: ApplicationStatusValue): boolean {
  const statusInfo = APPLICATION_STATUSES.find(s => s.value === newStatus);
  return statusInfo?.requiresModal || false;
}
