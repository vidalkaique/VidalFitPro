// ===== NAVEGAÇÃO ENTRE SESSÕES =====
// Baseado nas imagens: abas, chips, filtros, navegação secundária
// Seguindo @/regras: tipagem robusta, acessibilidade, componente focado

import React from 'react';
import { useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface NavigationItem {
  id: string;
  label: string;
  path: string;
  badge?: string | number;
  disabled?: boolean;
}

interface SectionNavigationProps {
  items: NavigationItem[];
  className?: string;
  variant?: 'tabs' | 'chips' | 'buttons';
  size?: 'sm' | 'md' | 'lg';
}

const SectionNavigation: React.FC<SectionNavigationProps> = ({
  items,
  className,
  variant = 'tabs',
  size = 'md'
}) => {
  const [, setLocation] = useLocation();
  const currentPath = window.location.pathname;

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  const sizeClasses = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-6 py-3'
  };

  if (variant === 'tabs') {
    return (
      <div className={cn('border-b border-gray-200', className)}>
        <nav className="flex space-x-8" aria-label="Navegação de seções">
          {items.map((item) => {
            const isActive = currentPath === item.path;
            
            return (
              <button
                key={item.id}
                onClick={() => !item.disabled && handleNavigation(item.path)}
                disabled={item.disabled}
                className={cn(
                  'whitespace-nowrap py-4 px-1 border-b-2 font-medium transition-colors',
                  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                  item.disabled && 'cursor-not-allowed opacity-50'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="flex items-center gap-2">
                  {item.label}
                  {item.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {item.badge}
                    </Badge>
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  if (variant === 'chips') {
    return (
      <div className={cn('flex flex-wrap gap-2', className)}>
        {items.map((item) => {
          const isActive = currentPath === item.path;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => !item.disabled && handleNavigation(item.path)}
              disabled={item.disabled}
              className={cn(
                'rounded-full transition-colors',
                isActive && 'bg-blue-600 hover:bg-blue-700 text-white',
                !isActive && 'border-gray-300 text-gray-700 hover:bg-gray-50'
              )}
            >
              <span className="flex items-center gap-2">
                {item.label}
                {item.badge && (
                  <Badge 
                    variant={isActive ? 'secondary' : 'default'} 
                    className="text-xs ml-1"
                  >
                    {item.badge}
                  </Badge>
                )}
              </span>
            </Button>
          );
        })}
      </div>
    );
  }

  // variant === 'buttons'
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {items.map((item) => {
        const isActive = currentPath === item.path;
        
        return (
          <Button
            key={item.id}
            variant={isActive ? 'default' : 'ghost'}
            onClick={() => !item.disabled && handleNavigation(item.path)}
            disabled={item.disabled}
            className={cn(
              sizeClasses[size],
              'transition-colors',
              isActive && 'bg-blue-600 hover:bg-blue-700 text-white',
              !isActive && 'text-gray-700 hover:bg-gray-100'
            )}
          >
            <span className="flex items-center gap-2">
              {item.label}
              {item.badge && (
                <Badge 
                  variant={isActive ? 'secondary' : 'default'} 
                  className="text-xs ml-1"
                >
                  {item.badge}
                </Badge>
              )}
            </span>
          </Button>
        );
      })}
    </div>
  );
};

export default SectionNavigation;
