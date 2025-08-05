// ===== LAYOUT BASE RESPONSIVO =====
// Baseado nas imagens: container principal, grid system, spacing consistente
// Seguindo @/regras: tipagem robusta, componente focado, responsivo, acessibilidade

import React from 'react';
import { cn } from '@/lib/utils';

interface BaseLayoutProps {
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  background?: 'gray' | 'white' | 'transparent';
}

const BaseLayout: React.FC<BaseLayoutProps> = ({
  children,
  className,
  fullWidth = false,
  padding = 'md',
  background = 'gray'
}) => {
  const paddingClasses = {
    none: '',
    sm: 'p-2 sm:p-4',
    md: 'p-4 sm:p-6',
    lg: 'p-6 sm:p-8'
  };

  const backgroundClasses = {
    gray: 'bg-gray-50',
    white: 'bg-white',
    transparent: 'bg-transparent'
  };

  return (
    <div 
      className={cn(
        'min-h-screen',
        backgroundClasses[background],
        className
      )}
    >
      <div 
        className={cn(
          'w-full',
          !fullWidth && 'max-w-7xl mx-auto',
          paddingClasses[padding]
        )}
      >
        {children}
      </div>
    </div>
  );
};

export default BaseLayout;
