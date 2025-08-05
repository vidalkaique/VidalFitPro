import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  UserPlus,
  Plus,
  CalendarPlus,
  FileText,
  BarChart3,
  Activity,
  RefreshCw
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService, userService } from '@/services/supabase-api';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { toast } from 'sonner';

export function OverviewSection() {
  // Query para estatísticas do dashboard
  const {
    data: dashboardStats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats
  } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      console.log('📊 Carregando estatísticas do dashboard...');
      
      try {
        const response = await analyticsService.getDashboardStats();
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar estatísticas');
        }
        
        console.log('✅ Estatísticas carregadas:', response.data);
        return response.data;
      } catch (error) {
        console.error('❌ Erro ao carregar estatísticas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para atividades recentes
  const {
    data: recentActivities = [],
    isLoading: activitiesLoading,
    error: activitiesError
  } = useQuery({
    queryKey: ['recent-activities'],
    queryFn: async () => {
      console.log('🔄 Carregando atividades recentes...');
      
      try {
        const response = await analyticsService.getRecentActivities({ limit: 10 });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar atividades');
        }
        
        console.log('✅ Atividades recentes carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar atividades:', error);
        // Fallback para dados vazios em caso de erro
        return [];
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 2
  });

  // Formatação das estatísticas
  const formatStats = (stats: any) => {
    if (!stats) return [];
    
    return [
      {
        title: 'Total de Alunos',
        value: stats.totalStudents?.toString() || '0',
        change: stats.studentsGrowth ? `${stats.studentsGrowth > 0 ? '+' : ''}${stats.studentsGrowth}% este mês` : 'Sem dados',
        icon: Users,
        color: 'bg-primary'
      },
      {
        title: 'Sessões Mensais',
        value: stats.monthlySessions?.toString() || '0',
        change: stats.sessionsGrowth ? `${stats.sessionsGrowth > 0 ? '+' : ''}${stats.sessionsGrowth}% este mês` : 'Sem dados',
        icon: Calendar,
        color: 'bg-secondary'
      },
      {
        title: 'Receita Mensal',
        value: stats.monthlyRevenue ? `R$ ${stats.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'R$ 0,00',
        change: stats.revenueGrowth ? `${stats.revenueGrowth > 0 ? '+' : ''}${stats.revenueGrowth}% este mês` : 'Sem dados',
        icon: DollarSign,
        color: 'bg-warning'
      },
      {
        title: 'Taxa de Retenção',
        value: stats.retentionRate ? `${stats.retentionRate}%` : '0%',
        change: stats.retentionGrowth ? `${stats.retentionGrowth > 0 ? '+' : ''}${stats.retentionGrowth}% este mês` : 'Sem dados',
        icon: TrendingUp,
        color: 'bg-success'
      }
    ];
  };

  const stats = formatStats(dashboardStats);

  const quickActions = [
    {
      icon: UserPlus,
      label: 'Novo Aluno',
      color: 'bg-primary',
      action: () => {
        // Navegar para página de cadastro de aluno
        window.location.href = '/students/new';
      }
    },
    {
      icon: Plus,
      label: 'Novo Treino',
      color: 'bg-secondary',
      action: () => {
        // Navegar para página de criação de treino
        window.location.href = '/workouts/new';
      }
    },
    {
      icon: CalendarPlus,
      label: 'Agendar',
      color: 'bg-warning',
      action: () => {
        // Navegar para página de agendamento
        window.location.href = '/appointments/new';
      }
    },
    {
      icon: FileText,
      label: 'Nova Fatura',
      color: 'bg-success',
      action: () => {
        // Navegar para página de faturamento
        window.location.href = '/financial/invoices/new';
      }
    }
  ];

  // Loading state
  if (statsLoading || activitiesLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando dados do dashboard..." />
      </div>
    );
  }

  // Error state com fallback
  if (statsError) {
    toast.error('Erro ao carregar dados do dashboard');
  }

  return (
    <div>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className={`p-3 ${stat.color} bg-opacity-10 rounded-xl`}>
                    <Icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm text-gray-600">{stat.title}</div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-green-600">{stat.change}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Evolução da Receita</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                <div className="font-medium">Gráfico de Receita</div>
                <div className="text-sm">Integração com Chart.js</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Student Growth Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Crescimento de Alunos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-8">
              Gráfico de crescimento em desenvolvimento...
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
