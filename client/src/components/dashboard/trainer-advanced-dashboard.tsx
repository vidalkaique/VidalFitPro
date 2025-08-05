import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentsService, appointmentsService, analyticsService, messagesService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { toast } from 'sonner';
import { 
  Users, Calendar as CalendarIcon, TrendingUp, Award, 
  Activity, Clock, MessageSquare, Target, BookOpen, 
  ChevronRight, BarChart3, Zap, Heart, Eye,
  Bell, CheckCircle, AlertCircle, Filter, Search
} from 'lucide-react';

interface Student {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  joinDate: string;
  lastActivity: string;
  progressScore: number;
  currentGoal: string;
  nextWorkout: string;
  completedWorkouts: number;
  totalWorkouts: number;
  status: 'active' | 'inactive' | 'pending';
}

interface Appointment {
  id: number;
  studentId: number;
  studentName: string;
  type: 'workout' | 'assessment' | 'consultation';
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

interface QuickStat {
  label: string;
  value: string;
  trend: 'up' | 'down' | 'stable';
  trendValue: string;
  icon: React.ReactNode;
  color: string;
}

const TrainerAdvancedDashboard: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      console.log('📊 Carregando dados do dashboard avançado...');
      
      const queryClient = useQueryClient();
      const trainerId = 1; // Seria obtido do contexto de autenticação

      // Query para carregar estudantes do trainer
      const {
        data: students = [],
        isLoading: isLoadingStudents,
        error: studentsError,
        refetch: refetchStudents
      } = useQuery({
        queryKey: ['trainer-students', trainerId],
        queryFn: async () => {
          console.log('🎓 Carregando estudantes do Supabase...');
          
          try {
            const response = await studentsService.getTrainerStudents({
              trainerId,
              status: 'active',
              limit: 50,
              orderBy: 'lastActivity:desc'
            });
            
            if (!response.success) {
              throw new Error(response.error || 'Erro ao carregar estudantes');
            }
            
            console.log('✅ Estudantes carregados:', response.data?.length);
            return response.data || [];
          } catch (error) {
            console.error('❌ Erro ao carregar estudantes:', error);
            throw error;
          }
        },
        staleTime: 1000 * 60 * 5, // 5 minutos
        retry: 3
      });

      // Query para carregar agendamentos do trainer
      const {
        data: appointments = [],
        isLoading: isLoadingAppointments,
        error: appointmentsError
      } = useQuery({
        queryKey: ['trainer-appointments', trainerId],
        queryFn: async () => {
          console.log('📅 Carregando agendamentos do trainer do Supabase...');
          
          try {
            const response = await appointmentsService.getTrainerAppointments({
              trainerId,
              date: new Date().toISOString().split('T')[0],
              status: ['scheduled', 'confirmed'],
              limit: 10,
              orderBy: 'time:asc'
            });
            
            if (!response.success) {
              throw new Error(response.error || 'Erro ao carregar agendamentos');
            }
            
            console.log('✅ Agendamentos carregados:', response.data?.length);
            return response.data || [];
          } catch (error) {
            console.error('❌ Erro ao carregar agendamentos:', error);
            throw error;
          }
        },
        staleTime: 1000 * 60 * 2, // 2 minutos
        retry: 3
      });

      // Query para carregar analytics/estatísticas
      const {
        data: analytics = {},
        isLoading: isLoadingAnalytics,
        error: analyticsError
      } = useQuery({
        queryKey: ['trainer-analytics', trainerId],
        queryFn: async () => {
          console.log('📈 Carregando analytics do trainer do Supabase...');
          
          try {
            const response = await analyticsService.getTrainerAnalytics(trainerId);
            
            if (!response.success) {
              throw new Error(response.error || 'Erro ao carregar analytics');
            }
            
            console.log('✅ Analytics carregados');
            return response.data || {};
          } catch (error) {
            console.error('❌ Erro ao carregar analytics:', error);
            throw error;
          }
        },
        staleTime: 1000 * 60 * 10, // 10 minutos
        retry: 3
      });

