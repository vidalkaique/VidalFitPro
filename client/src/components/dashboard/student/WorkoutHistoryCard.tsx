// ===== WORKOUT HISTORY CARD - DASHBOARD ALUNO =====
// Seguindo @/regras: tipagem robusta, componente focado, acessibilidade
// Regra 4: Well-Structured Components - componente pequeno e focado
// Regra 3: Consistent Use of TypeScript - tipagem completa
// Regra 11: Accessibility - aria-labels e semântica adequada
// Regra 9: Performance and Optimizations - otimizado para renderização

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  Clock, 
  TrendingUp, 
  Activity, 
  Target, 
  ChevronRight, 
  Play,
  BarChart3,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: number[];
  weight: number[];
  restTime?: number;
  notes?: string;
}

interface WorkoutDetail {
  id: string;
  name: string;
  date: string;
  duration: number; // em minutos
  totalSets: number;
  totalReps: number;
  totalWeight: number; // kg total movimentado
  exercises: WorkoutExercise[];
  status: 'completed' | 'incomplete' | 'skipped';
  completionRate: number; // 0-100
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'strength' | 'cardio' | 'flexibility' | 'mixed';
  personalRecords?: number; // quantidade de PRs batidos
  trainerNotes?: string;
}

interface WorkoutStats {
  totalWorkouts: number;
  completedWorkouts: number;
  totalDuration: number; // em minutos
  averageDuration: number;
  currentStreak: number;
  longestStreak: number;
  totalWeight: number; // kg total movimentado
  personalRecords: number;
}

interface WorkoutHistoryCardProps {
  workouts: WorkoutDetail[];
  stats: WorkoutStats;
  onViewWorkout?: (workoutId: string) => void;
  onStartWorkout?: (workoutId: string) => void;
  onViewAllHistory?: () => void;
  className?: string;
  maxItems?: number;
}

export const WorkoutHistoryCard: React.FC<WorkoutHistoryCardProps> = ({
  workouts,
  stats,
  onViewWorkout,
  onStartWorkout,
  onViewAllHistory,
  className,
  maxItems = 5
}) => {
  const [activeTab, setActiveTab] = useState<'recent' | 'stats' | 'calendar'>('recent');

  const getStatusColor = (status: WorkoutDetail['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'incomplete':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'skipped':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDifficultyColor = (difficulty: WorkoutDetail['difficulty']) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: WorkoutDetail['category']) => {
    switch (category) {
      case 'strength':
        return '🏋️';
      case 'cardio':
        return '🏃';
      case 'flexibility':
        return '🧘';
      case 'mixed':
        return '🔄';
      default:
        return '💪';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}min`;
    }
    return `${mins}min`;
  };

  const recentWorkouts = workouts.slice(0, maxItems);
  const completionRate = stats.totalWorkouts > 0 ? (stats.completedWorkouts / stats.totalWorkouts) * 100 : 0;

  return (
    <Card className={cn('border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-500" />
            Histórico de Treinos
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            >
              <Filter className="h-4 w-4 mr-1" />
              Filtros
            </Button>
            {onViewAllHistory && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewAllHistory}
                className="text-indigo-600 hover:text-indigo-700"
                aria-label="Ver todo o histórico"
              >
                Ver tudo
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="recent">Recentes</TabsTrigger>
            <TabsTrigger value="stats">Estatísticas</TabsTrigger>
            <TabsTrigger value="calendar">Calendário</TabsTrigger>
          </TabsList>

          {/* Aba Recentes */}
          <TabsContent value="recent" className="space-y-3">
            {recentWorkouts.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Nenhum treino realizado ainda</p>
              </div>
            ) : (
              <>
                {recentWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className="border border-white bg-white rounded-lg p-3 hover:shadow-sm transition-all"
                    role="article"
                    aria-label={`Treino: ${workout.name}, ${formatDate(workout.date)}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start gap-2 flex-1 min-w-0">
                        <span className="text-lg flex-shrink-0">{getCategoryIcon(workout.category)}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm text-gray-900 truncate">
                              {workout.name}
                            </h4>
                            <Badge 
                              variant="outline" 
                              className={cn('text-xs', getDifficultyColor(workout.difficulty))}
                            >
                              {workout.difficulty === 'beginner' && 'Iniciante'}
                              {workout.difficulty === 'intermediate' && 'Intermediário'}
                              {workout.difficulty === 'advanced' && 'Avançado'}
                            </Badge>
                            {workout.personalRecords && workout.personalRecords > 0 && (
                              <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800">
                                🏆 {workout.personalRecords} PR
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(workout.date)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDuration(workout.duration)}
                            </span>
                            <span>{workout.totalSets} séries</span>
                            <span>{workout.totalWeight}kg total</span>
                          </div>

                          {/* Progresso */}
                          <div className="mb-2">
                            <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                              <span>Conclusão</span>
                              <span>{workout.completionRate}%</span>
                            </div>
                            <Progress 
                              value={workout.completionRate} 
                              className="h-1.5" 
                              aria-label={`Progresso do treino: ${workout.completionRate}%`}
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-3 flex gap-1">
                        {onViewWorkout && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs px-2"
                            onClick={() => onViewWorkout(workout.id)}
                            aria-label={`Ver detalhes do treino ${workout.name}`}
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <Badge 
                      variant="outline" 
                      className={cn('text-xs', getStatusColor(workout.status))}
                    >
                      {workout.status === 'completed' && 'Concluído'}
                      {workout.status === 'incomplete' && 'Incompleto'}
                      {workout.status === 'skipped' && 'Pulado'}
                    </Badge>
                  </div>
                ))}
              </>
            )}
          </TabsContent>

          {/* Aba Estatísticas */}
          <TabsContent value="stats" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-indigo-600">{stats.totalWorkouts}</div>
                  <div className="text-xs text-gray-600">Treinos Total</div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{completionRate.toFixed(1)}%</div>
                  <div className="text-xs text-gray-600">Taxa Conclusão</div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.currentStreak}</div>
                  <div className="text-xs text-gray-600">Sequência Atual</div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{stats.personalRecords}</div>
                  <div className="text-xs text-gray-600">Recordes</div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-3 border">
              <h4 className="font-medium text-sm text-gray-900 mb-2">Resumo Geral</h4>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Tempo total de treino:</span>
                  <span className="font-medium">{formatDuration(stats.totalDuration)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Média por treino:</span>
                  <span className="font-medium">{formatDuration(stats.averageDuration)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Peso total movimentado:</span>
                  <span className="font-medium">{stats.totalWeight.toLocaleString()}kg</span>
                </div>
                <div className="flex justify-between">
                  <span>Melhor sequência:</span>
                  <span className="font-medium">{stats.longestStreak} dias</span>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Aba Calendário */}
          <TabsContent value="calendar" className="space-y-4">
            <div className="text-center py-6 text-gray-500">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm mb-2">Vista de calendário em desenvolvimento</p>
              <p className="text-xs text-gray-400">
                Aqui você verá um calendário visual dos seus treinos
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default WorkoutHistoryCard;
