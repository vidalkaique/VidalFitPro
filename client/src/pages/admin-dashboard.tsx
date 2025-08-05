import { useState } from 'react';
import { AdminSidebar } from '@/components/admin/sidebar';
import { OverviewSection } from '@/components/admin/overview-section';
import { StudentsSection } from '@/components/admin/students-section';
import { WorkoutSection } from '@/components/admin/workout-section';
import { FinancialSection } from '@/components/admin/financial-section';
import { CommunicationSection } from '@/components/admin/communication-section';
import { AnalyticsSection } from '@/components/admin/analytics-section';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Menu, Bell, LogOut, User } from 'lucide-react';
import { Link } from 'wouter';

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const sectionTitles = {
    overview: 'Visão Geral',
    students: 'Gestão de Alunos',
    workouts: 'Sistema de Treinos',
    assessments: 'Centro de Avaliações',
    financial: 'Gestão Financeira',
    communication: 'Sistema de Comunicação',
    schedule: 'Agendamento Inteligente',
    reports: 'Relatórios e Analytics'
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewSection />;
      case 'students':
        return <StudentsSection />;
      case 'workouts':
        return <WorkoutSection />;
      case 'financial':
        return <FinancialSection />;
      case 'communication':
        return <CommunicationSection />;
      case 'reports':
        return <AnalyticsSection />;
      default:
        return (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="text-center py-12">
              <div className="text-6xl text-gray-300 mb-4">🚧</div>
              <h4 className="text-xl font-semibold text-gray-600 mb-2">
                {sectionTitles[activeSection as keyof typeof sectionTitles]}
              </h4>
              <p className="text-gray-500">Esta seção está em desenvolvimento</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar 
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="lg:ml-64">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
                >
                  <Menu className="w-6 h-6" />
                </Button>
                <h2 className="text-2xl font-bold text-gray-900">
                  {sectionTitles[activeSection as keyof typeof sectionTitles]}
                </h2>
              </div>
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-gray-500 hover:text-gray-700"
                >
                  <Bell className="w-6 h-6" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                    3
                  </span>
                </Button>
                <div className="flex items-center space-x-3">
                  <span className="text-gray-600">{user?.username}</span>
                  <Link href="/profile">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="text-gray-500 hover:text-gray-700"
                      title="Meu Perfil"
                    >
                      <User className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={logout}
                    className="text-gray-500 hover:text-gray-700"
                    title="Sair"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6">
          {renderSection()}
        </main>
      </div>
    </div>
  );
}
