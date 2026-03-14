import { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Filter, 
  X, 
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';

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

interface HorizontalFilterPanelProps {
  filters: FilterGroup[];
  activeFilters: Record<string, string[]>;
  onFilterChange: (key: string, values: string[]) => void;
  onClearAll?: () => void;
  className?: string;
}

export function HorizontalFilterPanel({
  filters,
  activeFilters,
  onFilterChange,
  onClearAll,
  className
}: HorizontalFilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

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

  const toggleGroup = (groupKey: string) => {
    setExpandedGroup(expandedGroup === groupKey ? null : groupKey);
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Filter Toggle Button */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          className="relative"
        >
          <Filter className="w-4 h-4 mr-2" />
          Filtros
          {getActiveFiltersCount() > 0 && (
            <Badge variant="destructive" className="ml-2 px-1 py-0 text-xs">
              {getActiveFiltersCount()}
            </Badge>
          )}
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 ml-2" />
          ) : (
            <ChevronDown className="w-4 h-4 ml-2" />
          )}
        </Button>

        {/* Clear All Button */}
        {getActiveFiltersCount() > 0 && onClearAll && (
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

      {/* Expanded Filter Panel */}
      {isExpanded && (
        <div className="border border-border rounded-lg p-4 bg-secondary/50">
          <div className="space-y-4">
            {filters.map(group => (
              <div key={group.key} className="space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-between p-0 h-auto font-medium text-sm"
                  onClick={() => toggleGroup(group.key)}
                >
                  <span>{group.title}</span>
                  {expandedGroup === group.key ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>

                {expandedGroup === group.key && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                    {group.options.map(option => {
                      const isActive = activeFilters[group.key]?.includes(option.value) || false;
                      
                      return (
                        <Button
                          key={option.value}
                          variant={isActive ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleFilterToggle(group.key, option.value, group.type)}
                          className="justify-between text-xs"
                        >
                          <span>{option.label}</span>
                          {option.count !== undefined && (
                            <Badge 
                              variant={isActive ? "secondary" : "outline"} 
                              className="ml-1 text-xs px-1 py-0"
                            >
                              {option.count}
                            </Badge>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Active Filters */}
          {getActiveFiltersCount() > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-muted-foreground">Filtros activos:</span>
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
                        onClick={() => handleFilterToggle(groupKey, value)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </Badge>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
