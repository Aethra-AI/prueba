import { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  X, 
  ChevronDown, 
  ChevronUp,
  SlidersHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResponsive } from '@/hooks/useResponsive';
import { MobileDrawer } from './MobileDrawer';

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterGroup {
  title: string;
  key: string;
  options: FilterOption[];
  type?: 'checkbox' | 'radio' | 'search';
}

interface FilterPanelProps {
  filters: FilterGroup[];
  activeFilters: Record<string, string[]>;
  onFilterChange: (key: string, values: string[]) => void;
  onClearAll?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  className?: string;
}

export function FilterPanel({
  filters,
  activeFilters,
  onFilterChange,
  onClearAll,
  searchValue = '',
  onSearchChange,
  className
}: FilterPanelProps) {
  const { isMobile } = useResponsive();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleFilterToggle = (groupKey: string, value: string, type: string = 'checkbox') => {
    const currentValues = activeFilters[groupKey] || [];
    
    if (type === 'radio') {
      onFilterChange(groupKey, [value]);
    } else {
      if (currentValues.includes(value)) {
        onFilterChange(groupKey, currentValues.filter(v => v !== value));
      } else {
        onFilterChange(groupKey, [...currentValues, value]);
      }
    }
  };

  const getActiveFiltersCount = () => {
    return Object.values(activeFilters).flat().length;
  };

  const renderFilterGroup = (group: FilterGroup) => {
    const isExpanded = expandedGroups[group.key] ?? true;
    const activeValues = activeFilters[group.key] || [];

    return (
      <div key={group.key} className="border-b border-border pb-4 last:border-b-0">
        <Button
          variant="ghost"
          className="w-full justify-between p-0 h-auto font-medium"
          onClick={() => toggleGroup(group.key)}
        >
          <span>{group.title}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </Button>

        {isExpanded && (
          <div className="mt-3 space-y-2">
            {group.type === 'search' ? (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={`Buscar en ${group.title.toLowerCase()}...`}
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  className="pl-10"
                />
              </div>
            ) : (
              group.options.map(option => (
                <div
                  key={option.value}
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => handleFilterToggle(group.key, option.value, group.type)}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type={group.type === 'radio' ? 'radio' : 'checkbox'}
                      checked={activeValues.includes(option.value)}
                      onChange={() => {}}
                      className="rounded"
                    />
                    <span className="text-sm">{option.label}</span>
                  </div>
                  {option.count !== undefined && (
                    <Badge variant="secondary" className="text-xs">
                      {option.count}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  const renderFilters = () => (
    <div className="space-y-4">
      {/* Active Filters */}
      {getActiveFiltersCount() > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Filtros activos</span>
            {onClearAll && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="text-xs"
              >
                Limpiar todo
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(activeFilters).map(([groupKey, values]) =>
              values.map(value => (
                <Badge
                  key={`${groupKey}-${value}`}
                  variant="secondary"
                  className="text-xs"
                >
                  {value}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-1 h-auto p-0 w-4 h-4"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFilterToggle(groupKey, value);
                    }}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))
            )}
          </div>
        </div>
      )}

      {/* Filter Groups */}
      <div className="space-y-4">
        {filters.map(renderFilterGroup)}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <Button
          variant="outline"
          onClick={() => setIsOpen(true)}
          className={cn("relative", className)}
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filtros
          {getActiveFiltersCount() > 0 && (
            <Badge variant="destructive" className="ml-2 px-1 py-0 text-xs">
              {getActiveFiltersCount()}
            </Badge>
          )}
        </Button>

        <MobileDrawer
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Filtros"
          side="right"
        >
          {renderFilters()}
        </MobileDrawer>
      </>
    );
  }

  return (
    <div className={cn("w-64 space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filtros</h3>
        {getActiveFiltersCount() > 0 && onClearAll && (
          <Button variant="ghost" size="sm" onClick={onClearAll}>
            Limpiar todo
          </Button>
        )}
      </div>
      {renderFilters()}
    </div>
  );
}
