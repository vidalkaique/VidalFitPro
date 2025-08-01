import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Dumbbell, 
  BarChart3, 
  Users, 
  ClipboardCheck, 
  DollarSign, 
  MessageCircle, 
  Calendar, 
  BarChart 
} from 'lucide-react';

interface AdminSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ activeSection, onSectionChange, isOpen }: AdminSidebarProps) {
  const menuItems = [
    { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
    { id: 'students', label: 'Gestão de Alunos', icon: Users },
    { id: 'workouts', label: 'Sistema de Treinos', icon: Dumbbell },
    { id: 'assessments', label: 'Avaliações', icon: ClipboardCheck },
    { id: 'financial', label: 'Gestão Financeira', icon: DollarSign },
    { id: 'communication', label: 'Comunicação', icon: MessageCircle },
    { id: 'schedule', label: 'Agendamentos', icon: Calendar },
    { id: 'reports', label: 'Relatórios', icon: BarChart }
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" 
          onClick={() => onSectionChange(activeSection)}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex items-center justify-center h-16 border-b">
          <Dumbbell className="w-8 h-8 text-primary mr-2" />
          <h1 className="text-xl font-bold text-gray-900">MFITpersonal</h1>
        </div>
        
        <nav className="mt-8">
          <div className="px-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start",
                    isActive 
                      ? "bg-primary text-white hover:bg-primary/90" 
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                  onClick={() => onSectionChange(item.id)}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
}
