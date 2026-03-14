// 🔍 MÓDULO 4: Barra de búsqueda avanzada con IA
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  X, 
  Sparkles, 
  Filter,
  Clock,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'recent' | 'popular' | 'ai';
  icon?: React.ReactNode;
}

interface AdvancedSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  onClear?: () => void;
  placeholder?: string;
  showAISuggestions?: boolean;
  showFilters?: boolean;
  onFiltersClick?: () => void;
  isLoading?: boolean;
  className?: string;
}

export function AdvancedSearchBar({
  value,
  onChange,
  onSearch,
  onClear,
  placeholder = 'Buscar candidatos por nombre, habilidades, experiencia...',
  showAISuggestions = true,
  showFilters = true,
  onFiltersClick,
  isLoading = false,
  className
}: AdvancedSearchBarProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cargar búsquedas recientes del localStorage
  useEffect(() => {
    const stored = localStorage.getItem('recentSearches');
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading recent searches:', e);
      }
    }
  }, []);

  // Guardar búsqueda reciente
  const saveRecentSearch = (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    
    const updated = [
      searchTerm,
      ...recentSearches.filter(s => s !== searchTerm)
    ].slice(0, 5); // Mantener solo las últimas 5
    
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  // Generar sugerencias
  useEffect(() => {
    if (!value.trim()) {
      // Mostrar búsquedas recientes cuando no hay texto
      const recentSuggestions: SearchSuggestion[] = recentSearches.map((search, index) => ({
        id: `recent-${index}`,
        text: search,
        type: 'recent' as const,
        icon: <Clock className="h-4 w-4" />
      }));
      setSuggestions(recentSuggestions);
      return;
    }

    // Sugerencias populares basadas en el texto
    const popularSuggestions: SearchSuggestion[] = [
      { id: 'pop-1', text: 'Desarrollador Full Stack', type: 'popular' as const, icon: <TrendingUp className="h-4 w-4" /> },
      { id: 'pop-2', text: 'React + TypeScript', type: 'popular' as const, icon: <TrendingUp className="h-4 w-4" /> },
      { id: 'pop-3', text: 'Senior con 5+ años', type: 'popular' as const, icon: <TrendingUp className="h-4 w-4" /> },
      { id: 'pop-4', text: 'Python + Django', type: 'popular' as const, icon: <TrendingUp className="h-4 w-4" /> },
      { id: 'pop-5', text: 'Disponible inmediato', type: 'popular' as const, icon: <TrendingUp className="h-4 w-4" /> },
    ].filter(s => s.text.toLowerCase().includes(value.toLowerCase()));

    // Sugerencias con IA (simuladas)
    const aiSuggestions: SearchSuggestion[] = showAISuggestions ? [
      { id: 'ai-1', text: `${value} con experiencia en startups`, type: 'ai' as const, icon: <Sparkles className="h-4 w-4" /> },
      { id: 'ai-2', text: `${value} disponible para remoto`, type: 'ai' as const, icon: <Sparkles className="h-4 w-4" /> },
      { id: 'ai-3', text: `${value} con certificaciones`, type: 'ai' as const, icon: <Sparkles className="h-4 w-4" /> },
    ] : [];

    setSuggestions([...popularSuggestions, ...aiSuggestions]);
  }, [value, recentSearches, showAISuggestions]);

  // Manejar Enter
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Ejecutar búsqueda
  const handleSearch = () => {
    saveRecentSearch(value);
    setShowSuggestions(false);
    onSearch();
  };

  // Limpiar búsqueda
  const handleClear = () => {
    onChange('');
    setShowSuggestions(false);
    if (onClear) onClear();
    inputRef.current?.focus();
  };

  // Seleccionar sugerencia
  const handleSelectSuggestion = (suggestion: SearchSuggestion) => {
    onChange(suggestion.text);
    setShowSuggestions(false);
    saveRecentSearch(suggestion.text);
    onSearch();
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div className="flex items-center gap-2">
        {/* Barra de búsqueda principal */}
        <Popover open={showSuggestions} onOpenChange={setShowSuggestions}>
          <PopoverTrigger asChild>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={() => setShowSuggestions(true)}
                className="pl-10 pr-24 h-12 text-base"
              />
              
              {/* Botones dentro del input */}
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                {value && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
                
                {showAISuggestions && (
                  <Badge variant="secondary" className="h-6 px-2 gap-1">
                    <Sparkles className="h-3 w-3" />
                    <span className="text-xs">IA</span>
                  </Badge>
                )}
              </div>
            </div>
          </PopoverTrigger>

          {/* Sugerencias */}
          <PopoverContent 
            className="w-[var(--radix-popover-trigger-width)] p-0" 
            align="start"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <Command>
              <CommandList>
                {suggestions.length === 0 ? (
                  <CommandEmpty>
                    <div className="py-6 text-center text-sm text-muted-foreground">
                      No hay sugerencias disponibles
                    </div>
                  </CommandEmpty>
                ) : (
                  <>
                    {/* Búsquedas recientes */}
                    {suggestions.some(s => s.type === 'recent') && (
                      <CommandGroup heading="Búsquedas recientes">
                        {suggestions
                          .filter(s => s.type === 'recent')
                          .map((suggestion) => (
                            <CommandItem
                              key={suggestion.id}
                              onSelect={() => handleSelectSuggestion(suggestion)}
                              className="cursor-pointer"
                            >
                              <div className="flex items-center gap-2 w-full">
                                {suggestion.icon}
                                <span className="flex-1">{suggestion.text}</span>
                              </div>
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    )}

                    {/* Búsquedas populares */}
                    {suggestions.some(s => s.type === 'popular') && (
                      <CommandGroup heading="Búsquedas populares">
                        {suggestions
                          .filter(s => s.type === 'popular')
                          .map((suggestion) => (
                            <CommandItem
                              key={suggestion.id}
                              onSelect={() => handleSelectSuggestion(suggestion)}
                              className="cursor-pointer"
                            >
                              <div className="flex items-center gap-2 w-full">
                                {suggestion.icon}
                                <span className="flex-1">{suggestion.text}</span>
                              </div>
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    )}

                    {/* Sugerencias con IA */}
                    {suggestions.some(s => s.type === 'ai') && (
                      <CommandGroup heading="Sugerencias con IA">
                        {suggestions
                          .filter(s => s.type === 'ai')
                          .map((suggestion) => (
                            <CommandItem
                              key={suggestion.id}
                              onSelect={() => handleSelectSuggestion(suggestion)}
                              className="cursor-pointer"
                            >
                              <div className="flex items-center gap-2 w-full">
                                {suggestion.icon}
                                <span className="flex-1">{suggestion.text}</span>
                                <Badge variant="secondary" className="text-xs">
                                  IA
                                </Badge>
                              </div>
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    )}
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Botón de búsqueda */}
        <Button 
          onClick={handleSearch}
          disabled={isLoading}
          className="h-12 px-6"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Buscando...
            </>
          ) : (
            <>
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </>
          )}
        </Button>

        {/* Botón de filtros */}
        {showFilters && onFiltersClick && (
          <Button
            variant="outline"
            onClick={onFiltersClick}
            className="h-12 px-4"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
        )}
      </div>

      {/* Indicador de búsqueda activa */}
      {value && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Buscando:</span>
          <Badge variant="secondary" className="gap-1">
            {value}
            <button
              onClick={handleClear}
              className="ml-1 hover:bg-muted rounded-full"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        </div>
      )}
    </div>
  );
}
