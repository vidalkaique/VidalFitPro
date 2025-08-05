// ===== FILTROS E CHIPS =====
// Baseado nas imagens: chips de filtros, tags ativas, filtros responsivos
// Seguindo @/regras: tipagem robusta, acessibilidade, responsivo, componente focado

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  X, 
  Filter, 
  Search, 
  Plus,
  Calendar,
  Tag,
  Users,
  Target,
  Activity
} from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  value: string;
  count?: number;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
  icon?: React.ComponentType<{ className?: string }>;
}

interface ActiveFilter {
  id: string;
  label: string;
  value: string;
  color?: string;
}

interface FilterChipsProps {
  filters: FilterOption[];
  activeFilters: ActiveFilter[];
  onFilterAdd: (filter: FilterOption) => void;
  onFilterRemove: (filterId: string) => void;
  onClearAll: () => void;
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal';
  maxVisible?: number;
}

const FilterChips: React.FC<FilterChipsProps> = ({
  filters,
  activeFilters,
  onFilterAdd,
  onFilterRemove,
  onClearAll,
  showSearch = false,
  searchPlaceholder = "Buscar filtros...",
  onSearchChange,
  searchValue = "",
  className,
  variant = 'default',
  maxVisible = 8
}) => {
  const { isStudent } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState(searchValue);

  const colorClasses = {
    blue: isStudent ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-blue-100 text-blue-900 border-blue-200',
    green: 'bg-green-100 text-green-800 border-green-200',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    gray: 'bg-gray-100 text-gray-800 border-gray-200'
  };

  const filteredOptions = filters.filter(filter => 
    !activeFilters.some(active => active.id === filter.id) &&
    filter.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const visibleOptions = isExpanded ? filteredOptions : filteredOptions.slice(0, maxVisible);
  const hasMoreOptions = filteredOptions.length > maxVisible;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearchChange?.(value);
  };

  const getChipClasses = (color?: string) => {
    const baseClasses = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors';
    
    if (color && color in colorClasses) {
      return cn(baseClasses, colorClasses[color as keyof typeof colorClasses]);
    }
    
    return cn(
      baseClasses,
      isStudent 
        ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100' 
        : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
    );
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Busca de Filtros */}
      {showSearch && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10 h-9 bg-gray-50 border-gray-300 focus:bg-white focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Filtros Ativos */}
      {activeFilters.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-700">
              Filtros Ativos ({activeFilters.length})
            </h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="text-xs text-gray-500 hover:text-gray-700 h-auto p-1"
            >
              Limpar todos
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {activeFilters.map((filter) => (
              <div
                key={filter.id}
                className={getChipClasses(filter.color)}
              >
                <span>{filter.label}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onFilterRemove(filter.id)}
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  aria-label={`Remover filtro ${filter.label}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filtros Disponíveis */}
      {filteredOptions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <h4 className="text-sm font-medium text-gray-700">
              Filtros Disponíveis
            </h4>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {visibleOptions.map((filter) => {
              const Icon = filter.icon;
              
              return (
                <Button
                  key={filter.id}
                  variant="outline"
                  size="sm"
                  onClick={() => onFilterAdd(filter)}
                  className={cn(
                    'h-auto py-1.5 px-3 rounded-full border-gray-300 text-gray-700',
                    'hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700',
                    'transition-colors duration-200'
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {Icon && <Icon className="h-3 w-3" />}
                    <span>{filter.label}</span>
                    {filter.count !== undefined && (
                      <Badge variant="secondary" className="text-xs ml-1">
                        {filter.count}
                      </Badge>
                    )}
                  </div>
                </Button>
              );
            })}
            
            {/* Botão "Ver mais" */}
            {hasMoreOptions && !isExpanded && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(true)}
                className="h-auto py-1.5 px-3 rounded-full text-gray-500 hover:text-gray-700"
              >
                <Plus className="h-3 w-3 mr-1" />
                Ver mais ({filteredOptions.length - maxVisible})
              </Button>
            )}
            
            {/* Botão "Ver menos" */}
            {isExpanded && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(false)}
                className="h-auto py-1.5 px-3 rounded-full text-gray-500 hover:text-gray-700"
              >
                Ver menos
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Estado Vazio */}
      {filteredOptions.length === 0 && searchTerm && (
        <div className="text-center py-6">
          <Filter className="h-8 w-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">
            Nenhum filtro encontrado para "{searchTerm}"
          </p>
        </div>
      )}
    </div>
  );
};

export default FilterChips;
