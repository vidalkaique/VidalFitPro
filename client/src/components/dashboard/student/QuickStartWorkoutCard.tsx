// ===== QUICK START WORKOUT CARD - DASHBOARD ALUNO =====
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
import { 
  Play, 
  Clock, 
  Target, 
  Activity, 
  Calendar,
  ChevronRight,
  Zap,
  Timer,
  TrendingUp,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickWorkout {
  id: string;
  name: string;
  description: string;
  estimatedDuration: number; // em minutos
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'strength' | 'cardio' | 'flexibility' | 'mixed';
  exerciseCount: number;
  lastCompleted?: string; // ISO date
  completionRate: number; // 0-100
  isRecommended?: boolean;
  targetMuscles: string[];
  equipment: string[];
}

interface RecentActivity {
  id: string;
  type: 'workout_completed' | 'personal_record' | 'streak_achieved';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}

interface QuickStartWorkoutCardProps {
  recommendedWorkouts: QuickWorkout[];
  recentActivity: RecentActivity[];
  currentStreak: number;
  nextScheduledWorkout?: {
    id: string;
    name: string;
    scheduledTime: string;
  };
  onStartWorkout?: (workoutId: string) => void;
  onScheduleWorkout?: () => void;
  onViewWorkouts?: () => void;
  className?: string;
}

export const QuickStartWorkoutCard: React.FC<QuickStartWorkoutCardProps> = ({
  recommendedWorkouts,
  recentActivity,
  currentStreak,
  nextScheduledWorkout,
  onStartWorkout,
  onScheduleWorkout,
  onViewWorkouts,
  className
}) => {
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(
    recommendedWorkouts.length > 0 ? recommendedWorkouts[0].id : null
  );

  const getDifficultyColor = (difficulty: QuickWorkout['difficulty']) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: QuickWorkout['category']) => {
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

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'workout_completed':
        return '✅';
      case 'personal_record':
        return '🏆';
      case 'streak_achieved':
        return '🔥';
      default:
        return '⭐';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Agora mesmo';
    if (diffHours === 1) return 'Há 1 hora';
    if (diffHours < 24) return `Há ${diffHours} horas`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Ontem';
    if (diffDays < 7) return `Há ${diffDays} dias`;
    
    return date.toLocaleDateString('pt-BR');
  };

  const selectedWorkoutData = recommendedWorkouts.find(w => w.id === selectedWorkout);

  return (
    <Card className={cn('border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Zap className="h-5 w-5 text-emerald-500" />
            Ação Rápida
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">
              🔥 {currentStreak} dias
            </Badge>
            {onViewWorkouts && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewWorkouts}
                className="text-emerald-600 hover:text-emerald-700"
                aria-label="Ver todos os treinos"
              >
                Ver treinos
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0 space-y-4">
        {/* Próximo Treino Agendado */}
        {nextScheduledWorkout && (
          <div className="bg-white rounded-lg p-3 border border-emerald-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-medium text-gray-900">Próximo Agendado</span>
              </div>
              <span className="text-xs text-gray-600">
                Hoje, {formatTime(nextScheduledWorkout.scheduledTime)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{nextScheduledWorkout.name}</span>
              <Button
                size="sm"
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
                onClick={() => onStartWorkout?.(nextScheduledWorkout.id)}
                aria-label={`Iniciar treino agendado: ${nextScheduledWorkout.name}`}
              >
                <Play className="h-4 w-4 mr-1" />
                Iniciar
              </Button>
            </div>
          </div>
        )}

        {/* Treinos Recomendados */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-500" />
            Treinos Recomendados
          </h4>
          
          {recommendedWorkouts.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              <Activity className="h-6 w-6 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Nenhum treino recomendado disponível</p>
              {onScheduleWorkout && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={onScheduleWorkout}
                >
                  Agendar Treino
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {/* Lista de Treinos para Seleção */}
              <div className="grid gap-2">
                {recommendedWorkouts.slice(0, 3).map((workout) => (
                  <div
                    key={workout.id}
                    className={cn(
                      'border rounded-lg p-3 cursor-pointer transition-all bg-white',
                      selectedWorkout === workout.id
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-gray-200 hover:border-emerald-200 hover:bg-emerald-25'
                    )}
                    onClick={() => setSelectedWorkout(workout.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Selecionar treino: ${workout.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedWorkout(workout.id);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start gap-2 flex-1 min-w-0">
                        <span className="text-lg flex-shrink-0">{getCategoryIcon(workout.category)}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-medium text-sm text-gray-900 truncate">
                              {workout.name}
                            </h5>
                            {workout.isRecommended && (
                              <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-200">
                                Recomendado
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                            {workout.description}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {workout.estimatedDuration}min
                            </span>
                            <span>{workout.exerciseCount} exercícios</span>
                            <Badge 
                              variant="outline" 
                              className={cn('text-xs', getDifficultyColor(workout.difficulty))}
                            >
                              {workout.difficulty === 'beginner' && 'Iniciante'}
                              {workout.difficulty === 'intermediate' && 'Intermediário'}
                              {workout.difficulty === 'advanced' && 'Avançado'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Progresso do Treino */}
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span>Última conclusão</span>
                        <span>{workout.completionRate}%</span>
                      </div>
                      <Progress 
                        value={workout.completionRate} 
                        className="h-1.5" 
                        aria-label={`Taxa de conclusão: ${workout.completionRate}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Botão de Iniciar Treino Selecionado */}
              {selectedWorkoutData && (
                <div className="mt-3 pt-3 border-t border-emerald-200">
                  <Button
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                    onClick={() => onStartWorkout?.(selectedWorkout!)}
                    aria-label={`Iniciar treino: ${selectedWorkoutData.name}`}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Iniciar {selectedWorkoutData.name}
                    <Timer className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Atividade Recente */}
        {recentActivity.length > 0 && (
          <div className="border-t border-emerald-200 pt-3">
            <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              Atividade Recente
            </h4>
            <div className="space-y-2">
              {recentActivity.slice(0, 2).map((activity) => (
                <div key={activity.id} className="flex items-start gap-2 text-xs">
                  <span className="flex-shrink-0">{getActivityIcon(activity.type)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{activity.title}</p>
                    <p className="text-gray-600 truncate">{activity.description}</p>
                    <p className="text-gray-500">{formatRelativeTime(activity.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QuickStartWorkoutCard;
