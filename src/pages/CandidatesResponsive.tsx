import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { CandidateProfileModal } from "@/components/modals/CandidateProfileModal";
import { ApplicationModal } from "@/components/modals/ApplicationModal";
import { CVUploadModal } from "@/components/modals/CVUploadModal";
import { OCIUploadModal } from "@/components/modals/OCIUploadModal";
import { UnifiedCandidateUploadModal } from "@/components/modals/UnifiedCandidateUploadModal";
import { ResponsiveCard } from "@/components/shared/ResponsiveCard";
import { AdaptiveGrid } from "@/components/shared/AdaptiveGrid";
import { FloatingActions } from "@/components/shared/FloatingActions";
import { SmartPagination } from "@/components/shared/SmartPagination";
import { HorizontalFilterPanel } from "@/components/shared/HorizontalFilterPanel";
import { CandidateMassSelection } from "@/components/shared/CandidateMassSelection"; // 🚀 MÓDULO 1
import { BatchProgressIndicator } from "@/components/shared/BatchProgressIndicator"; // 🚀 MÓDULO 1
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DynamicAvatar } from "@/components/ui/DynamicAvatar";
import { Checkbox } from "@/components/ui/checkbox"; // 🚀 MÓDULO 1
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { safeFormatDate } from "@/lib/date";

// Helper function to convert skills string to array
const parseSkills = (skills: any): string[] => {
  if (!skills) return [];
  if (Array.isArray(skills)) return skills;
  if (typeof skills === 'string') {
    return skills.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0);
  }
  return [];
};
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  Star,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Eye,
  Edit,
  Trash2,
  AlertCircle,
  Users,
  Send,
  Briefcase,
  MessageCircle,
  Upload,
  ChevronDown,
  CheckSquare,
  Square,
} from "lucide-react";
import { useCandidates } from "@/hooks/useApiQueries";
import { useResponsive } from "@/hooks/useResponsive";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions"; // 🔐 MÓDULO F6
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate"; // 🔐 MÓDULO F6
import { useAuth } from "@/contexts/AuthContext"; // 🔐 Fase 4: tabs

// Los candidatos ahora se obtienen desde la API

const filterGroups = [
  {
    title: "Estado",
    key: "status",
    type: "checkbox" as const,
    options: [
      { value: "active", label: "Activo", count: 2 },
      { value: "pending", label: "Pendiente", count: 1 },
      { value: "inactive", label: "Inactivo", count: 0 },
    ],
  },
  {
    title: "Ubicación",
    key: "location",
    type: "checkbox" as const,
    options: [
      { value: "madrid", label: "Madrid", count: 1 },
      { value: "barcelona", label: "Barcelona", count: 1 },
      { value: "valencia", label: "Valencia", count: 1 },
    ],
  },
  {
    title: "Puntuación",
    key: "score",
    type: "checkbox" as const,
    options: [
      { value: "90-100", label: "90-100", count: 2 },
      { value: "80-89", label: "80-89", count: 1 },
      { value: "70-79", label: "70-79", count: 0 },
    ],
  },
];

