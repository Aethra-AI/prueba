import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Briefcase,
  MapPin,
  DollarSign,
  User,
  Building,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getApiUrl } from "@/config/environment";

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate?: {
    id_afiliado: number;
    nombre_completo: string;
    email?: string;
    telefono?: string;
    ciudad?: string;
  };
  vacancy?: {
    id_vacante: number;
    cargo_solicitado: string;
    ciudad: string;
    salario?: number;
    requisitos: string;
    empresa: string;
  };
  mode: "from-candidate" | "from-vacancy";
}

interface Vacancy {
  id_vacante?: number;
  id?: number;
  cargo_solicitado?: string;
  ciudad?: string;
  salario?: number;
  requisitos?: string;
  empresa?: string;
  estado?: string;
}

interface Candidate {
  id_afiliado?: number;
  id?: number;
  nombre_completo?: string;
  nombre?: string;
  email?: string;
  telefono?: string;
  ciudad?: string;
}

export function ApplicationModal({
  isOpen,
  onClose,
  candidate,
  vacancy,
  mode,
}: ApplicationModalProps) {
  const [showVacancySelector, setShowVacancySelector] = useState(false);
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [comments, setComments] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [duplicateWarning, setDuplicateWarning] = useState<{
    show: boolean;
    message: string;
  }>({ show: false, message: "" });
  const [forceSubmit, setForceSubmit] = useState(false);
  const [isUpdatingUI, setIsUpdatingUI] = useState(false);

  // Cargar datos según el modo
  useEffect(() => {
    if (isOpen) {
      setError("");
      setSuccess(false);
      setComments("");
      setDuplicateWarning({ show: false, message: "" });
      setForceSubmit(false);
      
      if (mode === "from-candidate" && candidate) {
        setSelectedCandidate(candidate);
        loadVacancies();
        // Limpiar la selección de vacante al abrir el modal
        setSelectedVacancy(null);
      } else if (mode === "from-vacancy" && vacancy) {
        setSelectedVacancy(vacancy);
        loadCandidates();
      }
    } else {
      // Limpiar estados al cerrar el modal
      setSelectedVacancy(null);
      setSelectedCandidate(null);
      setSearchTerm("");
    }
  }, [isOpen, mode, candidate, vacancy]);

  const loadVacancies = async () => {
    setIsLoading(true);
    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/api/vacancies?limit=500&estado=Abierta`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        // El endpoint devuelve { data: [], pagination: {} }
        const vacanciesData = data.data || data;
        // Ya vienen filtradas por estado "Abierta" desde el backend
        setVacancies(vacanciesData);
      } else {
        console.error("Error response:", response.status, response.statusText);
        setError("Error al cargar las vacantes");
      }
    } catch (error) {
      console.error("Error loading vacancies:", error);
      setError("Error al cargar las vacantes");
    } finally {
      setIsLoading(false);
    }
  };

  const loadCandidates = async () => {
    setIsLoading(true);
    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/api/candidates?limit=500`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        // El endpoint devuelve { success: true, data: [], pagination: {} }
        const candidatesData = data.data || data;
        setCandidates(candidatesData);
      } else {
        console.error("Error response:", response.status, response.statusText);
        setError("Error al cargar los candidatos");
      }
    } catch (error) {
      console.error("Error loading candidates:", error);
      setError("Error al cargar los candidatos");
    } finally {
      setIsLoading(false);
    }
  };

  // Verificar si existe postulación duplicada
  const checkDuplicate = async (): Promise<boolean> => {
    if (!selectedCandidate || !selectedVacancy) return false;

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();
      
      const id_afiliado = (selectedCandidate as any).id_afiliado || (selectedCandidate as any).id;
      const id_vacante = (selectedVacancy as any).id_vacante || (selectedVacancy as any).id;
      
      const response = await fetch(`${apiUrl}/api/applications?id_afiliado=${id_afiliado}&id_vacante=${id_vacante}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const applications = data || [];
        
        if (applications.length > 0) {
          const existingApp = applications[0];
          setDuplicateWarning({
            show: true,
            message: `Este candidato ya postuló a esta vacante el ${new Date(existingApp.fecha_aplicacion).toLocaleDateString()}. Estado actual: ${existingApp.estado}`
          });
          return true;
        }
      }
    } catch (error) {
      console.error("Error checking duplicate:", error);
    }
    
    return false;
  };

  const handleSubmit = async () => {
    if (!selectedCandidate || !selectedVacancy) {
      setError("Por favor selecciona un candidato y una vacante");
      return;
    }

    // Si no es un submit forzado, verificar duplicados
    if (!forceSubmit) {
      const isDuplicate = await checkDuplicate();
      if (isDuplicate) {
        return; // Mostrar warning y esperar confirmación del usuario
      }
    }

    setIsSubmitting(true);
    setError("");
    setDuplicateWarning({ show: false, message: "" });

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/api/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_afiliado: (selectedCandidate as any).id_afiliado || (selectedCandidate as any).id,
          id_vacante: (selectedVacancy as any).id_vacante || (selectedVacancy as any).id,
          comentarios: comments,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Actualizar la interfaz en tiempo real
        setIsUpdatingUI(true);
        
        // Disparar un evento personalizado para notificar a otros componentes
        const event = new CustomEvent('applicationSubmitted', {
          detail: {
            candidate: selectedCandidate,
            vacancy: selectedVacancy,
            application: result.data
          }
        });
        window.dispatchEvent(event);
        
        setSuccess(true);
        setTimeout(() => {
          onClose();
          // Resetear el estado después de cerrar
          setIsUpdatingUI(false);
        }, 2000);
      } else {
        setError(result.message || "Error al crear la postulación");
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      setError("Error al crear la postulación");
    } finally {
      setIsSubmitting(false);
      setForceSubmit(false);
    }
  };

  const handleForceSubmit = () => {
    setForceSubmit(true);
    setDuplicateWarning({ show: false, message: "" });
    handleSubmit();
  };

  const filteredVacancies = vacancies.filter((vacancy) =>
    (vacancy.cargo_solicitado || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (vacancy.empresa || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCandidates = candidates.filter((candidate) =>
    (candidate.nombre_completo || candidate.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Briefcase className="w-6 h-6 text-primary" />
            {mode === "from-candidate" ? "Postular Candidato" : "Postular a Vacante"}
          </DialogTitle>
        </DialogHeader>

        {success ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500" />
              <h3 className="text-xl font-semibold text-green-700">
                ¡Postulación Creada Exitosamente!
              </h3>
              <p className="text-muted-foreground text-center">
                La postulación ha sido enviada y el candidato recibirá una notificación.
              </p>
            </div>
        ) : (
          <div className="space-y-6">
              {/* Información del candidato seleccionado */}
              {selectedCandidate && (
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{selectedCandidate.nombre_completo}</h3>
                        {selectedCandidate.email && (
                          <p className="text-sm text-muted-foreground">{selectedCandidate.email}</p>
                        )}
                        {selectedCandidate.ciudad && (
                          <div className="flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{selectedCandidate.ciudad}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Información de la vacante seleccionada */}
              {selectedVacancy && !showVacancySelector && (
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Briefcase className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{selectedVacancy.cargo_solicitado}</h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Building className="w-3 h-3" />
                              <span>{selectedVacancy.empresa}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{selectedVacancy.ciudad}</span>
                            </div>
                            {selectedVacancy.salario && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3" />
                                <span>L. {(selectedVacancy.salario || 0).toLocaleString()}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant="secondary" className="whitespace-nowrap">
                          Abierta
                        </Badge>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setShowVacancySelector(true)}
                          className="text-xs h-7"
                        >
                          Cambiar vacante
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Selector de vacante (cuando se hace clic en Cambiar vacante) */}
              {showVacancySelector && (
                <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Seleccionar vacante</h4>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowVacancySelector(false)}
                      className="h-7 text-xs"
                    >
                      Cancelar
                    </Button>
                  </div>
                  <div>
                    <Input
                      placeholder="Buscar por cargo o empresa..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="mb-3"
                    />
                    
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {filteredVacancies.map((vacancy) => (
                        <div
                          key={vacancy.id_vacante || vacancy.id}
                          className={`p-3 rounded-md cursor-pointer transition-colors ${
                            (selectedVacancy?.id_vacante === vacancy.id_vacante || 
                             selectedVacancy?.id === vacancy.id) 
                              ? 'bg-primary/10 border border-primary/20' 
                              : 'hover:bg-muted/50'
                          }`}
                          onClick={() => {
                            setSelectedVacancy(vacancy);
                            setShowVacancySelector(false);
                          }}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{vacancy.cargo_solicitado}</p>
                              <div className="text-sm text-muted-foreground">
                                {vacancy.empresa} • {vacancy.ciudad}
                                {vacancy.salario && ` • L. ${vacancy.salario.toLocaleString()}`}
                              </div>
                            </div>
                            {(selectedVacancy?.id_vacante === vacancy.id_vacante || 
                              selectedVacancy?.id === vacancy.id) && (
                              <CheckCircle className="w-4 h-4 text-primary" />
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {filteredVacancies.length === 0 && (
                        <div className="text-center py-4 text-muted-foreground">
                          No se encontraron vacantes
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Selector de vacante (modo from-candidate) */}
              {mode === "from-candidate" && !selectedVacancy && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="vacancy-search">Buscar Vacante</Label>
                    <Input
                      id="vacancy-search"
                      placeholder="Buscar por cargo o empresa..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="ml-2">Cargando vacantes...</span>
                    </div>
                  ) : (
                    <div className="grid gap-3 max-h-60 overflow-y-auto">
                      {filteredVacancies.map((vacancy) => (
                        <Card
                          key={vacancy.id_vacante}
                          className={cn(
                            "cursor-pointer transition-all hover:shadow-md",
                            selectedVacancy?.id_vacante === vacancy.id_vacante && "ring-2 ring-primary"
                          )}
                          onClick={() => setSelectedVacancy(vacancy)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium">{vacancy.cargo_solicitado}</h4>
                                <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                  <span>{vacancy.empresa}</span>
                                  <span>{vacancy.ciudad}</span>
                                  {vacancy.salario && (
                                    <span>L. {(vacancy.salario || 0).toLocaleString()}</span>
                                  )}
                                </div>
                              </div>
                              <Badge variant="outline">{vacancy.estado}</Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Selector de candidato (modo from-vacancy) */}
              {mode === "from-vacancy" && !selectedCandidate && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="candidate-search">Buscar Candidato</Label>
                    <Input
                      id="candidate-search"
                      placeholder="Buscar por nombre..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="ml-2">Cargando candidatos...</span>
                    </div>
                  ) : (
                    <div className="grid gap-3 max-h-60 overflow-y-auto">
                      {filteredCandidates.map((candidate) => (
                        <Card
                          key={candidate.id_afiliado}
                          className={cn(
                            "cursor-pointer transition-all hover:shadow-md",
                            selectedCandidate?.id_afiliado === candidate.id_afiliado && "ring-2 ring-primary"
                          )}
                          onClick={() => setSelectedCandidate(candidate)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <h4 className="font-medium">{candidate.nombre_completo}</h4>
                                {candidate.email && (
                                  <p className="text-sm text-muted-foreground">{candidate.email}</p>
                                )}
                                {candidate.ciudad && (
                                  <p className="text-xs text-muted-foreground">{candidate.ciudad}</p>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Campo de observaciones */}
              {(selectedCandidate && selectedVacancy) && (
                <div className="space-y-2">
                  <Label htmlFor="comments">Observaciones (opcional)</Label>
                  <Textarea
                    id="comments"
                    placeholder="Agrega comentarios sobre esta postulación..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    rows={3}
                  />
                </div>
              )}

              {/* Duplicate warning */}
              {duplicateWarning.show && (
                <Alert className="bg-orange-50 border-orange-200">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-800">
                    <div className="space-y-2">
                      <p className="font-semibold">⚠️ Postulación Duplicada</p>
                      <p>{duplicateWarning.message}</p>
                      <p className="text-sm">¿Deseas crear una nueva postulación de todas formas?</p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Error message */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Botones de acción */}
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                {duplicateWarning.show ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setDuplicateWarning({ show: false, message: "" })}
                    >
                      Elegir Otro Candidato
                    </Button>
                    <Button
                      onClick={handleForceSubmit}
                      disabled={isSubmitting}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creando...
                        </>
                      ) : (
                        "Sí, Crear de Todas Formas"
                      )}
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={!selectedCandidate || !selectedVacancy || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creando...
                      </>
                    ) : (
                      "Crear Postulación"
                    )}
                  </Button>
                )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
