import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutService, goalsService, messagesService, progressService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { toast } from 'sonner';
import { 
  Activity, Calendar as CalendarIcon, TrendingUp, Award, 
  Target, Clock, MessageSquare, Play, CheckCircle, 
  AlertCircle, Trophy, Flame, BarChart3, Heart, Zap
} from 'lucide-react';

interface Workout {
  id: number;
  name: string;
  type: 'strength' | 'cardio' | 'flexibility' | 'mixed';
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  scheduledDate: string;
  status: 'pending' | 'completed' | 'skipped';
  exercises: number;
  completedExercises?: number;
}

interface Goal {
  id: number;
  title: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  progress: number;
  targetDate: string;
  status: 'active' | 'completed';
}

interface Message {
  id: number;
  from: string;
  subject: string;
  date: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
}

const StudentAdvancedDashboard: React.FC = () => {
  const [upcomingWorkouts, setUpcomingWorkouts] = useState<Workout[]>([]);
  const [recentWorkouts, setRecentWorkouts] = useState<Workout[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState('overview');
  const queryClient = useQueryClient();
  const userId = 1; // Seria obtido do contexto de autenticação

  // Query para treinos agendados
  const {
    data: scheduledWorkouts = [],
    isLoading: isLoadingWorkouts,
    error: workoutsError
  } = useQuery({
    queryKey: ['scheduled-workouts', userId],
    queryFn: async () => {
      console.log('📅 Carregando treinos agendados do Supabase...');
      
      try {
        const response = await workoutService.getScheduledWorkouts({
          userId,
          status: 'pending',
          limit: 10,
          orderBy: 'scheduledDate:asc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar treinos agendados');
        }
        
        console.log('✅ Treinos agendados carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar treinos agendados:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3
  });

  // Query para treinos recentes
  const {
    data: recentWorkouts = [],
    isLoading: isLoadingRecent
  } = useQuery({
    queryKey: ['recent-workouts', userId],
    queryFn: async () => {
      console.log('📊 Carregando treinos recentes do Supabase...');
      
      try {
        const response = await workoutService.getRecentWorkouts({
          userId,
          status: 'completed',
          limit: 5,
          orderBy: 'scheduledDate:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar treinos recentes');
        }
        
        console.log('✅ Treinos recentes carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar treinos recentes:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para metas
  const {
    data: goals = [],
    isLoading: isLoadingGoals
  } = useQuery({
    queryKey: ['user-goals', userId],
    queryFn: async () => {
      console.log('🎯 Carregando metas do Supabase...');
      
      try {
        const response = await goalsService.getUserGoals(userId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar metas');
        }
        
        console.log('✅ Metas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar metas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para mensagens
  const {
    data: messages = [],
    isLoading: isLoadingMessages
  } = useQuery({
    queryKey: ['user-messages', userId],
    queryFn: async () => {
      console.log('💬 Carregando mensagens do Supabase...');
      
      try {
        const response = await messagesService.getUserMessages({
          userId,
          unreadOnly: true,
          limit: 5,
          orderBy: 'date:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar mensagens');
        }
        
        console.log('✅ Mensagens carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar mensagens:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3
  });

  // Query para progresso semanal
  const {
    data: weeklyProgress = {},
    isLoading: isLoadingProgress
  } = useQuery({
    queryKey: ['weekly-progress', userId],
    queryFn: async () => {
      console.log('📈 Carregando progresso semanal do Supabase...');
      
      try {
        const response = await progressService.getWeeklyProgress(userId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar progresso');
        }
        
        console.log('✅ Progresso semanal carregado');
        return response.data || {};
      } catch (error) {
        console.error('❌ Erro ao carregar progresso:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutos
    retry: 3
  });

  // Mutation para marcar treino como concluído
  const completeWorkoutMutation = useMutation({
    mutationFn: async (workoutId: number) => {
      console.log('✅ Marcando treino como concluído:', workoutId);
      
      const response = await workoutService.completeWorkout(workoutId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao concluir treino');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-workouts'] });
      queryClient.invalidateQueries({ queryKey: ['recent-workouts'] });
      queryClient.invalidateQueries({ queryKey: ['weekly-progress'] });
      toast.success('Treino concluído com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao concluir treino:', error);
      toast.error(error.message || 'Erro ao concluir treino');
    }
  });

  const getWorkoutTypeIcon = (type: string) => {
    switch (type) {
      case 'strength': return <Zap className="w-4 h-4 text-blue-600" />;
      case 'cardio': return <Heart className="w-4 h-4 text-red-600" />;
      case 'flexibility': return <Activity className="w-4 h-4 text-green-600" />;
      case 'mixed': return <Target className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getWorkoutTypeBadge = (type: string) => {
    switch (type) {
      case 'strength': return <Badge className="bg-blue-100 text-blue-800">Força</Badge>;
      case 'cardio': return <Badge className="bg-red-100 text-red-800">Cardio</Badge>;
      case 'flexibility': return <Badge className="bg-green-100 text-green-800">Flexibilidade</Badge>;
      case 'mixed': return <Badge className="bg-purple-100 text-purple-800">Misto</Badge>;
      default: return <Badge variant="outline">Outro</Badge>;
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return <Badge variant="outline" className="text-green-600 border-green-600">Iniciante</Badge>;
      case 'intermediate': return <Badge variant="outline" className="text-yellow-600 border-yellow-600">Intermediário</Badge>;
      case 'advanced': return <Badge variant="outline" className="text-red-600 border-red-600">Avançado</Badge>;
      default: return <Badge variant="outline">-</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-blue-600" />;
      case 'skipped': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const handleCompleteWorkout = (workoutId: number) => {
    completeWorkoutMutation.mutate(workoutId);
  };

  const unreadMessagesCount = messages.filter(m => !m.read).length;
  const completedWorkoutsThisWeek = recentWorkouts.filter(w => w.status === 'completed').length;
  const activeGoalsCount = goals.filter(g => g.status === 'active').length;

  const isLoading = isLoadingWorkouts || isLoadingRecent || isLoadingGoals || isLoadingMessages || isLoadingProgress;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando dashboard avançado..." />
      </div>
    );
  }

  if (workoutsError) {
    toast.error('Erro ao carregar dados do dashboard');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Meu Dashboard</h2>
          <p className="text-gray-600">Acompanhe seu progresso e próximos treinos</p>
        </div>
      </div>

      {/* Progress Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Peso Atual</p>
                <p className="text-2xl font-bold">74.8kg</p>
                <div className="flex items-center space-x-1 text-sm">
                  <TrendingUp className="w-3 h-3 text-green-500 transform rotate-180" />
                  <span className="text-green-500">-0.7kg</span>
                </div>
              </div>
              <BarChart3 className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Treinos Semana</p>
                <p className="text-2xl font-bold">4</p>
                <div className="flex items-center space-x-1 text-sm">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-green-500">+1</span>
                </div>
              </div>
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">RM Supino</p>
                <p className="text-2xl font-bold">80kg</p>
                <div className="flex items-center space-x-1 text-sm">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-green-500">+5kg</span>
                </div>
              </div>
              <Zap className="w-5 h-5 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Metas Ativas</p>
                <p className="text-2xl font-bold">{activeGoalsCount}</p>
                <div className="flex items-center space-x-1 text-sm">
                  <Target className="w-3 h-3 text-blue-500" />
                  <span className="text-blue-500">44% média</span>
                </div>
              </div>
              <Target className="w-5 h-5 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="workouts">Treinos</TabsTrigger>
          <TabsTrigger value="progress">Progresso</TabsTrigger>
          <TabsTrigger value="messages">
            Mensagens
            {unreadMessagesCount > 0 && (
              <Badge className="ml-2 px-2 py-0 text-xs">{unreadMessagesCount}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Next Workout */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="w-5 h-5 mr-2" />
                    Próximo Treino
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {scheduledWorkouts.length > 0 && (
                    <div className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {getWorkoutTypeIcon(scheduledWorkouts[0].type)}
                          <div>
                            <h4 className="font-medium">{scheduledWorkouts[0].name}</h4>
                            <p className="text-sm text-gray-500">
                              {scheduledWorkouts[0].duration}min • {scheduledWorkouts[0].exercises} exercícios
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getWorkoutTypeBadge(scheduledWorkouts[0].type)}
                          {getDifficultyBadge(scheduledWorkouts[0].difficulty)}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <CalendarIcon className="w-4 h-4" />
                          <span>Hoje</span>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleCompleteWorkout(scheduledWorkouts[0].id)}
                          disabled={scheduledWorkouts[0].status === 'completed' || completeWorkoutMutation.isPending}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          {completeWorkoutMutation.isPending ? 'Concluindo...' : 'Concluir'}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="text-sm">Sequência</span>
                    </div>
                    <span className="font-bold">7 dias</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm">Recordes</span>
                    </div>
                    <span className="font-bold">2</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Esta semana</span>
                    </div>
                    <span className="font-bold">{completedWorkoutsThisWeek}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Calendário</CardTitle>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Goals Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Minhas Metas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals.map((goal) => (
                  <div key={goal.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{goal.title}</h4>
                      <Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
                        {goal.status === 'active' ? 'Ativa' : 'Concluída'}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{goal.currentValue}{goal.unit} de {goal.targetValue}{goal.unit}</span>
                        <span>{goal.progress}%</span>
                      </div>
                      <Progress value={goal.progress} />
                      <p className="text-xs text-gray-500">
                        Meta: {new Date(goal.targetDate).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Other tabs with basic structure */}
        <TabsContent value="workouts">
          <Card>
            <CardHeader>
              <CardTitle>Meus Treinos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Lista completa de treinos será implementada...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress">
          <Card>
            <CardHeader>
              <CardTitle>Meu Progresso</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Gráficos e métricas detalhadas serão implementadas...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages">
          <Card>
            <CardHeader>
              <CardTitle>Mensagens</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {messages.map((message) => (
                  <div key={message.id} className={`p-3 border rounded-lg ${!message.read ? 'bg-blue-50 border-blue-200' : ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium">{message.from}</p>
                      <span className="text-xs text-gray-500">
                        {new Date(message.date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <p className="text-sm">{message.subject}</p>
                    {!message.read && (
                      <Badge className="mt-2" variant="secondary">Não lida</Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudentAdvancedDashboard;