export default function CandidatesResponsive() {
  const { isMobile, isTablet } = useResponsive();
  const { canCreate, canEdit, canDelete } = usePermissions(); // 🔐 MÓDULO F6
  const { canTab, uiFlags, redactions } = useAuth(); // 🔐 Fase 4
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(100);
  const [showFloatingActions, setShowFloatingActions] = useState(false);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [hasSearchPending, setHasSearchPending] = useState(false);
  const [applicationModal, setApplicationModal] = useState<{
    isOpen: boolean;
    candidate?: any;
  }>({ isOpen: false });
  const [showCVUpload, setShowCVUpload] = useState(false);
  const [showOCIUpload, setShowOCIUpload] = useState(false);
  const [showUnifiedUpload, setShowUnifiedUpload] = useState(false);
  
  // 🚀 MÓDULO 1: Estados para selección masiva
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<number[]>([]);
  const [batchJobId, setBatchJobId] = useState<string | null>(null);

  // Función para ejecutar búsqueda manualmente
  const executeSearch = () => {
    setDebouncedSearchTerm(searchTerm);
    setCurrentPage(1); // Reset a la primera página cuando se busca
    setHasSearchPending(false);
  };

  // Función para manejar Enter
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeSearch();
    }
  };

  // Función para manejar cambios en el input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setHasSearchPending(e.target.value !== debouncedSearchTerm);
  };

  // Obtener candidatos desde la API
  const { data: candidatesData, isLoading: candidatesLoading, error: candidatesError } = useCandidates({
    page: currentPage,
    limit: itemsPerPage,
    search: debouncedSearchTerm,
    status: activeFilters.status?.[0] || '',
    sort: sortOrder
  });

  // Mapear datos de la API a la estructura esperada
  const candidates = React.useMemo(() => {
    if (!candidatesData?.data || !Array.isArray(candidatesData.data)) {
      return [];
    }
    
    
    return candidatesData.data.map((candidate: any) => ({
      id: candidate.id_afiliado?.toString() || candidate.id?.toString() || '',
      id_afiliado: candidate.id_afiliado,
      name: candidate.nombre || candidate.name || 'Sin nombre',
      email: candidate.email || '',
      phone: candidate.telefono || candidate.phone || '',
      position: candidate.cargo_solicitado || candidate.posicion || candidate.position || "Candidato",
      location: candidate.ciudad || candidate.location || "Ubicación no especificada",
      avatar: candidate.avatar || null,
      status: candidate.estado || candidate.status || "active",
      score: candidate.score || 0,
      experience: candidate.experiencia || candidate.experience || "Experiencia por definir",
      gradoAcademico: candidate.grado_academico || "Grado académico no especificado",
      skills: candidate.skills ? (typeof candidate.skills === 'string' ? candidate.skills.split(',') : candidate.skills) : [],
      appliedDate: candidate.fecha_registro ? safeFormatDate(candidate.fecha_registro) : "Fecha no disponible",
      lastContact: candidate.ultimo_contacto || candidate.lastContact || "Sin contacto reciente",
      totalAplicaciones: candidate.total_aplicaciones || 0,
      empresasAplicadas: candidate.empresas_aplicadas || "",
      disponibilidad: candidate.disponibilidad_rotativos || "No disponible",
      transportePropio: candidate.transporte_propio || "No",
      cvUrl: candidate.cv_url || "",
      linkedin: candidate.linkedin || "",
      portfolio: candidate.portfolio || "",
      observaciones: candidate.observaciones || "",
      fuenteReclutamiento: candidate.fuente_reclutamiento || "",
      fechaNacimiento: candidate.fecha_nacimiento || "",
    }));
    
    return candidates;
  }, [candidatesData]);

  // Información de paginación desde el backend
  const paginationInfo = React.useMemo(() => {
    const total = candidatesData?.pagination?.total || 0;
    const totalPages = Math.ceil(total / itemsPerPage);
    
    // Log para depuración
    console.log('📊 Paginación:', {
      total,
      itemsPerPage,
      totalPages,
      currentPage,
      candidatesData: candidatesData?.pagination
    });
    
    return {
      currentPage,
      totalPages,
      totalCandidates: total,
      showingFrom: total > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0,
      showingTo: Math.min(currentPage * itemsPerPage, total)
    };
  }, [currentPage, candidatesData, itemsPerPage]);

  // Los candidatos ya vienen filtrados y paginados del backend
  const filteredCandidates = candidates;

  const handleFilterChange = (key: string, values: string[]) => {
    setActiveFilters(prev => ({
      ...prev,
      [key]: values
    }));
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top cuando cambia de página
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (order: "newest" | "oldest") => {
    setSortOrder(order);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); // Reset a la primera página
  };

  // Mostrar loading o error
  if (candidatesLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando candidatos...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (candidatesError) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-4">Error al cargar los candidatos</p>
            <p className="text-gray-600">Por favor, intenta de nuevo más tarde</p>
          </div>
        </div>
      </Layout>
    );
  }

  const handleClearAllFilters = () => {
    setActiveFilters({});
    setSearchTerm("");
    setCurrentPage(1);
  };

  // Floating actions - Cargar CVs disponible para todos los usuarios del tenant
  const floatingActions = [
    {
      icon: <Upload className="w-4 h-4" />,
      label: "Subir Candidatos",
      onClick: () => setShowUnifiedUpload(true),
    },
    // Acciones que requieren permisos específicos
    ...(canTab('candidates', 'create') ? [
      {
        icon: <Users className="w-4 h-4" />,
        label: "Importar Candidatos",
        onClick: () => console.log("Importar candidatos"),
      },
    ] : [])
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      case "inactive":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Activo";
      case "pending":
        return "Pendiente";
      case "inactive":
        return "Inactivo";
      default:
        return status;
    }
  };

  return (
    <Layout>
      <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-full overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Candidatos
            </h1>
            <p className="text-muted-foreground mt-1">
              Gestiona y organiza tu base de candidatos
            </p>
          </div>
          
          {/* Desktop Actions */}
          {!isMobile && (
            <div className="flex items-center gap-2">
              {/* Botón de Cargar CVs - Disponible para todos los usuarios */}
              <Button 
                variant="outline"
                onClick={() => setShowUnifiedUpload(true)}
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                <Upload className="w-4 h-4 mr-2" />
                Subir Candidatos
              </Button>
              
              <Button
                onClick={() => {
                  if (candidates.length > 0 && selectedCandidateIds.length === candidates.length) {
                    setSelectedCandidateIds([]);
                  } else {
                    const allIds = candidates.map((c: any) => c.id_afiliado || c.id).filter((id: any) => id);
                    setSelectedCandidateIds(allIds);
                  }
                }}
              >
                {candidates.length > 0 && selectedCandidateIds.length === candidates.length ? (
                  <CheckSquare className="w-4 h-4 mr-2" />
                ) : (
                  <Square className="w-4 h-4 mr-2" />
                )}
                {candidates.length > 0 && selectedCandidateIds.length === candidates.length ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
              </Button>
            </div>
          )}
        </div>

        {/* Search and Controls */}
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="🔍 Búsqueda inteligente: 'Mesero San Pedro Sula Bachiller' o 'Ingeniero Tegucigalpa 5 años'..."
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyPress={handleKeyPress}
                className="pl-10"
              />
              
              {/* Indicador de búsqueda inteligente */}
              {searchTerm && (
                <div className="absolute left-10 top-full mt-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded z-10">
                  💡 Buscando en: nombre, experiencia, ciudad, cargo, habilidades, educación, observaciones...
                </div>
              )}
            </div>
            
            {/* Search Button (visible only on mobile) */}
            {isMobile && (
              <Button
                size="sm"
                onClick={executeSearch}
                className="px-3"
                disabled={candidatesLoading}
              >
                <Send className="w-4 h-4" />
              </Button>
            )}
          </div>
          
          {/* Sort Controls */}
          <div className="flex gap-2">
            <Button
              variant={sortOrder === "newest" ? "default" : "outline"}
              size="sm"
              onClick={() => handleSortChange("newest")}
            >
              Más recientes
            </Button>
            <Button
              variant={sortOrder === "oldest" ? "default" : "outline"}
              size="sm"
              onClick={() => handleSortChange("oldest")}
            >
              Más antiguos
            </Button>
          </div>
        </div>

        {/* 🚀 MÓDULO 1: Componente de selección masiva */}
        <CandidateMassSelection
          candidates={candidates}
          selectedIds={selectedCandidateIds}
          onSelectionChange={setSelectedCandidateIds}
          onMassAssign={() => {
            // Refrescar lista después de asignación
            window.location.reload();
          }}
        />


        {/* Results Info */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <p className="text-sm text-muted-foreground">
              Mostrando {paginationInfo.showingFrom}-{paginationInfo.showingTo} de {paginationInfo.totalCandidates} candidatos
            </p>
            {debouncedSearchTerm && (
              <div className="flex flex-col gap-1">
                <p className="text-sm text-blue-600">
                  🔍 Buscando: "{debouncedSearchTerm}"
                </p>
                <p className="text-xs text-muted-foreground">
                  💡 Tip: Usa múltiples palabras como "Mesero San Pedro Sula Bachiller" para mejores resultados
                </p>
              </div>
            )}
            {hasSearchPending && (
              <div className="flex flex-col gap-1">
                <p className="text-sm text-orange-600 flex items-center gap-1">
                  <span>Presiona Enter para buscar</span>
                  {!isMobile && <span className="text-xs">(o usa el botón en móvil)</span>}
                </p>
                <div className="text-xs text-muted-foreground">
                  <p className="font-medium mb-1">📝 Ejemplos de búsqueda inteligente:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs">
                    <span>• "Mesero San Pedro Sula"</span>
                    <span>• "Ingeniero Tegucigalpa Bachiller"</span>
                    <span>• "Contador 3 años experiencia"</span>
                    <span>• "Vendedor bilingüe inglés"</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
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

        {/* Candidates Grid */}
        <div className="overflow-x-hidden">
          <AdaptiveGrid
            cols={{
              default: 1,
              sm: 2,
              md: 2,
              lg: 3,
              xl: 3
            }}
            gap={{
              default: "4",
              md: "6",
              lg: "6"
            }}
          >
          {filteredCandidates.map((candidate) => (
            <ResponsiveCard
              key={candidate.id}
              className="group hover:shadow-lg transition-all duration-200"
              onClick={() => setSelectedCandidate(candidate)}
              hoverable
            >
              <div className="flex flex-col h-full">
              {/* Header */}
                <div className="flex items-start justify-between mb-4 gap-2">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* 🚀 MÓDULO 1: Checkbox para selección masiva */}
                  <Checkbox
                    checked={selectedCandidateIds.includes(candidate.id_afiliado)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedCandidateIds(prev => [...prev, candidate.id_afiliado]);
                      } else {
                        setSelectedCandidateIds(prev => prev.filter(id => id !== candidate.id_afiliado));
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-shrink-0"
                  />
                  <DynamicAvatar 
                    name={candidate.name} 
                    email={candidate.email}
                    src={candidate.avatar}
                    size="lg"
                      className="flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">
                      {candidate.name}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">
                      ID: {candidate.id_afiliado}
                    </p>
                    <p className="text-xs text-blue-600 truncate">
                      {candidate.gradoAcademico}
                    </p>
                  </div>
                </div>
                
                  <div className="flex-shrink-0">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                          className={`h-8 w-8 p-0 transition-opacity ${isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end"
                    sideOffset={5}
                    className="min-w-[180px]"
                  >
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCandidate(candidate);
                    }}>
                      <Eye className="w-4 h-4 mr-2" />
                      Ver perfil
                    </DropdownMenuItem>
                    {canTab('applications','create') && (
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.stopPropagation();
                          setApplicationModal({ 
                            isOpen: true, 
                            candidate 
                          });
                        }}
                      >
                        <Briefcase className="w-4 h-4 mr-2" />
                        Postular
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={(e) => {
                      e.stopPropagation();
                      // TODO: Implementar WhatsApp
                      console.log('Contactar via WhatsApp:', candidate);
                    }}>
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Contactar WhatsApp
                    </DropdownMenuItem>
                    {canEdit('candidate') && (
                      <DropdownMenuItem>
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                    )}
                    {canDelete('candidate') && (
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Eliminar
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                  </div>
              </div>

              {/* Status, Score and Applications */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className={cn(
                      "text-xs",
                      candidate.status === "active" && "bg-zinc-800 text-zinc-300 border border-zinc-700",
                      candidate.status === "pending" && "bg-neutral-800 text-neutral-400 border border-neutral-700",
                      candidate.status === "inactive" && "bg-stone-900 text-stone-500 border border-stone-800"
                    )}
                  >
                    {getStatusLabel(candidate.status)}
                  </Badge>
                  {candidate.totalAplicaciones > 0 && (
                    <Badge variant="outline" className="text-xs bg-zinc-900 text-zinc-400 border-zinc-800">
                      {candidate.totalAplicaciones} aplicaciones
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-zinc-400">
                  <Star className="w-4 h-4 text-zinc-500" />
                  {candidate.score}
                </div>
              </div>

              {/* Experience - Mostrar prominente */}
              <div className="mb-3 p-2 bg-zinc-900/50 border border-zinc-800/50 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Briefcase className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm font-medium text-zinc-300">Experiencia</span>
                </div>
                <p className="text-xs text-zinc-400 truncate">{candidate.experience}</p>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2 mb-2 text-xs text-zinc-500">
                <MapPin className="w-3 h-3" />
                <span className="truncate">{candidate.location}</span>
              </div>

              {/* Companies Applied - Mostrar si tiene aplicaciones */}
              {candidate.empresasAplicadas && (
               <div className="flex items-center gap-2 mb-2 text-xs text-zinc-500">
                  <Users className="w-3 h-3 text-zinc-400" />
                  <span className="truncate">Aplicó a: {candidate.empresasAplicadas}</span>
                </div>
              )}

              {/* Skills */}
              <div className="mb-3">
                <div className="flex flex-wrap gap-1">
                  {parseSkills(candidate.skills).slice(0, isMobile ? 2 : 3).map((skill, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {parseSkills(candidate.skills).length > (isMobile ? 2 : 3) && (
                    <Badge variant="outline" className="text-xs">
                      +{parseSkills(candidate.skills).length - (isMobile ? 2 : 3)}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Contact Info - Respetar redactions del tab */}
              <div className="space-y-1 text-xs text-muted-foreground mt-auto">
                {candidate.phone && !redactions('candidates').includes('telefono') && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{candidate.phone}</span>
                  </div>
                )}
                {candidate.email && !redactions('candidates').includes('email') && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{candidate.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">Registrado: {candidate.appliedDate}</span>
                </div>
                </div>
              </div>
            </ResponsiveCard>
          ))}
          </AdaptiveGrid>
        </div>

        {/* Pagination */}
        {paginationInfo.totalCandidates > 0 && (
          <div className="flex flex-col items-center gap-4">
            {paginationInfo.totalPages > 1 ? (
              <>
                <SmartPagination
                  currentPage={currentPage}
                  totalPages={paginationInfo.totalPages}
                  onPageChange={handlePageChange}
                  totalItems={paginationInfo.totalCandidates}
                  itemsPerPage={itemsPerPage}
                  compact={isMobile}
                />
                <p className="text-xs text-muted-foreground">
                  Página {currentPage} de {paginationInfo.totalPages} ({paginationInfo.totalCandidates} candidatos en total)
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Mostrando {paginationInfo.totalCandidates} candidato{paginationInfo.totalCandidates !== 1 ? 's' : ''}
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

               {/* Candidate Profile Modal */}
               {selectedCandidate && (
                 <CandidateProfileModal
                   candidate={selectedCandidate}
                   isOpen={!!selectedCandidate}
                   onClose={() => setSelectedCandidate(null)}
                 />
               )}

               {/* Application Modal */}
               <ApplicationModal
                 isOpen={applicationModal.isOpen}
                 onClose={() => setApplicationModal({ isOpen: false })}
                 candidate={applicationModal.candidate}
                 mode="from-candidate"
               />

               {/* CV Upload Modal */}
               <CVUploadModal
                 isOpen={showCVUpload}
                 onClose={() => setShowCVUpload(false)}
                 onSuccess={(results) => {
                   console.log('CVs procesados exitosamente:', results);
                   // NO cerrar el modal automáticamente para que el usuario pueda ver los resultados
                   // setShowCVUpload(false); // Comentado para mantener el modal abierto
                   
                   // Opcional: Refrescar la lista de candidatos después del procesamiento
                   // Aquí podrías agregar una función para refrescar los datos si es necesario
                 }}
               />

               {/* OCI Upload Modal */}
               <OCIUploadModal
                 isOpen={showOCIUpload}
                 onClose={() => setShowOCIUpload(false)}
                 onSuccess={(results) => {
                   console.log('CVs procesados exitosamente en OCI:', results);
                   setShowOCIUpload(false);
                   // Aquí podrías refrescar la lista de candidatos
                 }}
               />

               {/* Unified Candidate Upload Modal */}
               <UnifiedCandidateUploadModal
                 isOpen={showUnifiedUpload}
                 onClose={() => setShowUnifiedUpload(false)}
                 onSuccess={(results) => {
                   console.log('Candidatos procesados exitosamente:', results);
                   // El modal permanece abierto para mostrar resultados
                   // setShowUnifiedUpload(false); // Comentado para mantener el modal abierto
                   
                   // Aquí podrías refrescar la lista de candidatos después del procesamiento
                   // window.location.reload(); // Opción simple para refrescar
                 }}
               />

               {/* 🚀 MÓDULO 1: Indicador de progreso de asignación masiva */}
               {batchJobId && (
                 <BatchProgressIndicator
                   jobId={batchJobId}
                   onComplete={() => {
                     setBatchJobId(null);
                     setSelectedCandidateIds([]);
                     // Refrescar lista de candidatos
                     window.location.reload();
                   }}
                   onCancel={() => {
                     setBatchJobId(null);
                   }}
                 />
               )}
             </div>
           </Layout>
         );
       }
