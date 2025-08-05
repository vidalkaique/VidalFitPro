// ===== MEUS TREINOS DO ALUNO =====
// Baseado nas imagens: abas, cards, detalhes, histórico, execução
// Seguindo @/regras: tipagem robusta, componente focado, responsivo

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Play, Clock, Calendar, CheckCircle, MoreHorizontal, Dumbbell,
  Target, TrendingUp, Star, Heart, Zap, Award, Timer,
  BarChart3, Activity, Bookmark, RefreshCw
} from 'lucide-react';

interface Workout {
  id: string;
  name: string;
  type: string;
  duration: number;
  exercises: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  status: 'scheduled' | 'completed' | 'in_progress' | 'skipped';
  scheduledDate?: string;
  completedDate?: string;
  completionRate?: number;
  calories?: number;
  notes?: string;
  isFavorite?: boolean;
}

interface WorkoutSession {
  id: string;
  workoutId: string;
  workoutName: string;
  date: string;
  duration: number;
  exercises: number;
  completedExercises: number;
  calories: number;
  rating?: number;
  notes?: string;
}

const MyWorkouts: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState('today');

  // Mock data - em produção virá da API
  const todayWorkouts: Workout[] = [
    {
      id: '1',
      name: 'Treino de Pernas',
      type: 'Força',
      duration: 60,
      exercises: 8,
      difficulty: 'medium',
      category: 'Pernas',
      status: 'scheduled',
      scheduledDate: '2024-01-15T16:00:00',
      isFavorite: true
    },
    {
      id: '2',
      name: 'Cardio HIIT',
      type: 'Cardio',
      duration: 30,
      exercises: 6,
      difficulty: 'hard',
      category: 'Cardio',
      status: 'scheduled',
      scheduledDate: '2024-01-15T18:00:00'
    }
  ];

  const weekWorkouts: Workout[] = [
    ...todayWorkouts,
    {
      id: '3',
      name: 'Treino de Peito',
      type: 'Força',
      duration: 55,
      exercises: 7,
      difficulty: 'medium',
      category: 'Peito',
      status: 'completed',
      completedDate: '2024-01-14T16:30:00',
      completionRate: 100,
      calories: 280
    },
    {
      id: '4',
      name: 'Treino de Costas',
      type: 'Força',
      duration: 50,
      exercises: 6,
      difficulty: 'medium',
      category: 'Costas',
      status: 'completed',
      completedDate: '2024-01-13T17:00:00',
      completionRate: 95,
      calories: 260
    }
  ];

  const workoutHistory: WorkoutSession[] = [
    {
      id: '1',
      workoutId: '3',
      workoutName: 'Treino de Peito',
      date: '2024-01-14',
      duration: 55,
      exercises: 7,
      completedExercises: 7,
      calories: 280,
      rating: 5,
      notes: 'Ótimo treino! Consegui aumentar a carga no supino.'
    },
    {
      id: '2',
      workoutId: '4',
      workoutName: 'Treino de Costas',
      date: '2024-01-13',
      duration: 50,
      exercises: 6,
      completedExercises: 6,
      calories: 260,
      rating: 4
    },
    {
      id: '3',
      workoutId: '1',
      workoutName: 'Treino de Pernas',
      date: '2024-01-12',
      duration: 62,
      exercises: 8,
      completedExercises: 8,
      calories: 320,
      rating: 5
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Fácil';
      case 'medium': return 'Médio';
      case 'hard': return 'Difícil';
      default: return difficulty;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-orange-100 text-orange-800';
      case 'skipped': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Agendado';
      case 'completed': return 'Concluído';
      case 'in_progress': return 'Em Andamento';
      case 'skipped': return 'Pulado';
      default: return status;
    }
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const startWorkout = (workoutId: string) => {
    setLocation(`/student/workouts/${workoutId}/execute`);
  };

  const viewWorkoutDetails = (workoutId: string) => {
    setLocation(`/student/workouts/${workoutId}`);
  };

  const headerActions = [
    {
      id: 'view-calendar',
      label: 'Ver Calendário',
      icon: Calendar,
      variant: 'outline' as const,
      onClick: () => setLocation('/student/calendar')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Meus Treinos', active: true }
  ];

  const renderWorkoutCard = (workout: Workout) => (
    <Card key={workout.id} className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-lg">{workout.name}</h3>
              {workout.isFavorite && (
                <Heart className="h-4 w-4 fill-red-500 text-red-500" />
              )}
            </div>
            <p className="text-gray-600 text-sm mb-3">{workout.type} • {workout.category}</p>
            
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {workout.duration}min
              </span>
              <span className="flex items-center gap-1">
                <Dumbbell className="h-4 w-4" />
                {workout.exercises} exercícios
              </span>
              {workout.calories && (
                <span className="flex items-center gap-1">
                  <Zap className="h-4 w-4" />
                  {workout.calories}cal
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <Badge className={getStatusColor(workout.status)}>
              {getStatusLabel(workout.status)}
            </Badge>
            <Badge variant="outline" className={getDifficultyColor(workout.difficulty)}>
              {getDifficultyLabel(workout.difficulty)}
            </Badge>
          </div>
        </div>

        {workout.scheduledDate && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <Calendar className="h-4 w-4 inline mr-1" />
              Agendado para {formatTime(workout.scheduledDate)}
            </p>
          </div>
        )}

        {workout.completionRate !== undefined && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Progresso</span>
              <span className="font-medium">{workout.completionRate}%</span>
            </div>
            <Progress value={workout.completionRate} className="h-2" />
          </div>
        )}

        <div className="flex gap-2">
          {workout.status === 'scheduled' && (
            <Button 
              className="flex-1" 
              onClick={() => startWorkout(workout.id)}
            >
              <Play className="h-4 w-4 mr-2" />
              Iniciar Treino
            </Button>
          )}
          
          {workout.status === 'completed' && (
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => startWorkout(workout.id)}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Repetir Treino
            </Button>
          )}
          
          <Button 
            variant="outline" 
            onClick={() => viewWorkoutDetails(workout.id)}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderHistoryCard = (session: WorkoutSession) => (
    <Card key={session.id} className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2">{session.workoutName}</h3>
            <p className="text-gray-600 text-sm mb-3">
              {new Date(session.date).toLocaleDateString('pt-BR')}
            </p>
            
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {session.duration}min
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                {session.completedExercises}/{session.exercises} exercícios
              </span>
              <span className="flex items-center gap-1">
                <Zap className="h-4 w-4" />
                {session.calories}cal
              </span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {session.rating && (
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < session.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {session.notes && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700">{session.notes}</p>
          </div>
        )}

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => viewWorkoutDetails(session.workoutId)}
          >
            Ver Detalhes
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => startWorkout(session.workoutId)}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Repetir
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Meus Treinos"
          subtitle="Acompanhe seus treinos e progresso"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">2</p>
                      <p className="text-sm text-gray-600">Hoje</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">4</p>
                      <p className="text-sm text-gray-600">Esta Semana</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-full">
                      <Activity className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">127</p>
                      <p className="text-sm text-gray-600">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-full">
                      <TrendingUp className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">12</p>
                      <p className="text-sm text-gray-600">Sequência</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs Navigation */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="today">Hoje</TabsTrigger>
                <TabsTrigger value="week">Esta Semana</TabsTrigger>
                <TabsTrigger value="history">Histórico</TabsTrigger>
              </TabsList>

              <TabsContent value="today" className="space-y-4">
                {todayWorkouts.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum treino hoje</h3>
                      <p className="text-gray-600">Aproveite para descansar ou agende um treino.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {todayWorkouts.map(renderWorkoutCard)}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="week" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {weekWorkouts.map(renderWorkoutCard)}
                </div>
              </TabsContent>

              <TabsContent value="history" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {workoutHistory.map(renderHistoryCard)}
                </div>
                
                <div className="text-center">
                  <Button variant="outline">Carregar Mais</Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default MyWorkouts;
