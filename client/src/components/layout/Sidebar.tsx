// ===== SIDEBAR RESPONSIVA =====
// Design mobile-first, drawer para mobile, navegação otimizada
// Seguindo @/regras: tipagem robusta, acessibilidade, responsivo, componente focado

import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  Dumbbell as WorkoutIcon,
  Target,
  Activity,
  Calendar,
  DollarSign,
  Settings,
  LogOut,
  BookOpen,
  BarChart3,
  CreditCard,
  FileText,
  ClipboardList,
  MessageCircle,
  TrendingUp,
  Bell,
  Menu,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Home,
  User,
  Mail,
  Phone,
  MapPin,
  Clock,
  Star,
  Heart,
  Eye,
  EyeOff,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Trash2,
  Copy,
  Share,
  MoreHorizontal,
  MoreVertical
} from 'lucide-react';

interface SidebarProps {
  className?: string;
  isMobile?: boolean;
  onMobileClose?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  badge?: string | number;
}

const Sidebar: React.FC<SidebarProps> = ({ className, isMobile = false, onMobileClose }) => {
  const [, setLocation] = useLocation();
  const { user, logout, isStudent, isTrainer } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Detectar tamanho da tela
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Menus específicos por perfil baseados nas imagens de referência
  const trainerMenus: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/trainer/dashboard'
    },
    {
      id: 'students',
      label: 'Alunos',
      icon: Users,
      path: '/trainer/students',
      badge: 28
    },
    {
      id: 'workouts',
      label: 'Treinos',
      icon: Dumbbell,
      path: '/trainer/workouts'
    },
    {
      id: 'exercises',
      label: 'Exercícios',
      icon: Target,
      path: '/trainer/exercises',
      isNew: true
    },
    {
      id: 'assessments',
      label: 'Avaliações',
      icon: ClipboardList,
      path: '/trainer/assessments'
    },
    {
      id: 'calendar',
      label: 'Agenda',
      icon: Calendar,
      path: '/trainer/calendar',
      badge: 'Hoje: 8'
    },
    {
      id: 'messages',
      label: 'Mensagens',
      icon: MessageCircle,
      path: '/trainer/messages',
      badge: 3
    },
    {
      id: 'financial',
      label: 'Financeiro',
      icon: DollarSign,
      path: '/trainer/finances'
    },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: TrendingUp,
      path: '/trainer/reports'
    },
    {
      id: 'notifications',
      label: 'Notificações',
      icon: Bell,
      path: '/trainer/notifications',
      badge: 5,
      isHighlighted: true
    }
  ];

  const studentMenuItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/student/dashboard' },
    { id: 'workouts', label: 'Meus Treinos', icon: WorkoutIcon, path: '/student/workouts' },
    { id: 'evaluations', label: 'Avaliações', icon: Target, path: '/student/evaluations' },
    { id: 'progress', label: 'Progresso', icon: BarChart3, path: '/student/progress' },
    { id: 'invoices', label: 'Faturas', icon: CreditCard, path: '/student/invoices' },
    { id: 'files', label: 'Meus Arquivos', icon: FileText, path: '/student/files' }
  ];

  const menuItems = isStudent ? studentMenuItems : trainerMenus;
  const currentPath = window.location.pathname;

  const handleNavigation = (path: string) => {
    setLocation(path);
    // Fechar menu mobile após navegação
    if (isMobile || window.innerWidth < 1024) {
      setIsMobileMenuOpen(false);
      onMobileClose?.();
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation('/');
  };

  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getUserDisplayName = (name: string) => {
    const names = name.split(' ');
    return names.length > 1 ? `${names[0]} ${names[names.length - 1]}` : names[0];
  };

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Componente Sidebar Interno
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header da Sidebar */}
      <div className="p-4 border-b border-gray-200">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Dumbbell className="h-6 w-6 text-white" />
          </div>
          <div className={cn(
            'transition-opacity duration-200',
            isCollapsed && !isMobile ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
          )}>
            <h1 className="text-lg font-bold text-gray-900">
              <span className="font-black">MFIT</span>
              <span className="font-medium">Personal</span>
            </h1>
          </div>
        </div>

        {/* Perfil do Usuário */}
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user?.photo_url || undefined} alt={user?.name || 'Usuário'} />
            <AvatarFallback className={cn(
              'text-white font-medium text-sm',
              isStudent ? 'bg-blue-500' : 'bg-green-500'
            )}>
              {user?.name ? getUserDisplayName(user.name) : 'U'}
            </AvatarFallback>
          </Avatar>
          
          <div className={cn(
            'flex-1 min-w-0 transition-opacity duration-200',
            isCollapsed && !isMobile ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
          )}>
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.name ? getUserDisplayName(user.name) : 'Usuário'}
            </p>
            <p className={cn(
              'text-xs truncate',
              isStudent ? 'text-blue-500' : 'text-green-600'
            )}>
              {isStudent ? 'Aluno' : 'Personal Trainer'}
            </p>
          </div>
        </div>
      </div>

      {/* Menu de Navegação */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-custom">
        <ul className="space-y-1 px-3">
          {/* Ações Rápidas para Trainer */}
          {isTrainer && !(isCollapsed && !isMobile) && (
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
                Ações Rápidas
              </p>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start gap-2 border-dashed hover:border-solid hover:bg-blue-50 transition-all"
                  onClick={() => handleNavigation('/trainer/students/add')}
                >
                  <Plus className="h-4 w-4" />
                  <span className="truncate">Novo Aluno</span>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start gap-2 border-dashed hover:border-solid hover:bg-green-50 transition-all"
                  onClick={() => handleNavigation('/trainer/workouts/create')}
                >
                  <Plus className="h-4 w-4" />
                  <span className="truncate">Novo Treino</span>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start gap-2 border-dashed hover:border-solid hover:bg-purple-50 transition-all"
                  onClick={() => handleNavigation('/trainer/exercises/create')}
                >
                  <Plus className="h-4 w-4" />
                  <span className="truncate">Novo Exercício</span>
                </Button>
              </div>
            </div>
          )}

          {/* Items do Menu */}
          {menuItems.map((item) => {
            const isActive = currentPath === item.path || 
                           (item.path !== '/trainer/dashboard' && item.path !== '/student/dashboard' && 
                            currentPath.startsWith(item.path));
            
            const Icon = item.icon;
            
            return (
              <li key={item.id}>
                <Button
                  variant="ghost"
                  onClick={() => handleNavigation(item.path)}
                  className={cn(
                    'w-full justify-start h-11 px-3 transition-all duration-200',
                    'hover:bg-gray-100 focus-ring',
                    isActive && (isStudent ? 'bg-blue-50 text-blue-600 hover:bg-blue-100' : 'bg-green-50 text-green-600 hover:bg-green-100'),
                    isCollapsed && !isMobile && 'px-2 justify-center'
                  )}
                  aria-label={`Navegar para ${item.label}`}
                  title={isCollapsed && !isMobile ? item.label : undefined}
                >
                  <Icon className={cn(
                    'h-5 w-5 flex-shrink-0',
                    isActive && (isStudent ? 'text-blue-600' : 'text-green-600'),
                    isCollapsed && !isMobile ? 'mr-0' : 'mr-3'
                  )} />
                  <span className={cn(
                    'font-medium truncate transition-opacity duration-200',
                    isCollapsed && !isMobile ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
                  )}>
                    {item.label}
                  </span>
                  {item.badge && !(isCollapsed && !isMobile) && (
                    <span className={cn(
                      'ml-auto px-2 py-1 text-xs rounded-full font-medium flex-shrink-0',
                      isStudent ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                    )}>
                      {item.badge}
                    </span>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Divisor */}
      <Separator />

      {/* Menu Inferior */}
      <div className="p-3 space-y-1">
        {/* Botão Colapsar/Expandir (apenas desktop) */}
        {!isMobile && (
          <Button
            variant="ghost"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              'w-full justify-start h-10 px-3 hover:bg-gray-100 transition-all',
              isCollapsed && 'px-2 justify-center'
            )}
            aria-label={isCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
            title={isCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 mr-3" />
                <span className="font-medium">Colapsar</span>
              </>
            )}
          </Button>
        )}
        
        <Button
          variant="ghost"
          onClick={() => handleNavigation('/profile')}
          className={cn(
            'w-full justify-start h-10 px-3 hover:bg-gray-100 transition-all focus-ring',
            isCollapsed && !isMobile && 'px-2 justify-center'
          )}
          aria-label="Configurações do perfil"
          title={isCollapsed && !isMobile ? 'Configurações' : undefined}
        >
          <Settings className={cn(
            'h-4 w-4 flex-shrink-0',
            isCollapsed && !isMobile ? 'mr-0' : 'mr-3'
          )} />
          <span className={cn(
            'font-medium transition-opacity duration-200',
            isCollapsed && !isMobile ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
          )}>
            Configurações
          </span>
        </Button>
        
        <Button
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            'w-full justify-start h-10 px-3 hover:bg-red-50 hover:text-red-600 transition-all text-gray-700 focus-ring',
            isCollapsed && !isMobile && 'px-2 justify-center'
          )}
          aria-label="Sair da conta"
          title={isCollapsed && !isMobile ? 'Sair' : undefined}
        >
          <LogOut className={cn(
            'h-4 w-4 flex-shrink-0',
            isCollapsed && !isMobile ? 'mr-0' : 'mr-3'
          )} />
          <span className={cn(
            'font-medium transition-opacity duration-200',
            isCollapsed && !isMobile ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
          )}>
            Sair
          </span>
        </Button>
      </div>
    </div>
  );

  // Desktop Sidebar
  if (!isMobile && window.innerWidth >= 1024) {
    return (
      <aside className={cn(
        'bg-white border-r border-gray-200 flex flex-col h-screen transition-all duration-300 shadow-card',
        isCollapsed ? 'w-16' : 'w-64',
        className
      )}>
        <SidebarContent />
      </aside>
    );
  }

  // Mobile Sidebar (Sheet/Drawer)
  return (
    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="lg:hidden fixed top-4 left-4 z-50 bg-white shadow-card-hover p-2"
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0">
        <div className="h-full bg-white">
          <SidebarContent />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default Sidebar;
