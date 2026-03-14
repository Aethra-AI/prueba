// 🚀 MÓDULO 1: Panel de filtros avanzados para selección masiva
import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  MapPin, 
  Briefcase, 
  Star,
  X,
  Search,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

interface AdvancedFilterPanelProps {
  candidates: any[];
  onFilteredSelection: (filteredCandidates: any[]) => void;
  appliedFilters: any;
  onFiltersChange: (filters: any) => void;
}

interface FilterOptions {
  cities: Array<{ ciudad: string; count: number }>;
  skills: Array<{ skill: string; count: number }>;
  experience_ranges: Array<{ experience_range: string; count: number }>;
  statuses: Array<{ estado: string; count: number }>;
}

export function AdvancedFilterPanel({
  candidates,
  onFilteredSelection,
  appliedFilters,
  onFiltersChange
}: AdvancedFilterPanelProps) {
  const { token } = useAuth();
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  
  // Estados de filtros
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [experienceMin, setExperienceMin] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [skillSearch, setSkillSearch] = useState('');

  useEffect(() => {
    loadFilterOptions();
  }, []);

  const loadFilterOptions = async () => {
    setIsLoadingOptions(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/candidates/filter-options`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFilterOptions(data.filters);
      }
    } catch (error) {
      console.error('Error loading filter options:', error);
      toast.error('Error al cargar opciones de filtros');
    } finally {
      setIsLoadingOptions(false);
    }
  };

  // Filtrar candidatos basado en criterios seleccionados
  const filteredCandidates = useMemo(() => {
    let filtered = [...candidates];

    // Filtrar por ciudades
    if (selectedCities.length > 0) {
      filtered = filtered.filter(c => 
        selectedCities.includes(c.ciudad || c.location)
      );
    }

    // Filtrar por habilidades
    if (selectedSkills.length > 0) {
      filtered = filtered.filter(c => {
        const candidateSkills = c.skills 
          ? (typeof c.skills === 'string' ? c.skills.toLowerCase() : c.skills.join(' ').toLowerCase())
          : '';
        return selectedSkills.some(skill => 
          candidateSkills.includes(skill.toLowerCase())
        );
      });
    }

    // Filtrar por experiencia mínima
    if (experienceMin) {
      const minYears = parseInt(experienceMin);
      filtered = filtered.filter(c => {
        const exp = c.experiencia || c.experience || '';
        const years = parseInt(exp.toString().match(/\d+/)?.[0] || '0');
        return years >= minYears;
      });
    }

    // Filtrar por estado
    if (selectedStatus) {
      filtered = filtered.filter(c => 
        (c.estado || c.status || '').toLowerCase() === selectedStatus.toLowerCase()
      );
    }

    return filtered;
  }, [candidates, selectedCities, selectedSkills, experienceMin, selectedStatus]);

  const handleApplyFilters = () => {
    const filters = {
      cities: selectedCities,
      skills: selectedSkills,
      experience_min: experienceMin,
      status: selectedStatus
    };
    
    onFiltersChange(filters);
    onFilteredSelection(filteredCandidates);
    
    toast.success(
      `${filteredCandidates.length} candidatos cumplen los criterios`,
      { description: 'Candidatos seleccionados automáticamente' }
    );
  };

  const handleClearFilters = () => {
    setSelectedCities([]);
    setSelectedSkills([]);
    setExperienceMin('');
    setSelectedStatus('');
    setSkillSearch('');
    onFiltersChange({});
    toast.info('Filtros limpiados');
  };

  const toggleCity = (city: string) => {
    setSelectedCities(prev => 
      prev.includes(city) 
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const hasActiveFilters = selectedCities.length > 0 || 
                          selectedSkills.length > 0 || 
                          experienceMin !== '' || 
                          selectedStatus !== '';

  // Filtrar skills por búsqueda
  const filteredSkillOptions = useMemo(() => {
    if (!filterOptions?.skills) return [];
    if (!skillSearch) return filterOptions.skills.slice(0, 10);
    
    return filterOptions.skills
      .filter(s => s.skill.toLowerCase().includes(skillSearch.toLowerCase()))
      .slice(0, 10);
  }, [filterOptions, skillSearch]);

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Filtros Avanzados
        </h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="text-xs"
          >
            Limpiar Filtros
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Filtro de Ciudades */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Ciudades
          </Label>
          <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-2">
            {isLoadingOptions ? (
              <div className="text-sm text-muted-foreground">Cargando...</div>
            ) : filterOptions?.cities && filterOptions.cities.length > 0 ? (
              filterOptions.cities.slice(0, 10).map(city => (
                <div key={city.ciudad} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedCities.includes(city.ciudad)}
                      onCheckedChange={() => toggleCity(city.ciudad)}
                    />
                    <span className="text-sm">{city.ciudad}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {city.count}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No hay ciudades</div>
            )}
          </div>
          {selectedCities.length > 0 && (
            <div className="text-xs text-muted-foreground">
              {selectedCities.length} seleccionada{selectedCities.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Filtro de Habilidades */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Habilidades
          </Label>
          <div className="relative mb-2">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar habilidad..."
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-2">
            {isLoadingOptions ? (
              <div className="text-sm text-muted-foreground">Cargando...</div>
            ) : filteredSkillOptions.length > 0 ? (
              filteredSkillOptions.map(skill => (
                <div key={skill.skill} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedSkills.includes(skill.skill)}
                      onCheckedChange={() => toggleSkill(skill.skill)}
                    />
                    <span className="text-sm">{skill.skill}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {skill.count}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No hay habilidades</div>
            )}
          </div>
          {selectedSkills.length > 0 && (
            <div className="text-xs text-muted-foreground">
              {selectedSkills.length} seleccionada{selectedSkills.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Filtro de Experiencia */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Experiencia Mínima
          </Label>
          <Select value={experienceMin} onValueChange={setExperienceMin}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Cualquiera</SelectItem>
              <SelectItem value="1">1+ año</SelectItem>
              <SelectItem value="2">2+ años</SelectItem>
              <SelectItem value="3">3+ años</SelectItem>
              <SelectItem value="5">5+ años</SelectItem>
              <SelectItem value="10">10+ años</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filtro de Estado */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Estado
          </Label>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              {filterOptions?.statuses && filterOptions.statuses.map(status => (
                <SelectItem key={status.estado} value={status.estado}>
                  {status.estado} ({status.count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Resumen y acciones */}
      <div className="flex items-center justify-between pt-2 border-t">
        <div className="text-sm text-muted-foreground">
          {filteredCandidates.length} candidato{filteredCandidates.length !== 1 ? 's' : ''} cumple{filteredCandidates.length === 1 ? '' : 'n'} los criterios
        </div>
        <Button
          onClick={handleApplyFilters}
          disabled={!hasActiveFilters || filteredCandidates.length === 0}
          size="sm"
        >
          <CheckCircle2 className="h-4 w-4 mr-2" />
          Seleccionar {filteredCandidates.length} Candidato{filteredCandidates.length !== 1 ? 's' : ''}
        </Button>
      </div>
    </div>
  );
}
