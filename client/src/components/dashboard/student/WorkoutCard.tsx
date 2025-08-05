// ===== WORKOUT CARD - DASHBOARD ALUNO =====
// Seguindo @/regras: tipagem robusta, componente focado, acessibilidade
// Regra 4: Well-Structured Components - componente pequeno e focado
// Regra 3: Consistent Use of TypeScript - tipagem completa
// Regra 11: Accessibility - aria-labels e semântica adequada
// Regra 7: Separation of Logic and Presentation - componente puro de apresentação

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, Calendar, Play, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkoutItem {
  id: string;
  name: string;
  type: 'scheduled' | 'completed' | 'missed';
  date: string;
  duration?: number; // em minutos
  exercises?: number;
  completionRate?: number; // 0-100
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface WorkoutCardProps {
  title: string;
  workouts: WorkoutItem[];
  onStartWorkout?: (workoutId: string) => void;
  onViewWorkout?: (workoutId: string) => void;
  className?: string;
  maxItems?: number;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({
  title,
  workouts,
  onStartWorkout,
  onViewWorkout,
  className,
  maxItems = 3
}) => {
  const getStatusIcon = (type: WorkoutItem['type']) => {
    switch (type) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'missed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (type: WorkoutItem['type']) => {
    switch (type) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'missed':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  const getDifficultyColor = (difficulty: WorkoutItem['difficulty']) => {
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const displayedWorkouts = workouts.slice(0, maxItems);

  return (
    <Card className={cn('', className)} role="region" aria-label={title}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-500" />
          {title}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-0">
        {displayedWorkouts.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">Nenhum treino encontrado</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedWorkouts.map((workout) => (
              <div
                key={workout.id}
                className={cn(
                  'border rounded-lg p-3 transition-all hover:shadow-sm',
                  getStatusColor(workout.type)
                )}
                role="article"
                aria-label={`Treino: ${workout.name}, ${formatDate(workout.date)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {getStatusIcon(workout.type)}
                      <h4 className="font-medium text-sm truncate">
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
                    </div>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(workout.date)}
                      </span>
                      {workout.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {workout.duration}min
                        </span>
                      )}
                      {workout.exercises && (
                        <span>{workout.exercises} exercícios</span>
                      )}
                    </div>

                    {workout.completionRate !== undefined && (
                      <div className="mb-2">
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                          <span>Progresso</span>
                          <span>{workout.completionRate}%</span>
                        </div>
                        <Progress 
                          value={workout.completionRate} 
                          className="h-1.5" 
                          aria-label={`Progresso do treino: ${workout.completionRate}%`}
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="ml-3 flex gap-1">
                    {workout.type === 'scheduled' && onStartWorkout && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => onStartWorkout(workout.id)}
                        aria-label={`Iniciar treino ${workout.name}`}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    )}
                    {onViewWorkout && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs px-2"
                        onClick={() => onViewWorkout(workout.id)}
                        aria-label={`Ver detalhes do treino ${workout.name}`}
                      >
                        Ver
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {workouts.length > maxItems && (
              <div className="text-center pt-2">
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                  Ver todos os treinos ({workouts.length - maxItems} mais)
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkoutCard;
