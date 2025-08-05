// ===== DASHBOARD DO ALUNO =====
// Baseado nas imagens: greeting, frequência, blocos de funções, cards
// Seguindo @/regras: tipagem robusta, componente focado, responsivo

import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/auth-context';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dumbbell, Calendar, Trophy, TrendingUp, Clock, 
  Target, Heart, Zap, Star, Play, CheckCircle,
  MessageCircle, Camera, FileText, Award, MapPin
} from 'lucide-react';

interface StudentStats {
  workoutsThisWeek: number;
  totalWorkouts: number;
  weeklyGoal: number;
  currentStreak: number;
  nextWorkout: {
    date: string;
    time: string;
    type: string;
  };
  achievements: number;
  completionRate: number;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  action: string;
  color: string;
  isNew?: boolean;
}

const StudentDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock data - em produção virá da API
  const stats: StudentStats = {
    workoutsThisWeek: 4,
    totalWorkouts: 127,
    weeklyGoal: 5,
    currentStreak: 12,
    nextWorkout: {
      date: 'Hoje',
      time: '16:00',
      type: 'Treino de Pernas'
    },
    achievements: 8,
    completionRate: 89
  };

  const quickActions: QuickAction[] = [
    {
      id: 'start-workout',
      title: 'Iniciar Treino',
      description: 'Comece seu treino de hoje',
      icon: Play,
      action: '/student/workouts/today',
      color: 'bg-green-500'
    },
    {
      id: 'view-progress',
      title: 'Ver Progresso',
      description: 'Acompanhe sua evolução',
      icon: TrendingUp,
      action: '/student/progress',
      color: 'bg-blue-500'
    },
    {
      id: 'upload-photos',
      title: 'Fotos de Progresso',
      description: 'Registre sua evolução',
      icon: Camera,
      action: '/student/progress/photos',
      color: 'bg-purple-500',
      isNew: true
    },
    {
      id: 'chat-trainer',
      title: 'Falar com Trainer',
      description: 'Tire suas dúvidas',
      icon: MessageCircle,
      action: '/student/messages',
      color: 'bg-orange-500'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getProgressColor = (value: number) => {
    if (value >= 90) return 'bg-green-500';
    if (value >= 70) return 'bg-blue-500';
    if (value >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const handleQuickAction = (action: string) => {
    setLocation(action);
  };

  const breadcrumbs = [
    { label: 'Dashboard', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Dashboard"
          subtitle="Acompanhe seu progresso fitness"
          breadcrumbs={breadcrumbs}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Greeting Section */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold mb-2">
                    {getGreeting()}, {user?.name?.split(' ')[0] || 'Aluno'}! 👋
                  </h1>
                  <p className="text-blue-100 mb-4">
                    Você está indo muito bem! Continue assim para alcançar seus objetivos.
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>Próximo treino: {stats.nextWorkout.date} às {stats.nextWorkout.time}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{stats.nextWorkout.type}</span>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                    <Dumbbell className="h-10 w-10" />
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Treinos Esta Semana</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats.workoutsThisWeek}<span className="text-lg text-gray-500">/{stats.weeklyGoal}</span>
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <Dumbbell className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <Progress 
                      value={(stats.workoutsThisWeek / stats.weeklyGoal) * 100} 
                      className="h-2"
                    />
                    <p className="text-sm text-gray-600 mt-2">
                      Faltam {stats.weeklyGoal - stats.workoutsThisWeek} treinos para sua meta
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Sequência Atual</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.currentStreak}</p>
                      <p className="text-sm text-orange-600 font-medium">dias consecutivos</p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <Zap className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Taxa de Conclusão</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.completionRate}%</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Target className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressColor(stats.completionRate)}`}
                        style={{ width: `${stats.completionRate}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Conquistas</p>
                      <p className="text-3xl font-bold text-gray-900">{stats.achievements}</p>
                      <p className="text-sm text-purple-600 font-medium">badges desbloqueadas</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Trophy className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Ações Rápidas</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map(action => {
                  const Icon = action.icon;
                  return (
                    <Card 
                      key={action.id} 
                      className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
                      onClick={() => handleQuickAction(action.action)}
                    >
                      <CardContent className="p-6 text-center">
                        <div className={`w-12 h-12 ${action.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center justify-center gap-2">
                          {action.title}
                          {action.isNew && (
                            <Badge variant="secondary" className="text-xs">Novo</Badge>
                          )}
                        </h3>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity & Next Workout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Next Workout */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    Próximo Treino
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-blue-900">{stats.nextWorkout.type}</h3>
                        <Badge variant="outline" className="bg-blue-100 text-blue-800">
                          {stats.nextWorkout.date}
                        </Badge>
                      </div>
                      <p className="text-sm text-blue-700 mb-3">
                        Horário: {stats.nextWorkout.time}
                      </p>
                      <Button className="w-full" onClick={() => setLocation('/student/workouts/today')}>
                        <Play className="h-4 w-4 mr-2" />
                        Iniciar Treino
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Achievements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-600" />
                    Conquistas Recentes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                      <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                        <Award className="h-5 w-5 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-yellow-900">Sequência de Ferro</p>
                        <p className="text-sm text-yellow-700">10 dias consecutivos de treino</p>
                      </div>
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Nova</Badge>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Target className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-green-900">Meta Semanal</p>
                        <p className="text-sm text-green-700">4 de 5 treinos concluídos</p>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    
                    <Button variant="outline" className="w-full mt-3" onClick={() => setLocation('/student/achievements')}>
                      Ver Todas as Conquistas
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Weekly Progress Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Progresso da Semana
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Segunda</span>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-green-600">Concluído</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Terça</span>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-green-600">Concluído</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Quarta</span>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500">Descanso</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Quinta</span>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-green-600">Concluído</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Sexta</span>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-green-600">Concluído</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Sábado</span>
                    <div className="flex items-center gap-2">
                      <Play className="h-4 w-4 text-blue-500" />
                      <span className="text-blue-600">Próximo</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Domingo</span>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500">Descanso</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default StudentDashboard;
