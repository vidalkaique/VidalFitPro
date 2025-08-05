// ===== ABAS HORIZONTAIS =====
// Baseado nas imagens: abas horizontais com cores azul claro/escuro por perfil
// Seguindo @/regras: tipagem robusta, acessibilidade, responsivo, componente focado

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { Badge } from '@/components/ui/badge';

interface TabItem {
  id: string;
  label: string;
  content?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
}

interface TabsHorizontalProps {
  items: TabItem[];
  defaultTab?: string;
  onTabChange?: (tabId: string) => void;
  className?: string;
  variant?: 'default' | 'pills' | 'underline' | 'contained';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const TabsHorizontal: React.FC<TabsHorizontalProps> = ({
  items,
  defaultTab,
  onTabChange,
  className,
  variant = 'default',
  size = 'md',
  fullWidth = false
}) => {
  const { isStudent } = useAuth();
  const [activeTab, setActiveTab] = useState(defaultTab || items[0]?.id || '');

  const handleTabChange = (tabId: string) => {
    if (items.find(item => item.id === tabId)?.disabled) return;
    
    setActiveTab(tabId);
    onTabChange?.(tabId);
  };

  const activeContent = items.find(item => item.id === activeTab)?.content;

  const sizeClasses = {
    sm: 'text-sm px-3 py-2',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-base px-6 py-3'
  };

  const getTabStyles = (item: TabItem, isActive: boolean) => {
    const baseClasses = cn(
      'relative inline-flex items-center gap-2 font-medium transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-2',
      sizeClasses[size],
      item.disabled && 'cursor-not-allowed opacity-50',
      !item.disabled && 'cursor-pointer'
    );

    if (variant === 'pills') {
      return cn(
        baseClasses,
        'rounded-full border',
        isActive
          ? isStudent 
            ? 'bg-blue-400 text-white border-blue-400 shadow-sm' 
            : 'bg-blue-900 text-white border-blue-900 shadow-sm'
          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400',
        isStudent ? 'focus:ring-blue-400' : 'focus:ring-blue-900'
      );
    }

    if (variant === 'contained') {
      return cn(
        baseClasses,
        'rounded-lg',
        isActive
          ? isStudent 
            ? 'bg-blue-50 text-blue-600 shadow-sm' 
            : 'bg-blue-50 text-blue-900 shadow-sm'
          : 'text-gray-700 hover:bg-gray-100',
        isStudent ? 'focus:ring-blue-400' : 'focus:ring-blue-900'
      );
    }

    if (variant === 'underline') {
      return cn(
        baseClasses,
        'border-b-2 rounded-none',
        isActive
          ? isStudent 
            ? 'border-blue-400 text-blue-600' 
            : 'border-blue-900 text-blue-900'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
        isStudent ? 'focus:ring-blue-400' : 'focus:ring-blue-900'
      );
    }

    // variant === 'default'
    return cn(
      baseClasses,
      'border-b-2',
      isActive
        ? isStudent 
          ? 'border-blue-400 text-blue-600 bg-blue-50' 
          : 'border-blue-900 text-blue-900 bg-blue-50'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50',
      isStudent ? 'focus:ring-blue-400' : 'focus:ring-blue-900'
    );
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Abas */}
      <div 
        className={cn(
          'flex',
          variant === 'underline' && 'border-b border-gray-200',
          variant === 'pills' && 'gap-2',
          variant === 'contained' && 'gap-1 p-1 bg-gray-100 rounded-lg',
          fullWidth && 'w-full'
        )}
        role="tablist"
        aria-label="Navegação por abas"
      >
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              disabled={item.disabled}
              className={cn(
                getTabStyles(item, isActive),
                fullWidth && 'flex-1 justify-center'
              )}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${item.id}`}
              id={`tab-${item.id}`}
            >
              {Icon && <Icon className="h-4 w-4" />}
              <span>{item.label}</span>
              {item.badge && (
                <Badge 
                  variant={isActive ? "secondary" : "outline"} 
                  className={cn(
                    'text-xs',
                    isActive && isStudent && 'bg-blue-200 text-blue-800',
                    isActive && !isStudent && 'bg-blue-100 text-blue-900'
                  )}
                >
                  {item.badge}
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {/* Conteúdo da Aba Ativa */}
      {activeContent && (
        <div
          role="tabpanel"
          id={`tabpanel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="mt-4"
        >
          {activeContent}
        </div>
      )}
    </div>
  );
};

export default TabsHorizontal;
