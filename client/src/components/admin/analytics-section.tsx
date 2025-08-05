import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { 
  TrendingUp, 
  Users, 
  Activity, 
  Clock,
  Target,
  Award,
  Calendar,
  BarChart3,
  Download,
  Filter,
  RefreshCw,
  TrendingDown,
  Minus
} from 'lucide-react';

export function AnalyticsSection() {
  const [dateRange, setDateRange] = useState('30d'); // 7d, 30d, 90d, 1y
  const [metricType, setMetricType] = useState('all');

  // Query para métricas de performance
  const {
    data: performanceMetrics = [],
    isLoading: metricsLoading,
    error: metricsError,
    refetch: refetchMetrics
  } = useQuery({
    queryKey: ['performance-metrics', dateRange],
    queryFn: async () => {
      console.log('📊 Carregando métricas de performance do Supabase...');
      
      try {
        const response = await analyticsService.getPerformanceMetrics({ 
          dateRange,
          includeComparison: true 
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar métricas');
        }
        
        console.log('✅ Métricas carregadas:', response.data);
        return response.data;
      } catch (error) {
        console.error('❌ Erro ao carregar métricas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para top performers
  const {
    data: topPerformers = [],
    isLoading: performersLoading,
    error: performersError
  } = useQuery({
    queryKey: ['top-performers', dateRange],
    queryFn: async () => {
      console.log('🏆 Carregando top performers do Supabase...');
      
      try {
        const response = await analyticsService.getTopPerformers({ 
          dateRange,
          limit: 10 
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar top performers');
        }
        
        console.log('✅ Top performers carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar top performers:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutos
    retry: 3
  });

  // Query para exercícios populares
  const {
    data: popularExercises = [],
    isLoading: exercisesLoading,
    error: exercisesError
  } = useQuery({
    queryKey: ['popular-exercises', dateRange],
    queryFn: async () => {
      console.log('💪 Carregando exercícios populares do Supabase...');
      
      try {
        const response = await analyticsService.getPopularExercises({ 
          dateRange,
          limit: 15 
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar exercícios populares');
        }
        
        console.log('✅ Exercícios populares carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar exercícios populares:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 15, // 15 minutos
    retry: 3
  });

  // Query para dados de trend/gráficos
  const {
    data: trendData,
    isLoading: trendLoading,
    error: trendError
  } = useQuery({
    queryKey: ['analytics-trends', dateRange, metricType],
    queryFn: async () => {
      console.log('📈 Carregando dados de tendência do Supabase...');
      
      try {
        const response = await analyticsService.getTrendData({ 
          dateRange,
          metricType: metricType !== 'all' ? metricType : undefined 
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar dados de tendência');
        }
        
        console.log('✅ Dados de tendência carregados:', response.data);
        return response.data;
      } catch (error) {
        console.error('❌ Erro ao carregar dados de tendência:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutos
    retry: 3
  });

  const monthlyGoals = [
    { student: 'João Silva', goal: 'Perder 5kg', progress: 80, status: 'on_track' },
    { student: 'Ana Costa', goal: 'Ganhar massa', progress: 65, status: 'on_track' },
    { student: 'Carlos Mendes', goal: 'Aumentar força', progress: 40, status: 'behind' },
    { student: 'Maria Santos', goal: 'Melhorar resistência', progress: 95, status: 'ahead' }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-gray-500" />;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const formatMetricValue = (metric: any) => {
    if (!metric) return '-';
    
    switch (metric.type) {
      case 'percentage':
        return `${metric.value}%`;
      case 'rating':
        return `${metric.value}/5`;
      case 'duration':
        return `${metric.value}min`;
      case 'count':
        return metric.value.toLocaleString('pt-BR');
      default:
        return metric.value?.toString() || '-';
    }
  };

  const formatChange = (change: any) => {
    if (!change) return 'Sem dados';
    
    const prefix = change.value > 0 ? '+' : '';
    const suffix = change.type === 'percentage' ? '%' : 
                   change.type === 'duration' ? 'min' : '';
    
    return `${prefix}${change.value}${suffix} este período`;
  };

  const getDateRangeLabel = (range: string) => {
    switch (range) {
      case '7d': return 'Últimos 7 dias';
      case '30d': return 'Últimos 30 dias';
      case '90d': return 'Últimos 90 dias';
      case '1y': return 'Último ano';
      default: return range;
    }
  };

  if (metricsLoading || performersLoading || exercisesLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando analytics..." />
      </div>
    );
  }

  if (metricsError || performersError || exercisesError) {
    toast.error('Erro ao carregar dados de analytics');
  }

  const getGoalStatusBadge = (status: string) => {
    switch (status) {
      case 'ahead':
        return <Badge className="bg-green-100 text-green-800">Adiantado</Badge>;
      case 'on_track':
        return <Badge className="bg-blue-100 text-blue-800">No Prazo</Badge>;
      case 'behind':
        return <Badge className="bg-red-100 text-red-800">Atrasado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Relatórios e Analytics</h3>
            <p className="text-gray-600">Análises detalhadas de performance e engajamento</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
            <Button className="bg-gradient-to-r from-primary to-secondary text-white hover:shadow-lg">
              <Download className="w-4 h-4 mr-2" />
              Exportar Relatório
            </Button>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {performanceMetrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className={`p-3 ${metric.color} bg-opacity-10 rounded-xl`}>
                    <Icon className={`w-6 h-6 ${metric.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm text-gray-600">{metric.title}</div>
                    <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                    <div className="text-xs text-green-600 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {metric.change}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Evolução de Engajamento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                <div className="font-medium">Gráfico de Linha</div>
                <div className="text-sm">Engajamento dos últimos 6 meses</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Faixa Etária</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-br from-green-50 to-green-100 rounded-xl flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2" />
                <div className="font-medium">Gráfico de Pizza</div>
                <div className="text-sm">Idade dos alunos</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="w-5 h-5 mr-2" />
              Top Performers do Mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPerformers.map((performer, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{performer.name}</div>
                      <div className="text-sm text-gray-600">{performer.sessions} sessões</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900">{performer.completion}%</div>
                    <div className="text-sm text-green-600">{performer.improvement}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Popular Exercises */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Exercícios Mais Populares
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {popularExercises.map((exercise, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-gray-900">{exercise.name}</span>
                    {getTrendIcon(exercise.trend)}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${exercise.usage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-600">{exercise.usage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goals Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Progresso de Metas Mensais
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aluno
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Meta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progresso
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {monthlyGoals.map((goal, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{goal.student}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{goal.goal}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${goal.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-600">{goal.progress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getGoalStatusBadge(goal.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}