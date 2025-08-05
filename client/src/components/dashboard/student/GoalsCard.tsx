// ===== GOALS CARD - DASHBOARD ALUNO =====
// Seguindo @/regras: tipagem robusta, componente focado, acessibilidade
// Regra 4: Well-Structured Components - componente pequeno e focado
// Regra 3: Consistent Use of TypeScript - tipagem completa
// Regra 11: Accessibility - aria-labels e semântica adequada
// Regra 9: Performance and Optimizations - otimizado para renderização

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Target, Calendar, Clock, Plus, ChevronRight, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'weight_loss' | 'muscle_gain' | 'endurance' | 'strength' | 'consistency' | 'custom';
  status: 'active' | 'completed' | 'paused' | 'overdue';
  progress: {
    current: number;
    target: number;
    unit: string;
  };
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
}

interface GoalsCardProps {
  goals: Goal[];
  onCreateGoal?: () => void;
  onViewGoal?: (goalId: string) => void;
  onViewAllGoals?: () => void;
  className?: string;
  maxItems?: number;
}

export const GoalsCard: React.FC<GoalsCardProps> = ({
  goals,
  onCreateGoal,
  onViewGoal,
  onViewAllGoals,
  className,
  maxItems = 3
}) => {
  const getGoalTypeIcon = (type: Goal['type']) => {
    const icons = {
      weight_loss: '⚖️',
      muscle_gain: '💪',
      endurance: '🏃',
      strength: '🏋️',
      consistency: '📅',
      custom: '🎯'
    };
    return icons[type];
  };

  const getGoalTypeLabel = (type: Goal['type']) => {
    const labels = {
      weight_loss: 'Perda de Peso',
      muscle_gain: 'Ganho de Massa',
      endurance: 'Resistência',
      strength: 'Força',
      consistency: 'Consistência',
      custom: 'Personalizada'
    };
    return labels[type];
  };

  const getStatusColor = (status: Goal['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'active':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'paused':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: Goal['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Target className="h-4 w-4 text-blue-500" />;
    }
  };

  const getPriorityColor = (priority: Goal['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const calculateProgress = (goal: Goal) => {
    return Math.min((goal.progress.current / goal.progress.target) * 100, 100);
  };

  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Vencido';
    if (diffDays === 0) return 'Hoje';
    if (diffDays === 1) return 'Amanhã';
    if (diffDays <= 7) return `${diffDays} dias`;
    
    return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
  };

  const activeGoals = goals.filter(g => g.status === 'active').slice(0, maxItems);
  const completedCount = goals.filter(g => g.status === 'completed').length;
  const totalGoals = goals.length;

  return (
    <Card className={cn('border-green-200 bg-gradient-to-br from-green-50 to-green-100', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Target className="h-5 w-5 text-green-500" />
            Metas Ativas
          </CardTitle>
          <div className="flex items-center gap-2">
            {onCreateGoal && (
              <Button
                size="sm"
                variant="outline"
                onClick={onCreateGoal}
                className="border-green-200 text-green-700 hover:bg-green-50"
                aria-label="Criar nova meta"
              >
                <Plus className="h-4 w-4 mr-1" />
                Nova Meta
              </Button>
            )}
            {onViewAllGoals && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewAllGoals}
                className="text-green-600 hover:text-green-700"
                aria-label="Ver todas as metas"
              >
                Ver todas
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
        
        {/* Estatísticas das Metas */}
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Target className="h-4 w-4" />
            <span>{totalGoals} metas</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span>{completedCount} concluídas</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-blue-500" />
            <span>{activeGoals.length} ativas</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {activeGoals.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <Target className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm mb-2">Nenhuma meta ativa</p>
            {onCreateGoal && (
              <Button
                size="sm"
                variant="outline"
                onClick={onCreateGoal}
                className="text-green-600 border-green-200 hover:bg-green-50"
              >
                <Plus className="h-4 w-4 mr-1" />
                Criar primeira meta
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {activeGoals.map((goal) => {
              const progress = calculateProgress(goal);
              const isOverdue = new Date(goal.deadline) < new Date() && goal.status !== 'completed';
              
              return (
                <div
                  key={goal.id}
                  className={cn(
                    'border rounded-lg p-3 transition-all hover:shadow-sm cursor-pointer',
                    isOverdue ? 'border-red-200 bg-red-50' : 'border-white bg-white'
                  )}
                  onClick={() => onViewGoal?.(goal.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Meta: ${goal.title}, progresso ${progress.toFixed(1)}%`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className="text-lg flex-shrink-0">{getGoalTypeIcon(goal.type)}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm text-gray-900 truncate">
                            {goal.title}
                          </h4>
                          <Badge 
                            variant="outline" 
                            className={cn('text-xs', getPriorityColor(goal.priority))}
                          >
                            {goal.priority === 'high' && 'Alta'}
                            {goal.priority === 'medium' && 'Média'}
                            {goal.priority === 'low' && 'Baixa'}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 truncate mb-2">
                          {goal.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="ml-2 flex flex-col items-end gap-1">
                      {getStatusIcon(goal.status)}
                      <span className="text-xs text-gray-500">
                        {formatDeadline(goal.deadline)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Progresso */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">
                        {goal.progress.current} / {goal.progress.target} {goal.progress.unit}
                      </span>
                      <span className="font-medium text-gray-900">
                        {progress.toFixed(1)}%
                      </span>
                    </div>
                    
                    <Progress 
                      value={progress} 
                      className="h-2"
                      aria-label={`Progresso da meta ${goal.title}: ${progress.toFixed(1)}%`}
                    />
                  </div>
                  
                  {/* Labels */}
                  <div className="flex items-center justify-between mt-2">
                    <Badge variant="outline" className="text-xs">
                      {getGoalTypeLabel(goal.type)}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>Meta até {formatDeadline(goal.deadline)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {goals.length > maxItems && (
              <div className="text-center pt-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onViewAllGoals}
                  className="text-green-600 hover:text-green-700"
                >
                  Ver todas as {goals.length} metas
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default GoalsCard;
