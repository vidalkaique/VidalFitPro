// ===== TOPBAR ESPECÍFICO =====
// Baseado nas imagens: topbars especializados para cada seção/página
// Seguindo @/regras: tipagem robusta, acessibilidade, componente focado

import React from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Bell,
  Settings,
  User,
  Calendar,
  Plus,
  Filter,
  Download,
  Upload,
  Search,
  MoreHorizontal
} from 'lucide-react';

interface TopBarAction {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  onClick: () => void;
  badge?: string | number;
  disabled?: boolean;
}

interface TopBarProps {
  title?: string;
  subtitle?: string;
  showUserMenu?: boolean;
  showNotifications?: boolean;
  actions?: TopBarAction[];
  className?: string;
  variant?: 'default' | 'compact' | 'minimal';
}

const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  showUserMenu = true,
  showNotifications = true,
  actions = [],
  className,
  variant = 'default'
}) => {
  const { user, isStudent } = useAuth();

  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const baseClasses = {
    default: 'h-16 bg-white border-b border-gray-200 px-6',
    compact: 'h-12 bg-white border-b border-gray-200 px-4',
    minimal: 'h-10 bg-transparent px-4'
  };

  return (
    <header className={cn(
      'flex items-center justify-between',
      baseClasses[variant],
      className
    )}>
      {/* Lado Esquerdo - Título */}
      <div className="flex items-center gap-4">
        {title && (
          <div>
            <h1 className={cn(
              'font-semibold text-gray-900',
              variant === 'default' ? 'text-xl' : 'text-lg'
            )}>
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Lado Direito - Ações e Usuário */}
      <div className="flex items-center gap-3">
        {/* Ações Customizadas */}
        {actions.length > 0 && (
          <div className="flex items-center gap-2">
            {actions.map((action) => {
              const Icon = action.icon;
              
              return (
                <Button
                  key={action.id}
                  variant={action.variant || 'ghost'}
                  size={variant === 'compact' ? 'sm' : 'sm'}
                  onClick={action.onClick}
                  disabled={action.disabled}
                  className={cn(
                    'relative',
                    action.variant === 'default' && (isStudent ? 'bg-blue-400 hover:bg-blue-500' : 'bg-blue-900 hover:bg-blue-800')
                  )}
                  aria-label={action.label}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {variant === 'default' && (
                    <span className="hidden sm:inline ml-2">{action.label}</span>
                  )}
                  {action.badge && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {action.badge}
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        )}

        {/* Separador */}
        {(actions.length > 0 && (showNotifications || showUserMenu)) && (
          <div className="h-6 w-px bg-gray-200" />
        )}

        {/* Notificações */}
        {showNotifications && (
          <Button
            variant="ghost"
            size="sm"
            className="relative p-2"
            aria-label="Notificações"
          >
            <Bell className="h-5 w-5 text-gray-600" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              3
            </Badge>
          </Button>
        )}

        {/* Menu do Usuário */}
        {showUserMenu && user && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 hover:bg-gray-100"
              aria-label="Menu do usuário"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage 
                  src={user.profile_picture_url} 
                  alt={user.name || 'Usuário'} 
                />
                <AvatarFallback className={cn(
                  'text-white text-sm font-medium',
                  isStudent ? 'bg-blue-400' : 'bg-blue-900'
                )}>
                  {user.name ? getUserInitials(user.name) : 'U'}
                </AvatarFallback>
              </Avatar>
              
              {variant === 'default' && (
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {user.name?.split(' ')[0] || 'Usuário'}
                  </p>
                  <p className={cn(
                    'text-xs',
                    isStudent ? 'text-blue-400' : 'text-blue-900'
                  )}>
                    {isStudent ? 'Aluno' : 'Personal'}
                  </p>
                </div>
              )}
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

export default TopBar;
