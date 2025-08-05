// ===== BREADCRUMB AVANÇADA =====
// Baseado nas imagens: breadcrumbs com ícones, dropdowns, ações, histórico
// Seguindo @/regras: tipagem robusta, acessibilidade, navegação intuitiva

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { 
  ChevronRight, 
  ChevronDown,
  Home,
  ArrowLeft,
  MoreHorizontal,
  Folder,
  User,
  Calendar,
  Target,
  Activity,
  DollarSign,
  Settings
} from 'lucide-react';

interface BreadcrumbItem {
  id: string;
  label: string;
  path?: string;
  icon?: React.ComponentType<{ className?: string }>;
  active?: boolean;
  dropdown?: BreadcrumbDropdownItem[];
}

interface BreadcrumbDropdownItem {
  id: string;
  label: string;
  path: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
}

interface BreadcrumbAdvancedProps {
  items: BreadcrumbItem[];
  showHomeButton?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
  className?: string;
  variant?: 'default' | 'compact' | 'minimal';
  maxVisible?: number;
}

const BreadcrumbAdvanced: React.FC<BreadcrumbAdvancedProps> = ({
  items,
  showHomeButton = true,
  showBackButton = false,
  onBack,
  className,
  variant = 'default',
  maxVisible = 4
}) => {
  const [, setLocation] = useLocation();
  const { isStudent } = useAuth();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const handleNavigation = (path?: string) => {
    if (path) {
      setLocation(path);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.history.back();
    }
  };

  const toggleDropdown = (itemId: string) => {
    setOpenDropdown(openDropdown === itemId ? null : itemId);
  };

  // Lógica para mostrar overflow quando há muitos items
  const shouldShowOverflow = items.length > maxVisible;
  const visibleItems = shouldShowOverflow 
    ? [items[0], ...items.slice(-maxVisible + 1)]
    : items;
  const hiddenItems = shouldShowOverflow 
    ? items.slice(1, items.length - maxVisible + 1)
    : [];

  const getItemClasses = (item: BreadcrumbItem) => {
    const baseClasses = cn(
      'inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-sm font-medium transition-colors',
      'hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-1',
      isStudent ? 'focus:ring-blue-400' : 'focus:ring-blue-900'
    );

    if (item.active) {
      return cn(
        baseClasses,
        isStudent 
          ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' 
          : 'text-blue-900 bg-blue-50 hover:bg-blue-100'
      );
    }

    return cn(baseClasses, 'text-gray-600 hover:text-gray-900');
  };

  return (
    <nav 
      className={cn(
        'flex items-center space-x-1',
        variant === 'compact' && 'text-sm',
        variant === 'minimal' && 'text-xs',
        className
      )}
      aria-label="Breadcrumb"
    >
      {/* Botão Voltar */}
      {showBackButton && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="mr-2 text-gray-600 hover:text-gray-900"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      )}

      {/* Botão Home */}
      {showHomeButton && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigation(isStudent ? '/student/dashboard' : '/trainer/dashboard')}
            className="text-gray-600 hover:text-gray-900"
            aria-label="Ir para dashboard"
          >
            <Home className="h-4 w-4" />
          </Button>
          {items.length > 0 && (
            <ChevronRight className="h-4 w-4 text-gray-400" />
          )}
        </>
      )}

      {/* Items do Breadcrumb */}
      {visibleItems.map((item, index) => {
        const isLast = index === visibleItems.length - 1;
        const Icon = item.icon;
        const hasDropdown = item.dropdown && item.dropdown.length > 0;

        return (
          <React.Fragment key={item.id}>
            {/* Overflow indicator */}
            {index === 1 && shouldShowOverflow && hiddenItems.length > 0 && (
              <>
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleDropdown('overflow')}
                    className="text-gray-500 hover:text-gray-700"
                    aria-label={`${hiddenItems.length} items ocultos`}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                  
                  {/* Dropdown dos items ocultos */}
                  {openDropdown === 'overflow' && (
                    <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                      <div className="py-1">
                        {hiddenItems.map((hiddenItem) => {
                          const HiddenIcon = hiddenItem.icon;
                          return (
                            <button
                              key={hiddenItem.id}
                              onClick={() => {
                                handleNavigation(hiddenItem.path);
                                setOpenDropdown(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                            >
                              {HiddenIcon && <HiddenIcon className="h-4 w-4" />}
                              {hiddenItem.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </>
            )}

            {/* Item do breadcrumb */}
            <div className="relative">
              {hasDropdown ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleDropdown(item.id)}
                  className={getItemClasses(item)}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  <span>{item.label}</span>
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => item.path && handleNavigation(item.path)}
                  disabled={!item.path || item.active}
                  className={getItemClasses(item)}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  <span>{item.label}</span>
                </Button>
              )}

              {/* Dropdown do item */}
              {hasDropdown && openDropdown === item.id && (
                <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                  <div className="py-1">
                    {item.dropdown!.map((dropdownItem) => {
                      const DropdownIcon = dropdownItem.icon;
                      return (
                        <button
                          key={dropdownItem.id}
                          onClick={() => {
                            handleNavigation(dropdownItem.path);
                            setOpenDropdown(null);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-gray-100 flex items-start gap-3"
                        >
                          {DropdownIcon && (
                            <DropdownIcon className="h-4 w-4 mt-0.5 text-gray-500" />
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {dropdownItem.label}
                            </div>
                            {dropdownItem.description && (
                              <div className="text-xs text-gray-500 mt-1">
                                {dropdownItem.description}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Separador */}
            {!isLast && (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
          </React.Fragment>
        );
      })}

      {/* Click outside para fechar dropdowns */}
      {openDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setOpenDropdown(null)}
        />
      )}
    </nav>
  );
};

export default BreadcrumbAdvanced;
