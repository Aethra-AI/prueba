import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useResponsive } from "@/hooks/useResponsive";
import { DynamicAvatar } from "@/components/ui/DynamicAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCandidateProfile, useUpdateCandidateScore, useAddCandidateInteraction } from "@/hooks/useApiQueries";
import { toast } from "@/hooks/use-toast";
import {
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  MessageSquare,
  Star,
  Download,
  Edit,
  MoreHorizontal,
  Save,
  Building,
} from "lucide-react";

interface CandidateProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    position: string;
    location: string;
    avatar?: string;
    status: "active" | "pending" | "hired" | "rejected";
    score: number;
    experience: string;
    skills: string[];
    appliedDate: string;
    lastContact: string;
    cv_url?: string;
  };
}

export function CandidateProfileModal({ isOpen, onClose, candidate }: CandidateProfileModalProps) {
  const { isMobile, isTablet } = useResponsive();
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditingScore, setIsEditingScore] = useState(false);
  const [newScore, setNewScore] = useState("");
  const [scoreReason, setScoreReason] = useState("");
  const [interactionType, setInteractionType] = useState("");
  const [interactionNotes, setInteractionNotes] = useState("");
  
  // Estados para edición de perfil
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedData, setEditedData] = useState({
    nombre_completo: "",
    email: "",
    telefono: "",
    ciudad: "",
    experiencia: "",
    grado_academico: "",
    observaciones: "",
    disponibilidad_rotativos: "",
    transporte_propio: "",
    estado: "",
    linkedin: "",
    portfolio: "",
    skills: "",
    cargo_solicitado: "",
    fuente_reclutamiento: "",
    fecha_nacimiento: "",
  });

  // Hooks para datos y mutaciones
  const { data: profileResponse, isLoading } = useCandidateProfile(candidate?.id || "");
  const candidateData = profileResponse;
  const updateScoreMutation = useUpdateCandidateScore();
  const addInteractionMutation = useAddCandidateInteraction();

  const candidateProfile = candidateData?.infoBasica || candidate;
  
  // Debug: Log de datos recibidos
  React.useEffect(() => {
    if (candidateData) {
      console.log('Datos del candidato recibidos:', candidateData);
      console.log('Postulaciones:', candidateData.postulaciones);
    }
  }, [candidateData]);
  
  // Inicializar datos editables cuando cambie el candidato
  React.useEffect(() => {
    if (candidateProfile) {
      setEditedData({
        nombre_completo: candidateProfile.nombre_completo || candidateProfile.name || "",
        email: candidateProfile.email || "",
        telefono: candidateProfile.telefono || candidateProfile.phone || "",
        ciudad: candidateProfile.ciudad || candidateProfile.location || "",
        experiencia: candidateProfile.experiencia || candidateProfile.experience || "",
        grado_academico: candidateProfile.grado_academico || "",
        observaciones: candidateProfile.observaciones || candidateProfile.comentarios || "",
        disponibilidad_rotativos: candidateProfile.disponibilidad_rotativos || candidateProfile.disponibilidad || "",
        transporte_propio: candidateProfile.transporte_propio || "",
        estado: candidateProfile.estado || candidateProfile.status || "",
        linkedin: candidateProfile.linkedin || "",
        portfolio: candidateProfile.portfolio || "",
        skills: candidateProfile.skills ? (Array.isArray(candidateProfile.skills) ? candidateProfile.skills.join(', ') : candidateProfile.skills) : "",
        cargo_solicitado: candidateProfile.cargo_solicitado || "",
        fuente_reclutamiento: candidateProfile.fuente_reclutamiento || "",
        fecha_nacimiento: candidateProfile.fecha_nacimiento || "",
      });
    }
  }, [candidateProfile]);

  const handleEditProfile = () => {
    setActiveTab("edit");
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setActiveTab("overview");
    // Restaurar datos originales
    if (candidateProfile) {
      setEditedData({
        nombre_completo: candidateProfile.nombre_completo || candidateProfile.name || "",
        email: candidateProfile.email || "",
        telefono: candidateProfile.telefono || candidateProfile.phone || "",
        ciudad: candidateProfile.ciudad || candidateProfile.location || "",
        experiencia: candidateProfile.experiencia || candidateProfile.experience || "",
        grado_academico: candidateProfile.grado_academico || "",
        observaciones: candidateProfile.observaciones || candidateProfile.comentarios || "",
        disponibilidad_rotativos: candidateProfile.disponibilidad_rotativos || candidateProfile.disponibilidad || "",
        transporte_propio: candidateProfile.transporte_propio || "",
        estado: candidateProfile.estado || candidateProfile.status || "",
        linkedin: candidateProfile.linkedin || "",
        portfolio: candidateProfile.portfolio || "",
        skills: candidateProfile.skills ? (Array.isArray(candidateProfile.skills) ? candidateProfile.skills.join(', ') : candidateProfile.skills) : "",
        cargo_solicitado: candidateProfile.cargo_solicitado || "",
        fuente_reclutamiento: candidateProfile.fuente_reclutamiento || "",
        fecha_nacimiento: candidateProfile.fecha_nacimiento || "",
      });
    }
  };

  const handleSaveProfile = async () => {
    if (!candidateProfile?.id_afiliado) return;

    // Validación básica
    if (!editedData.nombre_completo.trim()) {
      toast({
        title: "Error de validación",
        description: "El nombre completo es requerido",
        variant: "destructive",
      });
      return;
    }

    if (!editedData.email.trim()) {
      toast({
        title: "Error de validación",
        description: "El email es requerido",
        variant: "destructive",
      });
      return;
    }

    // Validación de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editedData.email)) {
      toast({
        title: "Error de validación",
        description: "Por favor ingresa un email válido",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { getApiUrl } = await import('@/config/api');
      const baseURL = getApiUrl();
      
      // Preparar datos para envío, convirtiendo campos booleanos y fechas
      const dataToSend = {
        ...editedData,
        disponibilidad_rotativos: editedData.disponibilidad_rotativos === 'true' || editedData.disponibilidad_rotativos === true ? 1 : 0,
        transporte_propio: editedData.transporte_propio === 'true' || editedData.transporte_propio === true ? 1 : 0,
        fecha_nacimiento: editedData.fecha_nacimiento && editedData.fecha_nacimiento.trim() !== '' ? editedData.fecha_nacimiento : null,
      };
      
      const response = await fetch(`${baseURL}/api/candidate/profile/${candidateProfile.id_afiliado}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        toast({
          title: "Perfil actualizado",
          description: "La información del candidato se ha actualizado correctamente.",
        });
        setIsEditingProfile(false);
        setActiveTab("overview");
        // Refrescar datos del perfil usando React Query
        if (candidate?.id) {
          // Invalidar la query para refrescar los datos
          window.dispatchEvent(new CustomEvent('refresh-candidate-profile', { 
            detail: { candidateId: candidate.id } 
          }));
        }
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Error al actualizar el perfil",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Error al actualizar el perfil",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateScore = async () => {
    if (!candidateProfile?.id_afiliado || !newScore) return;

    try {
      await updateScoreMutation.mutateAsync({
        id: candidateProfile.id_afiliado,
        score: parseInt(newScore),
        reason: scoreReason,
      });
      setIsEditingScore(false);
      setNewScore("");
      setScoreReason("");
    } catch (error) {
      console.error("Error updating score:", error);
    }
  };

  const handleAddInteraction = async () => {
    if (!candidateProfile?.id_afiliado || !interactionType || !interactionNotes) return;

    try {
      await addInteractionMutation.mutateAsync({
        id: candidateProfile.id_afiliado,
        interaction: {
          tipo: interactionType,
          notas: interactionNotes,
        },
      });
      setInteractionType("");
      setInteractionNotes("");
      toast({
        title: "Interacción agregada",
        description: "La interacción se ha registrado correctamente.",
      });
    } catch (error) {
      console.error("Error adding interaction:", error);
    }
  };

  const handleDownloadCV = () => {
    const cvUrl = candidateProfile?.cv_url || candidateProfile?.cvUrl;
    if (!cvUrl) {
      toast({
        title: "CV no disponible",
        description: "No hay un CV asociado a este candidato.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Intentar abrir en nueva pestaña para visualización
      window.open(cvUrl, '_blank');
    } catch (error) {
      // Si falla, intentar descarga directa
      const link = document.createElement('a');
      link.href = cvUrl;
      link.download = `CV_${candidateProfile?.nombre_completo || 'candidato'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Descargando CV",
        description: "El CV se está descargando...",
      });
    }
  };

  if (!candidate) return null;

  const statusColors = {
    active: "bg-success text-success-foreground",
    pending: "bg-warning text-warning-foreground",
    hired: "bg-primary text-primary-foreground",
    rejected: "bg-destructive text-destructive-foreground",
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent 
            size={isMobile ? "full" : isTablet ? "xl" : "xl"}
            fullscreen={isMobile}
            className="overflow-hidden max-h-[95vh]"
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="flex flex-col h-full"
            >
              {/* Header */}
              <DialogHeader className={`${isMobile ? 'p-4 pb-2' : 'p-6 pb-0'}`}>
                <div className={`flex items-start justify-between ${isMobile ? 'flex-col gap-4' : ''}`}>
                  <div className={`flex items-center gap-4 ${isMobile ? 'w-full' : ''}`}>
                    <DynamicAvatar 
                      name={candidate.name}
                      email={candidate.email}
                      src={candidate.avatar}
                      size={isMobile ? "md" : "lg"}
                      className={isMobile ? "w-12 h-12" : "w-16 h-16"}
                    />
                    
                    <div className={isMobile ? 'flex-1' : ''}>
                      <DialogTitle className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-foreground`}>
                        {candidate.name}
                      </DialogTitle>
                      <p className={`${isMobile ? 'text-base' : 'text-lg'} text-muted-foreground`}>{candidate.position}</p>
                      <div className={`flex items-center gap-3 mt-2 ${isMobile ? 'flex-wrap' : ''}`}>
                        <Badge className={statusColors[candidate.status]}>
                          {candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1)}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-warning fill-warning" />
                          <span className="text-sm font-medium">{candidate.score}/100</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleDownloadCV}
                      disabled={!candidateProfile?.cv_url && !candidateProfile?.cvUrl}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {(candidateProfile?.cv_url || candidateProfile?.cvUrl) ? 'Ver CV' : 'Sin CV'}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleEditProfile}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </DialogHeader>

              {/* Content */}
              <div className={`flex-1 ${isMobile ? 'p-4' : 'p-6'} overflow-y-auto max-h-[calc(95vh-200px)]`}>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className={`w-full ${isMobile ? 'grid-cols-4 h-auto' : 'grid-cols-6'} ${isTablet ? 'grid-cols-5' : ''}`}>
                    <TabsTrigger value="overview" className={isMobile ? 'text-xs px-2 py-2' : ''}>
                      {isMobile ? 'Resumen' : 'Resumen'}
                    </TabsTrigger>
                    <TabsTrigger value="experience" className={isMobile ? 'text-xs px-2 py-2' : ''}>
                      {isMobile ? 'Exp.' : 'Experiencia'}
                    </TabsTrigger>
                    <TabsTrigger value="applications" className={isMobile ? 'text-xs px-2 py-2' : ''}>
                      {isMobile ? 'Apps' : 'Aplicaciones'}
                    </TabsTrigger>
                    <TabsTrigger value="conversations" className={isMobile ? 'text-xs px-2 py-2' : ''}>
                      {isMobile ? 'Chat' : 'Conversaciones'}
                    </TabsTrigger>
                    <TabsTrigger value="edit" className={isMobile ? 'text-xs px-2 py-2' : ''}>
                      {isMobile ? 'Edit' : 'Editar'}
                    </TabsTrigger>
                    <TabsTrigger value="timeline" className={isMobile ? 'text-xs px-2 py-2' : ''}>
                      {isMobile ? 'Time' : 'Timeline'}
                    </TabsTrigger>
                  </TabsList>

                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-6"
                  >
                    <TabsContent value="overview" className="space-y-6">
                      <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-1 lg:grid-cols-2' : 'md:grid-cols-2'}`}>
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Información de Contacto</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center gap-3">
                              <Mail className="w-5 h-5 text-muted-foreground" />
                              <span className="text-sm">{candidate.email}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <Phone className="w-5 h-5 text-muted-foreground" />
                              <span className="text-sm">{candidate.phone}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <MapPin className="w-5 h-5 text-muted-foreground" />
                              <span className="text-sm">{candidate.location}</span>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Detalles del Proceso</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center gap-3">
                              <Calendar className="w-5 h-5 text-muted-foreground" />
                              <div>
                                <p className="text-sm font-medium">Fecha de Aplicación</p>
                                <p className="text-sm text-muted-foreground">{candidate.appliedDate}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <MessageSquare className="w-5 h-5 text-muted-foreground" />
                              <div>
                                <p className="text-sm font-medium">Último Contacto</p>
                                <p className="text-sm text-muted-foreground">{candidate.lastContact}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Habilidades</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-2">
                            {candidate.skills.map((skill, index) => (
                              <motion.div
                                key={skill}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                              >
                                <Badge variant="secondary" className="bg-primary/10 text-primary">
                                  {skill}
                                </Badge>
                              </motion.div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="experience">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Experiencia Profesional</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div>
                              <p className="text-sm font-medium mb-2">Experiencia:</p>
                          <p className="text-muted-foreground">{candidate.experience}</p>
                            </div>
                            {candidateProfile?.grado_academico && (
                              <div>
                                <p className="text-sm font-medium mb-2">Grado Académico:</p>
                                <p className="text-muted-foreground">{candidateProfile.grado_academico}</p>
                              </div>
                            )}
                            {candidateProfile?.observaciones && (
                              <div>
                                <p className="text-sm font-medium mb-2">Observaciones:</p>
                                <p className="text-muted-foreground">{candidateProfile.observaciones}</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="applications">
                      <div className="space-y-6">
                        {/* Estadísticas de aplicaciones */}
                        {candidateData?.postulaciones && candidateData.postulaciones.length > 0 && (
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-lg">Estadísticas de Aplicaciones</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-blue-600">{candidateData.postulaciones.length}</div>
                                  <div className="text-sm text-muted-foreground">Total</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-green-600">{candidateData.postulaciones.filter((p: any) => p.estado === 'Contratado').length}</div>
                                  <div className="text-sm text-muted-foreground">Contratado</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-purple-600">{candidateData.postulaciones.filter((p: any) => p.estado === 'Entrevista').length}</div>
                                  <div className="text-sm text-muted-foreground">Entrevista</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-blue-600">{candidateData.postulaciones.filter((p: any) => p.estado === 'En Revisión').length}</div>
                                  <div className="text-sm text-muted-foreground">En Revisión</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-2xl font-bold text-red-600">{candidateData.postulaciones.filter((p: any) => p.estado === 'Rechazado').length}</div>
                                  <div className="text-sm text-muted-foreground">Rechazado</div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Lista de aplicaciones */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Historial de Aplicaciones</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {candidateData?.postulaciones && candidateData.postulaciones.length > 0 ? (
                              <div className="space-y-4">
                                {candidateData.postulaciones.map((application: any, index: number) => (
                                  <div key={application.id_postulacion} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                          <div className="font-semibold">{application.cargo_solicitado}</div>
                                          <Badge variant="outline" className={
                                            application.estado === 'Contratado' ? 'bg-green-100 text-green-800' :
                                            application.estado === 'Entrevista' ? 'bg-purple-100 text-purple-800' :
                                            application.estado === 'En Revisión' ? 'bg-blue-100 text-blue-800' :
                                            application.estado === 'Rechazado' ? 'bg-red-100 text-red-800' :
                                            'bg-gray-100 text-gray-800'
                                          }>
                                            {application.estado}
                                          </Badge>
                                        </div>
                                        <div className="text-sm text-muted-foreground mb-2">
                                          <div className="flex items-center gap-4">
                                            <span className="flex items-center gap-1">
                                              <Building className="w-4 h-4" />
                                              {application.empresa}
                                            </span>
                                            <span className="flex items-center gap-1">
                                              <Calendar className="w-4 h-4" />
                                              {new Date(application.fecha_aplicacion).toLocaleDateString()}
                                            </span>
                                          </div>
                                        </div>
                                        {application.comentarios && (
                                          <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                                            <strong>Comentarios:</strong> {application.comentarios}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8 text-muted-foreground">
                                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <p>No hay aplicaciones registradas</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    </TabsContent>

                    <TabsContent value="conversations">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Historial de Conversaciones</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground">No hay conversaciones registradas aún.</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="edit">
                      <div className="space-y-6">
                        <Card>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg">Editar Información del Candidato</CardTitle>
                              <div className="flex gap-2">
                                <Button 
                                  onClick={handleSaveProfile}
                                  disabled={isSaving}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <Save className="w-4 h-4 mr-1" />
                                  {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                                </Button>
                                <Button 
                                  variant="outline"
                                  onClick={handleCancelEdit}
                                  disabled={isSaving}
                                >
                                  Cancelar
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-6">
                            {/* Información Personal */}
                            <div className="space-y-4">
                              <h3 className="text-md font-semibold text-foreground border-b pb-2">Información Personal</h3>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                  <Label htmlFor="nombre_completo">Nombre Completo *</Label>
                                  <Input
                                    id="nombre_completo"
                                    value={editedData.nombre_completo}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, nombre_completo: e.target.value }))}
                                    placeholder="Nombre completo del candidato"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="email">Email *</Label>
                                  <Input
                                    id="email"
                                    type="email"
                                    value={editedData.email}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, email: e.target.value }))}
                                    placeholder="correo@ejemplo.com"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="telefono">Teléfono</Label>
                                  <Input
                                    id="telefono"
                                    value={editedData.telefono}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, telefono: e.target.value }))}
                                    placeholder="Número de teléfono"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="ciudad">Ciudad</Label>
                                  <Input
                                    id="ciudad"
                                    value={editedData.ciudad}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, ciudad: e.target.value }))}
                                    placeholder="Ciudad de residencia"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Información Profesional */}
                            <div className="space-y-4">
                              <h3 className="text-md font-semibold text-foreground border-b pb-2">Información Profesional</h3>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                  <Label htmlFor="grado_academico">Grado Académico</Label>
                                  <Input
                                    id="grado_academico"
                                    value={editedData.grado_academico}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, grado_academico: e.target.value }))}
                                    placeholder="Grado académico del candidato"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="estado">Estado</Label>
                                  <Select value={editedData.estado} onValueChange={(value) => setEditedData(prev => ({ ...prev, estado: value }))}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Seleccionar estado" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="active">Activo</SelectItem>
                                      <SelectItem value="pending">Pendiente</SelectItem>
                                      <SelectItem value="hired">Contratado</SelectItem>
                                      <SelectItem value="rejected">Rechazado</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="experiencia">Experiencia Profesional</Label>
                                <Textarea
                                  id="experiencia"
                                  value={editedData.experiencia}
                                  onChange={(e) => setEditedData(prev => ({ ...prev, experiencia: e.target.value }))}
                                  placeholder="Describe la experiencia profesional del candidato"
                                  rows={4}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="skills">Habilidades</Label>
                                <Textarea
                                  id="skills"
                                  value={editedData.skills}
                                  onChange={(e) => setEditedData(prev => ({ ...prev, skills: e.target.value }))}
                                  placeholder="Separa las habilidades con comas (ej: React, Node.js, Python)"
                                  rows={2}
                                />
                              </div>
                            </div>

                            {/* Información Profesional Adicional */}
                            <div className="space-y-4">
                              <h3 className="text-md font-semibold text-foreground border-b pb-2">Información Profesional Adicional</h3>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                  <Label htmlFor="cargo_solicitado">Cargo Solicitado</Label>
                                  <Input
                                    id="cargo_solicitado"
                                    value={editedData.cargo_solicitado}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, cargo_solicitado: e.target.value }))}
                                    placeholder="Cargo o posición deseada"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="fuente_reclutamiento">Fuente de Reclutamiento</Label>
                                  <Input
                                    id="fuente_reclutamiento"
                                    value={editedData.fuente_reclutamiento}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, fuente_reclutamiento: e.target.value }))}
                                    placeholder="LinkedIn, Indeed, Referencia, etc."
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="fecha_nacimiento">Fecha de Nacimiento</Label>
                                <Input
                                  id="fecha_nacimiento"
                                  type="date"
                                  value={editedData.fecha_nacimiento}
                                  onChange={(e) => setEditedData(prev => ({ ...prev, fecha_nacimiento: e.target.value }))}
                                />
                              </div>
                            </div>

                            {/* Información Adicional */}
                            <div className="space-y-4">
                              <h3 className="text-md font-semibold text-foreground border-b pb-2">Información Adicional</h3>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                  <Label htmlFor="disponibilidad_rotativos">Disponibilidad Rotativos</Label>
                                  <Select value={editedData.disponibilidad_rotativos} onValueChange={(value) => setEditedData(prev => ({ ...prev, disponibilidad_rotativos: value }))}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Seleccionar disponibilidad" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="si">Sí</SelectItem>
                                      <SelectItem value="no">No</SelectItem>
                                      <SelectItem value="parcial">Parcial</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="transporte_propio">Transporte Propio</Label>
                                  <Select value={editedData.transporte_propio} onValueChange={(value) => setEditedData(prev => ({ ...prev, transporte_propio: value }))}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Seleccionar transporte" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="si">Sí</SelectItem>
                                      <SelectItem value="no">No</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                  <Label htmlFor="linkedin">LinkedIn</Label>
                                  <Input
                                    id="linkedin"
                                    value={editedData.linkedin}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, linkedin: e.target.value }))}
                                    placeholder="URL del perfil de LinkedIn"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="portfolio">Portfolio</Label>
                                  <Input
                                    id="portfolio"
                                    value={editedData.portfolio}
                                    onChange={(e) => setEditedData(prev => ({ ...prev, portfolio: e.target.value }))}
                                    placeholder="URL del portfolio"
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="observaciones">Observaciones</Label>
                                <Textarea
                                  id="observaciones"
                                  value={editedData.observaciones}
                                  onChange={(e) => setEditedData(prev => ({ ...prev, observaciones: e.target.value }))}
                                  placeholder="Observaciones adicionales sobre el candidato"
                                  rows={3}
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </TabsContent>

                    <TabsContent value="timeline">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Timeline del Proceso</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground">Timeline del proceso de selección.</p>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </motion.div>
                </Tabs>
              </div>
            </motion.div>
          </DialogContent>
        </Dialog>
      )}
    </AnimatePresence>
  );
}