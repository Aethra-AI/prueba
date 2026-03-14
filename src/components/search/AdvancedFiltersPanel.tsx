// 🔍 MÓDULO 4: Panel de filtros avanzados para búsqueda
import React, { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  X,
  Filter,
  RotateCcw,
  Sparkles,
  MapPin,
  Briefcase,
  GraduationCap,
  DollarSign,
  Calendar,
  Star,
  Users
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchFilters {
  // Ubicación
  city?: string;
  country?: string;
  remote?: boolean;
  
  // Experiencia
  minExperience?: number;
  maxExperience?: number;
  experienceLevel?: string[];
  
  // Habilidades
  skills?: string[];
  requiredSkills?: string[];
  
  // Educación
  educationLevel?: string[];
  
  // Disponibilidad
  availability?: string[];
  
  // Salario
  minSalary?: number;
  maxSalary?: number;
  
  // Puntuación
  minScore?: number;
  
  // Estado
  status?: string[];
  
  // Fecha de registro
  registeredAfter?: string;
  registeredBefore?: string;
  
  // Otros
  hasCV?: boolean;
  hasPortfolio?: boolean;
  languages?: string[];
}

interface AdvancedFiltersPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onApply: () => void;
  onClear: () => void;
}

export function AdvancedFiltersPanel({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  onApply,
  onClear
}: AdvancedFiltersPanelProps) {
  const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);

  // Actualizar filtro
  const updateFilter = (key: keyof SearchFilters, value: any) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  // Aplicar filtros
  const handleApply = () => {
    onFiltersChange(localFilters);
    onApply();
    onOpenChange(false);
  };

  // Limpiar filtros
  const handleClear = () => {
    setLocalFilters({});
    onFiltersChange({});
    onClear();
  };

  // Contar filtros activos
  const activeFiltersCount = Object.keys(localFilters).filter(
    key => localFilters[key as keyof SearchFilters] !== undefined && 
           localFilters[key as keyof SearchFilters] !== null &&
           (Array.isArray(localFilters[key as keyof SearchFilters]) 
             ? (localFilters[key as keyof SearchFilters] as any[]).length > 0 
             : true)
  ).length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:w-[540px] sm:max-w-none">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros Avanzados
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFiltersCount} activo{activeFiltersCount !== 1 ? 's' : ''}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription>
            Refina tu búsqueda con filtros avanzados
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-180px)] pr-4 mt-6">
          <div className="space-y-6">
            {/* Ubicación */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Ubicación</Label>
              </div>
              
              <div className="space-y-2 pl-6">
                <div>
                  <Label htmlFor="city" className="text-sm">Ciudad</Label>
                  <Input
                    id="city"
                    placeholder="Ej: Madrid, Barcelona..."
                    value={localFilters.city || ''}
                    onChange={(e) => updateFilter('city', e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="country" className="text-sm">País</Label>
                  <Select
                    value={localFilters.country || ''}
                    onValueChange={(value) => updateFilter('country', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Seleccionar país" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ES">España</SelectItem>
                      <SelectItem value="MX">México</SelectItem>
                      <SelectItem value="AR">Argentina</SelectItem>
                      <SelectItem value="CO">Colombia</SelectItem>
                      <SelectItem value="CL">Chile</SelectItem>
                      <SelectItem value="PE">Perú</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remote"
                    checked={localFilters.remote || false}
                    onCheckedChange={(checked) => updateFilter('remote', checked)}
                  />
                  <Label htmlFor="remote" className="text-sm font-normal cursor-pointer">
                    Disponible para trabajo remoto
                  </Label>
                </div>
              </div>
            </div>

            <Separator />

            {/* Experiencia */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Experiencia</Label>
              </div>
              
              <div className="space-y-4 pl-6">
                <div>
                  <Label className="text-sm">Años de experiencia</Label>
                  <div className="flex items-center gap-4 mt-2">
                    <Input
                      type="number"
                      placeholder="Mín"
                      value={localFilters.minExperience || ''}
                      onChange={(e) => updateFilter('minExperience', parseInt(e.target.value) || undefined)}
                      className="w-20"
                    />
                    <span className="text-muted-foreground">-</span>
                    <Input
                      type="number"
                      placeholder="Máx"
                      value={localFilters.maxExperience || ''}
                      onChange={(e) => updateFilter('maxExperience', parseInt(e.target.value) || undefined)}
                      className="w-20"
                    />
                    <span className="text-sm text-muted-foreground">años</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Nivel de experiencia</Label>
                  <div className="space-y-2 mt-2">
                    {['Junior', 'Mid-Level', 'Senior', 'Lead', 'Executive'].map((level) => (
                      <div key={level} className="flex items-center space-x-2">
                        <Checkbox
                          id={`exp-${level}`}
                          checked={localFilters.experienceLevel?.includes(level) || false}
                          onCheckedChange={(checked) => {
                            const current = localFilters.experienceLevel || [];
                            updateFilter(
                              'experienceLevel',
                              checked
                                ? [...current, level]
                                : current.filter(l => l !== level)
                            );
                          }}
                        />
                        <Label htmlFor={`exp-${level}`} className="text-sm font-normal cursor-pointer">
                          {level}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Educación */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Educación</Label>
              </div>
              
              <div className="space-y-2 pl-6">
                {['Secundaria', 'Técnico', 'Universitario', 'Postgrado', 'Doctorado'].map((level) => (
                  <div key={level} className="flex items-center space-x-2">
                    <Checkbox
                      id={`edu-${level}`}
                      checked={localFilters.educationLevel?.includes(level) || false}
                      onCheckedChange={(checked) => {
                        const current = localFilters.educationLevel || [];
                        updateFilter(
                          'educationLevel',
                          checked
                            ? [...current, level]
                            : current.filter(l => l !== level)
                        );
                      }}
                    />
                    <Label htmlFor={`edu-${level}`} className="text-sm font-normal cursor-pointer">
                      {level}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Disponibilidad */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Disponibilidad</Label>
              </div>
              
              <div className="space-y-2 pl-6">
                {['Inmediata', '2 semanas', '1 mes', '2-3 meses'].map((avail) => (
                  <div key={avail} className="flex items-center space-x-2">
                    <Checkbox
                      id={`avail-${avail}`}
                      checked={localFilters.availability?.includes(avail) || false}
                      onCheckedChange={(checked) => {
                        const current = localFilters.availability || [];
                        updateFilter(
                          'availability',
                          checked
                            ? [...current, avail]
                            : current.filter(a => a !== avail)
                        );
                      }}
                    />
                    <Label htmlFor={`avail-${avail}`} className="text-sm font-normal cursor-pointer">
                      {avail}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Salario */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Expectativa Salarial</Label>
              </div>
              
              <div className="space-y-2 pl-6">
                <div className="flex items-center gap-4">
                  <Input
                    type="number"
                    placeholder="Mínimo"
                    value={localFilters.minSalary || ''}
                    onChange={(e) => updateFilter('minSalary', parseInt(e.target.value) || undefined)}
                    className="flex-1"
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input
                    type="number"
                    placeholder="Máximo"
                    value={localFilters.maxSalary || ''}
                    onChange={(e) => updateFilter('maxSalary', parseInt(e.target.value) || undefined)}
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Salario anual en USD</p>
              </div>
            </div>

            <Separator />

            {/* Puntuación */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Puntuación Mínima</Label>
              </div>
              
              <div className="space-y-2 pl-6">
                <Slider
                  value={[localFilters.minScore || 0]}
                  onValueChange={(value) => updateFilter('minScore', value[0])}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>0</span>
                  <span className="font-semibold text-foreground">
                    {localFilters.minScore || 0} puntos
                  </span>
                  <span>100</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Estado */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <Label className="text-base font-semibold">Estado</Label>
              </div>
              
              <div className="space-y-2 pl-6">
                {['Activo', 'En proceso', 'Contratado', 'Inactivo'].map((status) => (
                  <div key={status} className="flex items-center space-x-2">
                    <Checkbox
                      id={`status-${status}`}
                      checked={localFilters.status?.includes(status) || false}
                      onCheckedChange={(checked) => {
                        const current = localFilters.status || [];
                        updateFilter(
                          'status',
                          checked
                            ? [...current, status]
                            : current.filter(s => s !== status)
                        );
                      }}
                    />
                    <Label htmlFor={`status-${status}`} className="text-sm font-normal cursor-pointer">
                      {status}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Otros */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Otros Criterios</Label>
              
              <div className="space-y-2 pl-6">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasCV"
                    checked={localFilters.hasCV || false}
                    onCheckedChange={(checked) => updateFilter('hasCV', checked)}
                  />
                  <Label htmlFor="hasCV" className="text-sm font-normal cursor-pointer">
                    Tiene CV cargado
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hasPortfolio"
                    checked={localFilters.hasPortfolio || false}
                    onCheckedChange={(checked) => updateFilter('hasPortfolio', checked)}
                  />
                  <Label htmlFor="hasPortfolio" className="text-sm font-normal cursor-pointer">
                    Tiene portafolio
                  </Label>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <SheetFooter className="flex-row gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClear}
            className="flex-1"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Limpiar
          </Button>
          <Button
            onClick={handleApply}
            className="flex-1"
          >
            <Filter className="h-4 w-4 mr-2" />
            Aplicar Filtros
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
