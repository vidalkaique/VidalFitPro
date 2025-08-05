// ===== UPCOMING WORKOUTS CARD - DASHBOARD ALUNO =====
// Seguindo @/regras: tipagem robusta, componente focado, acessibilidade
// Regra 4: Well-Structured Components - componente pequeno e focado
// Regra 3: Consistent Use of TypeScript - tipagem completa
// Regra 11: Accessibility - aria-labels e semântica adequada
// Regra 9: Performance and Optimizations - otimizado para renderização

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Play, 
  Edit3,
  Trash2,
  ChevronRight,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  Bell,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UpcomingWorkout {
  id: string;
  name: string;
  description?: string;
  scheduledDate: string; // ISO date
  scheduledTime: string; // ISO date with time
  duration: number; // em minutos
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'strength' | 'cardio' | 'flexibility' | 'mixed';
  exerciseCount: number;
  location?: string;
  trainer?: {
    id: string;
    name: string;
    avatar?: string;
  };
  status: 'scheduled' | 'confirmed' | 'pending' | 'cancelled';
  isRemindersEnabled: boolean;
  notes?: string;
  equipment?: string[];
  estimatedCalories?: number;
}

interface WorkoutStats {
  totalScheduled: number;
  thisWeek: number;
  nextWorkout?: UpcomingWorkout;
  averagePerWeek: number;
}

interface UpcomingWorkoutsCardProps {
  upcomingWorkouts: UpcomingWorkout[];
  stats: WorkoutStats;
  onViewWorkout?: (workoutId: string) => void;
  onStartWorkout?: (workoutId: string) => void;
  onEditWorkout?: (workoutId: string) => void;
  onCancelWorkout?: (workoutId: string) => void;
  onScheduleNew?: () => void;
  onViewCalendar?: () => void;
  className?: string;
  maxItems?: number;
}

