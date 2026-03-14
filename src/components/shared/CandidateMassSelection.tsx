// 🚀 MÓDULO 1: Componente principal para selección masiva de candidatos
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  CheckSquare, 
  Square, 
  Users, 
  Filter,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { MassAssignmentModal } from '@/components/modals/MassAssignmentModal';
import { AdvancedFilterPanel } from '@/components/shared/AdvancedFilterPanel';

interface CandidateMassSelectionProps {
  candidates: any[];
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  onMassAssign?: () => void;
  className?: string;
}

export function CandidateMassSelection({
  candidates,
  selectedIds,
  onSelectionChange,
  onMassAssign,
  className
}: CandidateMassSelectionProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<any>({});

  const allSelected = candidates.length > 0 && selectedIds.length === candidates.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < candidates.length;

  const handleSelectAll = () => {
    if (allSelected) {
      onSelectionChange([]);
      toast.info('Selección limpiada');
    } else {
      const allIds = candidates.map(c => c.id_afiliado || c.id).filter(id => id);
      onSelectionChange(allIds);
      toast.success(`${allIds.length} candidatos seleccionados`);
    }
  };

  const handleClearSelection = () => {
    onSelectionChange([]);
    toast.info('Selección limpiada');
  };

  const handleFilteredSelection = (filteredCandidates: any[]) => {
    const filteredIds = filteredCandidates
      .map(c => c.id_afiliado || c.id)
      .filter(id => id);
    onSelectionChange(filteredIds);
    toast.success(`${filteredIds.length} candidatos seleccionados por filtros`);
  };

  const handleAssignClick = () => {
    if (selectedIds.length === 0) {
      toast.error('Selecciona al menos un candidato');
      return;
    }
    setShowAssignModal(true);
  };

  const handleAssignSuccess = () => {
    handleClearSelection();
    if (onMassAssign) {
      onMassAssign();
    }
  };

  return (
    <>
      <Card className={cn("p-4 space-y-4", className)}>
        {/* Header con selección masiva */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              className="gap-2"
            >
              {allSelected ? (
                <CheckSquare className="h-4 w-4" />
              ) : someSelected ? (
                <Square className="h-4 w-4 fill-primary" />
              ) : (
                <Square className="h-4 w-4" />
              )}
              {allSelected ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <Filter className="h-4 w-4" />
              Filtros Avanzados
              {showFilters ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <>
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  <Users className="h-3 w-3 mr-1" />
                  {selectedIds.length} seleccionado{selectedIds.length !== 1 ? 's' : ''}
                </Badge>
                
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleAssignClick}
                  className="gap-2"
                >
                  <Users className="h-4 w-4" />
                  Asignar Masivamente
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearSelection}
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Panel de filtros avanzados */}
        {showFilters && (
          <AdvancedFilterPanel
            candidates={candidates}
            onFilteredSelection={handleFilteredSelection}
            appliedFilters={appliedFilters}
            onFiltersChange={setAppliedFilters}
          />
        )}

        {/* Información de selección */}
        {selectedIds.length > 0 && (
          <div className="text-sm text-muted-foreground">
            Has seleccionado {selectedIds.length} de {candidates.length} candidatos disponibles
          </div>
        )}
      </Card>

      {/* Modal de asignación masiva */}
      <MassAssignmentModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        candidateIds={selectedIds}
        onSuccess={handleAssignSuccess}
      />
    </>
  );
}
