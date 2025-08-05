// ===== HEADER RESPONSIVO =====
// Design mobile-first, integração com sidebar responsiva, UX otimizada
// Seguindo @/regras: tipagem robusta, acessibilidade, responsivo, componente focado

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  Upload,
  MoreHorizontal,
  ChevronRight,
  Home
} from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path?: string;
  active?: boolean;
}

interface ActionButton {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  onClick: () => void;
  disabled?: boolean;
  badge?: string | number;
}

interface HeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ActionButton[];
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
  badge?: string | number;
  badgeVariant?: 'default' | 'secondary' | 'success' | 'warning' | 'destructive';
  className?: string;
  showMobileMenu?: boolean;
  onMobileMenuToggle?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  breadcrumbs,
  actions = [],
  showSearch = false,
  searchPlaceholder = "Buscar...",
  onSearchChange,
  searchValue = "",
  badge,
  badgeVariant = "default",
  className,
  showMobileMenu = false,
  onMobileMenuToggle
}) => {
  const [, setLocation] = useLocation();
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange?.(e.target.value);
  };

  const handleBreadcrumbClick = (path: string) => {
    setLocation(path);
  };

  const primaryActions = actions.slice(0, 2);
  const secondaryActions = actions.slice(2);

  return (
    <header className={cn(
      'bg-white border-b border-gray-200 shadow-card transition-all duration-200',
      'px-4 sm:px-6 py-3 sm:py-4',
      // Ajustar padding para mobile menu
      showMobileMenu && 'pl-16 sm:pl-6',
      className
    )}>
      <div className="flex flex-col space-y-3 sm:space-y-4">
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center space-x-2 text-sm text-gray-500 overflow-x-auto scrollbar-custom" aria-label="Breadcrumb">
            <Home className="h-4 w-4 flex-shrink-0" />
            {breadcrumbs.map((item, index) => (
              <React.Fragment key={index}>
                <ChevronRight className="h-4 w-4 flex-shrink-0" />
                {item.path && !item.active ? (
                  <button
                    onClick={() => handleBreadcrumbClick(item.path!)}
                    className="hover:text-gray-700 transition-colors whitespace-nowrap focus-ring rounded"
                  >
                    {item.label}
                  </button>
                ) : (
                  <span className={cn(
                    'whitespace-nowrap',
                    item.active && 'text-gray-900 font-medium'
                  )}>
                    {item.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        {/* Mobile: Título e Ações em layout compacto */}
        <div className="flex flex-col space-y-3">
          {/* Linha 1: Título e Badge */}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                  {title}
                </h1>
                {badge && (
                  <Badge variant={badgeVariant} className="text-xs sm:text-sm flex-shrink-0">
                    {badge}
                  </Badge>
                )}
              </div>
              {subtitle && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Botões de Ação Principais (sempre visíveis) */}
            {primaryActions.length > 0 && (
              <div className="flex items-center gap-2 ml-3">
                {primaryActions.map((action) => {
                  const Icon = action.icon;
                  
                  return (
                    <Button
                      key={action.id}
                      variant={action.variant || 'outline'}
                      size="sm"
                      onClick={action.onClick}
                      disabled={action.disabled}
                      className={cn(
                        'flex items-center gap-2 shadow-card-hover',
                        action.variant === 'default' && 'bg-blue-600 hover:bg-blue-700 text-white'
                      )}
                      aria-label={action.label}
                      title={action.label}
                    >
                      {Icon && <Icon className="h-4 w-4" />}
                      <span className="hidden sm:inline font-medium">{action.label}</span>
                      {action.badge && (
                        <Badge variant="secondary" className="text-xs ml-1">
                          {action.badge}
                        </Badge>
                      )}
                    </Button>
                  );
                })}

                {/* Menu de Overflow para ações secundárias */}
                {secondaryActions.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-1 shadow-card-hover"
                        aria-label="Mais ações"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {secondaryActions.map((action) => {
                        const Icon = action.icon;
                        return (
                          <DropdownMenuItem
                            key={action.id}
                            onClick={action.onClick}
                            disabled={action.disabled}
                            className="flex items-center gap-2"
                          >
                            {Icon && <Icon className="h-4 w-4" />}
                            <span>{action.label}</span>
                            {action.badge && (
                              <Badge variant="secondary" className="text-xs ml-auto">
                                {action.badge}
                              </Badge>
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>

          {/* Linha 2: Busca (se habilitada) */}
          {showSearch && (
            <div className="flex items-center gap-2">
              {/* Campo de Busca Desktop */}
              <div className={cn(
                'relative transition-all duration-200',
                isSearchExpanded ? 'flex-1' : 'hidden sm:block sm:w-64'
              )}>
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={handleSearchChange}
                  onBlur={() => setIsSearchExpanded(false)}
                  className="pl-10 h-9 bg-gray-50 border-gray-300 focus:bg-white focus:border-blue-500 focus:ring-blue-500 focus-ring"
                  autoComplete="off"
                />
              </div>

              {/* Botão de Busca Mobile */}
              {!isSearchExpanded && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSearchExpanded(true)}
                  className="sm:hidden flex items-center gap-2 shadow-card-hover"
                  aria-label="Expandir busca"
                >
                  <Search className="h-4 w-4" />
                  <span>Buscar</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