export const UpcomingWorkoutsCard: React.FC<UpcomingWorkoutsCardProps> = ({
  upcomingWorkouts,
  stats,
  onViewWorkout,
  onStartWorkout,
  onEditWorkout,
  onCancelWorkout,
  onScheduleNew,
  onViewCalendar,
  className,
  maxItems = 4
}) => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'today' | 'week'>('upcoming');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'confirmed' | 'pending'>('all');

  const getDifficultyColor = (difficulty: UpcomingWorkout['difficulty']) => {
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

  const getStatusColor = (status: UpcomingWorkout['status']) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: UpcomingWorkout['status']) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="h-3 w-3" />;
      case 'scheduled':
        return <Calendar className="h-3 w-3" />;
      case 'pending':
        return <AlertCircle className="h-3 w-3" />;
      case 'cancelled':
        return <Trash2 className="h-3 w-3" />;
      default:
        return <Calendar className="h-3 w-3" />;
    }
  };

  const getCategoryIcon = (category: UpcomingWorkout['category']) => {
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

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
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

  const getTimeUntilWorkout = (scheduledTime: string) => {
    const now = new Date();
    const workoutTime = new Date(scheduledTime);
    const diffMs = workoutTime.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffMs < 0) return 'Em andamento';
    if (diffHours < 1) return 'Em breve';
    if (diffHours < 24) return `Em ${diffHours}h`;
    if (diffDays === 1) return 'Amanhã';
    return `Em ${diffDays} dias`;
  };

  const isToday = (dateString: string) => {
    const today = new Date();
    const date = new Date(dateString);
    return date.toDateString() === today.toDateString();
  };

  const isThisWeek = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const endOfWeek = new Date(now.setDate(startOfWeek.getDate() + 6));
    return date >= startOfWeek && date <= endOfWeek;
  };

  const filteredWorkouts = upcomingWorkouts.filter(workout => {
    if (filterStatus !== 'all' && workout.status !== filterStatus) return false;
    
    switch (activeTab) {
      case 'today':
        return isToday(workout.scheduledDate);
      case 'week':
        return isThisWeek(workout.scheduledDate);
      case 'upcoming':
      default:
        return true;
    }
  });

  const displayWorkouts = filteredWorkouts.slice(0, maxItems);

  return (
    <Card className={cn('border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-purple-500" />
            Próximos Treinos
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              <Filter className="h-4 w-4 mr-1" />
              Filtros
            </Button>
            {onViewCalendar && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewCalendar}
                className="text-purple-600 hover:text-purple-700"
                aria-label="Ver calendário completo"
              >
                Calendário
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="today">Hoje</TabsTrigger>
            <TabsTrigger value="week">Esta Semana</TabsTrigger>
            <TabsTrigger value="upcoming">Próximos</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-3">
            {/* Estatísticas Rápidas */}
            <div className="bg-white rounded-lg p-3 border border-purple-200 mb-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-purple-600">{stats.totalScheduled}</div>
                  <div className="text-xs text-gray-600">Agendados</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-purple-600">{stats.thisWeek}</div>
                  <div className="text-xs text-gray-600">Esta Semana</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-purple-600">{stats.averagePerWeek}</div>
                  <div className="text-xs text-gray-600">Média/Semana</div>
                </div>
              </div>
            </div>

            {displayWorkouts.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <CalendarDays className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm mb-2">
                  {activeTab === 'today' && 'Nenhum treino agendado para hoje'}
                  {activeTab === 'week' && 'Nenhum treino esta semana'}
                  {activeTab === 'upcoming' && 'Nenhum treino agendado'}
                </p>
                {onScheduleNew && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onScheduleNew}
                    className="border-purple-200 text-purple-700 hover:bg-purple-50"
                  >
                    Agendar Treino
                  </Button>
                )}
              </div>
            ) : (
              <>
                {displayWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className="border border-white bg-white rounded-lg p-3 hover:shadow-sm transition-all"
                    role="article"
                    aria-label={`Treino: ${workout.name}, ${formatDate(workout.scheduledDate)} às ${formatTime(workout.scheduledTime)}`}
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
                              className={cn('text-xs flex items-center gap-1', getStatusColor(workout.status))}
                            >
                              {getStatusIcon(workout.status)}
                              {workout.status === 'confirmed' && 'Confirmado'}
                              {workout.status === 'scheduled' && 'Agendado'}
                              {workout.status === 'pending' && 'Pendente'}
                              {workout.status === 'cancelled' && 'Cancelado'}
                            </Badge>
                            {workout.isRemindersEnabled && (
                              <Bell className="h-3 w-3 text-purple-500" />
                            )}
                          </div>
                          
                          <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(workout.scheduledDate)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(workout.scheduledTime)}
                            </span>
                            <span>{formatDuration(workout.duration)}</span>
                            <span className="text-purple-600 font-medium">
                              {getTimeUntilWorkout(workout.scheduledTime)}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                            <span>{workout.exerciseCount} exercícios</span>
                            {workout.estimatedCalories && (
                              <span>~{workout.estimatedCalories} kcal</span>
                            )}
                            <Badge 
                              variant="outline" 
                              className={cn('text-xs', getDifficultyColor(workout.difficulty))}
                            >
                              {workout.difficulty === 'beginner' && 'Iniciante'}
                              {workout.difficulty === 'intermediate' && 'Intermediário'}
                              {workout.difficulty === 'advanced' && 'Avançado'}
                            </Badge>
                          </div>

                          {workout.trainer && (
                            <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                              <User className="h-3 w-3" />
                              <span>Com {workout.trainer.name}</span>
                            </div>
                          )}

                          {workout.location && (
                            <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                              <MapPin className="h-3 w-3" />
                              <span>{workout.location}</span>
                            </div>
                          )}

                          {workout.description && (
                            <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                              {workout.description}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="ml-3 flex gap-1">
                        {onStartWorkout && workout.status === 'confirmed' && isToday(workout.scheduledDate) && (
                          <Button
                            size="sm"
                            className="h-8 text-xs px-2 bg-purple-500 hover:bg-purple-600 text-white"
                            onClick={() => onStartWorkout(workout.id)}
                            aria-label={`Iniciar treino ${workout.name}`}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        {onEditWorkout && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs px-2"
                            onClick={() => onEditWorkout(workout.id)}
                            aria-label={`Editar treino ${workout.name}`}
                          >
                            <Edit3 className="h-4 w-4" />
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
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Ação para Ver Mais */}
                {filteredWorkouts.length > maxItems && (
                  <div className="text-center pt-3 border-t border-purple-200">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onViewCalendar}
                      className="border-purple-200 text-purple-700 hover:bg-purple-50"
                    >
                      Ver mais {filteredWorkouts.length - maxItems} treinos
                    </Button>
                  </div>
                )}

                {/* Botão de Agendar Novo */}
                {onScheduleNew && (
                  <div className="pt-3 border-t border-purple-200">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onScheduleNew}
                      className="w-full border-purple-200 text-purple-700 hover:bg-purple-50"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Agendar Novo Treino
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default UpcomingWorkoutsCard;