      // Query para carregar mensagens não lidas
      const {
        data: unreadMessages = [],
        isLoading: isLoadingMessages
      } = useQuery({
        queryKey: ['trainer-unread-messages', trainerId],
        queryFn: async () => {
          console.log('💬 Carregando mensagens não lidas do Supabase...');
          
          try {
            const response = await messagesService.getUnreadMessages({
              recipientId: trainerId,
              recipientType: 'trainer',
              limit: 10,
              orderBy: 'date:desc'
            });
            
            if (!response.success) {
              throw new Error(response.error || 'Erro ao carregar mensagens');
            }
            
            console.log('✅ Mensagens não lidas carregadas:', response.data?.length);
            return response.data || [];
          } catch (error) {
            console.error('❌ Erro ao carregar mensagens:', error);
            throw error;
          }
        },
        staleTime: 1000 * 60 * 1, // 1 minuto
        retry: 3
      });

      // Mutation para marcar agendamento como concluído
      const completeAppointmentMutation = useMutation({
        mutationFn: async (appointmentId: number) => {
          console.log('✅ Marcando agendamento como concluído:', appointmentId);
          
          const response = await appointmentsService.completeAppointment(appointmentId);
          
          if (!response.success) {
            throw new Error(response.error || 'Erro ao concluir agendamento');
          }
          
          return response.data;
        },
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['trainer-appointments'] });
          queryClient.invalidateQueries({ queryKey: ['trainer-analytics'] });
          toast.success('Agendamento concluído!');
        },
        onError: (error: any) => {
          console.error('❌ Erro ao concluir agendamento:', error);
          toast.error(error.message || 'Erro ao concluir agendamento');
        }
      });

      // Mutation para enviar mensagem rápida
      const sendQuickMessageMutation = useMutation({
        mutationFn: async ({ studentId, message }: { studentId: number; message: string }) => {
          console.log('💬 Enviando mensagem rápida:', studentId);
          
          const response = await messagesService.sendMessage({
            senderId: trainerId,
            senderType: 'trainer',
            recipientId: studentId,
            recipientType: 'student',
            subject: 'Mensagem Rápida',
            content: message,
            priority: 'medium'
          });
          
          if (!response.success) {
            throw new Error(response.error || 'Erro ao enviar mensagem');
          }
          
          return response.data;
        },
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['trainer-unread-messages'] });
          toast.success('Mensagem enviada!');
        },
        onError: (error: any) => {
          console.error('❌ Erro ao enviar mensagem:', error);
          toast.error(error.message || 'Erro ao enviar mensagem');
        }
      });

      setStudents(students);
      setTodayAppointments(appointments);
      setUpcomingAppointments([]);
      
      console.log('✅ Dados do dashboard carregados');
    } catch (error) {
      console.error('❌ Erro ao carregar dashboard:', error);
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const getQuickStats = (): QuickStat[] => {
    const activeStudents = students.filter(s => s.status === 'active').length;
    const todayWorkouts = todayAppointments.filter(a => a.type === 'workout').length;
    const completionRate = students.length > 0 
      ? Math.round((students.reduce((acc, s) => acc + (s.completedWorkouts / s.totalWorkouts), 0) / students.length) * 100)
      : 0;
    const avgProgress = students.length > 0
      ? Math.round(students.reduce((acc, s) => acc + s.progressScore, 0) / students.length)
      : 0;

    return [
      {
        label: 'Alunos Ativos',
        value: activeStudents.toString(),
        trend: 'up',
        trendValue: '+12%',
        icon: <Users className="w-5 h-5" />,
        color: 'text-blue-600'
      },
      {
        label: 'Treinos Hoje',
        value: todayWorkouts.toString(),
        trend: 'up',
        trendValue: '+8%',
        icon: <Activity className="w-5 h-5" />,
        color: 'text-green-600'
      },
      {
        label: 'Taxa de Conclusão',
        value: `${completionRate}%`,
        trend: 'up',
        trendValue: '+5%',
        icon: <Target className="w-5 h-5" />,
        color: 'text-purple-600'
      },
      {
        label: 'Progresso Médio',
        value: `${avgProgress}%`,
        trend: 'up',
        trendValue: '+15%',
        icon: <TrendingUp className="w-5 h-5" />,
        color: 'text-orange-600'
      }
    ];
  };

  const getAppointmentTypeIcon = (type: string) => {
    switch (type) {
      case 'workout':
        return <Activity className="w-4 h-4 text-blue-600" />;
      case 'assessment':
        return <BarChart3 className="w-4 h-4 text-green-600" />;
      case 'consultation':
        return <MessageSquare className="w-4 h-4 text-purple-600" />;
      default:
        return <CalendarIcon className="w-4 h-4 text-gray-600" />;
    }
  };

  const getAppointmentTypeBadge = (type: string) => {
    switch (type) {
      case 'workout':
        return <Badge className="bg-blue-100 text-blue-800">Treino</Badge>;
      case 'assessment':
        return <Badge className="bg-green-100 text-green-800">Avaliação</Badge>;
      case 'consultation':
        return <Badge className="bg-purple-100 text-purple-800">Consulta</Badge>;
      default:
        return <Badge variant="outline">Outro</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'scheduled':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'cancelled':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStudentStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'border-l-green-500';
      case 'inactive':
        return 'border-l-yellow-500';
      case 'pending':
        return 'border-l-red-500';
      default:
        return 'border-l-gray-500';
    }
  };

  const isLoading = isLoadingStudents || isLoadingAppointments || isLoadingAnalytics || isLoadingMessages;

  // Calcula quick stats baseado nos dados reais
  const quickStats = [
    {
      label: 'Alunos Ativos',
      value: students.filter(s => s.status === 'active').length.toString(),
      trend: 'up' as const,
      trendValue: '+3',
      icon: <Users className="w-5 h-5" />,
      color: 'text-blue-600 bg-blue-100'
    },
    {
      label: 'Sessões Hoje',
      value: todayAppointments.length.toString(),
      trend: 'stable' as const,
      trendValue: '0',
      icon: <Calendar className="w-5 h-5" />,
      color: 'text-green-600 bg-green-100'
    },
    {
      label: 'Receita Mensal',
      value: analytics.monthlyRevenue || 'R$ 0',
      trend: analytics.revenueTrend || 'stable' as const,
      trendValue: analytics.revenueTrendValue || '0%',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-purple-600 bg-purple-100'
    },
    {
      label: 'Avaliação Média',
      value: analytics.averageRating || '0.0',
      trend: analytics.ratingTrend || 'stable' as const,
      trendValue: analytics.ratingTrendValue || '0',
      icon: <Star className="w-5 h-5" />,
      color: 'text-yellow-600 bg-yellow-100'
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando dashboard avançado do trainer..." />
      </div>
    );
  }

  if (studentsError || appointmentsError || analyticsError) {
    toast.error('Erro ao carregar dados do dashboard');
  }

  const quickStats = getQuickStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Avançado</h2>
          <p className="text-gray-600">
            Visão completa dos seus alunos e atividades
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
          <Button>
            <CalendarIcon className="w-4 h-4 mr-2" />
            Nova Consulta
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <div className="flex items-center space-x-1 text-sm">
                    <TrendingUp className="w-3 h-3 text-green-500" />
                    <span className="text-green-500">{stat.trendValue}</span>
                    <span className="text-gray-500">vs mês anterior</span>
                  </div>
                </div>
                <div className={`${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="students">Alunos</TabsTrigger>
          <TabsTrigger value="schedule">Agenda</TabsTrigger>
          <TabsTrigger value="analytics">Análises</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's Schedule */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CalendarIcon className="w-5 h-5 mr-2" />
                    Agenda de Hoje
                  </CardTitle>
                  <CardDescription>
                    {todayAppointments.length} agendamentos para hoje
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {todayAppointments.map((appointment) => (
                      <div 
                        key={appointment.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-3">
                          {getAppointmentTypeIcon(appointment.type)}
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-medium">{appointment.studentName}</p>
                              {getAppointmentTypeBadge(appointment.type)}
                            </div>
                            <p className="text-sm text-gray-500">
                              {appointment.time} - {appointment.duration}min
                            </p>
                            {appointment.notes && (
                              <p className="text-xs text-gray-600 mt-1">
                                {appointment.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(appointment.status)}
                          <Button
                            size="sm"
                            onClick={() => handleCompleteAppointment(appointment.id)}
                            disabled={appointment.status === 'completed' || completeAppointmentMutation.isPending}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            {completeAppointmentMutation.isPending ? 'Concluindo...' : 'Concluir'}
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    {todayAppointments.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Nenhum compromisso agendado para hoje</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions & Calendar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Ações Rápidas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="w-4 h-4 mr-2" />
                    Novo Aluno
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Criar Treino
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Nova Avaliação
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Enviar Mensagem
                  </Button>
                </CardContent>
              </Card>

              {/* Mini Calendar */}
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

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Atividade Recente dos Alunos</CardTitle>
              <CardDescription>
                Últimas atividades e progressos dos seus alunos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {students.slice(0, 5).map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarImage src={student.avatar} />
                        <AvatarFallback>
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-sm text-gray-500">
                          {student.completedWorkouts}/{student.totalWorkouts} treinos • {student.progressScore}% progresso
                        </p>
                        <p className="text-xs text-gray-600">
                          Última atividade: {new Date(student.lastActivity).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Progress value={student.progressScore} className="w-24 mb-1" />
                      <Badge 
                        variant={student.status === 'active' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {student.status === 'active' ? 'Ativo' : 
                         student.status === 'inactive' ? 'Inativo' : 'Pendente'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Gestão de Alunos</CardTitle>
                  <CardDescription>
                    {students.length} alunos cadastrados
                  </CardDescription>
                </div>
                <Button>
                  <Users className="w-4 h-4 mr-2" />
                  Novo Aluno
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {students.map((student) => (
                  <div 
                    key={student.id} 
                    className={`border-l-4 ${getStudentStatusColor(student.status)} p-4 border rounded-lg hover:bg-gray-50`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={student.avatar} />
                          <AvatarFallback>
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium">{student.name}</h4>
                          <p className="text-sm text-gray-500">{student.email}</p>
                          <p className="text-xs text-gray-600">
                            Membro desde {new Date(student.joinDate).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right space-y-2">
                        <div className="flex items-center space-x-2">
                          <Progress value={student.progressScore} className="w-32" />
                          <span className="text-sm font-medium">{student.progressScore}%</span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {student.completedWorkouts}/{student.totalWorkouts} treinos
                        </p>
                        <Badge 
                          variant={student.status === 'active' ? 'default' : 'secondary'}
                        >
                          {student.status === 'active' ? 'Ativo' : 
                           student.status === 'inactive' ? 'Inativo' : 'Pendente'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-sm"><strong>Meta atual:</strong> {student.currentGoal}</p>
                      <p className="text-sm"><strong>Próximo treino:</strong> {student.nextWorkout}</p>
                    </div>
                    
                    <div className="flex justify-end space-x-2 mt-3">
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-1" />
                        Ver Perfil
                      </Button>
                      <Button size="sm" variant="outline">
                        <MessageSquare className="w-4 h-4 mr-1" />
                        Mensagem
                      </Button>
                      <Button size="sm" variant="outline">
                        <BookOpen className="w-4 h-4 mr-1" />
                        Treino
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Próximos Agendamentos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingAppointments.map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getAppointmentTypeIcon(appointment.type)}
                        <div>
                          <p className="font-medium">{appointment.studentName}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(appointment.date).toLocaleDateString('pt-BR')} às {appointment.time}
                          </p>
                        </div>
                      </div>
                      {getAppointmentTypeBadge(appointment.type)}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Calendário Completo</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  className="rounded-md border w-full"
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Métricas de Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Taxa de Retenção</span>
                    <span className="font-bold">89%</span>
                  </div>
                  <Progress value={89} />
                  
                  <div className="flex justify-between items-center">
                    <span>Satisfação dos Alunos</span>
                    <span className="font-bold">94%</span>
                  </div>
                  <Progress value={94} />
                  
                  <div className="flex justify-between items-center">
                    <span>Taxa de Conclusão de Treinos</span>
                    <span className="font-bold">{getQuickStats()[2].value}</span>
                  </div>
                  <Progress value={parseInt(getQuickStats()[2].value)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Crescimento Mensal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Novos Alunos</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="font-bold">+23%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Receita</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="font-bold">+18%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Treinos Realizados</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="font-bold">+12%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TrainerAdvancedDashboard;
