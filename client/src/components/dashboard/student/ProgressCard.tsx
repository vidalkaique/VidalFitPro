// ===== PROGRESS CARD - DASHBOARD ALUNO =====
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
import { TrendingUp, Target, Calendar, Trophy, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressItem {
  id: string;
  label: string;
  current: number;
  target: number;
  unit: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
  trend?: {
    value: number;
    type: 'up' | 'down' | 'stable';
  };
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: '🏆' | '🔥' | '💪' | '⚡' | '🎯';
  achieved: boolean;
  progress?: number; // 0-100
}

interface ProgressCardProps {
  progressItems: ProgressItem[];
  achievements: Achievement[];
  onViewAllProgress?: () => void;
  onViewAllAchievements?: () => void;
  className?: string;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  progressItems,
  achievements,
  onViewAllProgress,
  onViewAllAchievements,
  className
}) => {
  const getProgressColor = (color: ProgressItem['color']) => {
    const colorMap = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      orange: 'bg-orange-500'
    };
    return colorMap[color];
  };

  const getTrendIcon = (type: 'up' | 'down' | 'stable') => {
    switch (type) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-green-500" />;
      case 'down':
        return <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />;
      default:
        return <TrendingUp className="h-3 w-3 text-gray-400 rotate-90" />;
    }
  };

  const calculatePercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const recentAchievements = achievements.filter(a => a.achieved).slice(0, 2);
  const nextAchievements = achievements.filter(a => !a.achieved).slice(0, 2);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Card de Progresso */}
      <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Target className="h-5 w-5 text-purple-500" />
              Progresso Atual
            </CardTitle>
            {onViewAllProgress && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewAllProgress}
                className="text-purple-600 hover:text-purple-700"
                aria-label="Ver todo o progresso"
              >
                Ver tudo
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-4">
            {progressItems.map((item) => {
              const percentage = calculatePercentage(item.current, item.target);
              
              return (
                <div key={item.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">
                        {item.label}
                      </span>
                      {item.trend && (
                        <div className="flex items-center gap-1">
                          {getTrendIcon(item.trend.type)}
                          <span className={cn(
                            'text-xs font-medium',
                            item.trend.type === 'up' ? 'text-green-600' :
                            item.trend.type === 'down' ? 'text-red-600' : 'text-gray-500'
                          )}>
                            {Math.abs(item.trend.value)}%
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {item.current} / {item.target} {item.unit}
                    </span>
                  </div>
                  
                  <div className="relative">
                    <Progress 
                      value={percentage} 
                      className="h-2"
                      aria-label={`Progresso de ${item.label}: ${percentage.toFixed(1)}%`}
                    />
                    <div 
                      className={cn('absolute top-0 left-0 h-2 rounded-full transition-all', getProgressColor(item.color))}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{percentage.toFixed(1)}% concluído</span>
                    <span>{item.target - item.current} {item.unit} restantes</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Card de Conquistas */}
      <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-yellow-100">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-600" />
              Conquistas
            </CardTitle>
            {onViewAllAchievements && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewAllAchievements}
                className="text-yellow-700 hover:text-yellow-800"
                aria-label="Ver todas as conquistas"
              >
                Ver todas
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-4">
            {/* Conquistas Recentes */}
            {recentAchievements.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-2">Recentes</h4>
                <div className="space-y-2">
                  {recentAchievements.map((achievement) => (
                    <div 
                      key={achievement.id} 
                      className="flex items-center gap-3 p-2 bg-white rounded-lg border border-yellow-200"
                    >
                      <span className="text-lg">{achievement.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {achievement.title}
                        </p>
                        <p className="text-xs text-gray-600 truncate">
                          {achievement.description}
                        </p>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                        Conquistado
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Próximas Conquistas */}
            {nextAchievements.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-2">Próximas</h4>
                <div className="space-y-2">
                  {nextAchievements.map((achievement) => (
                    <div 
                      key={achievement.id} 
                      className="flex items-center gap-3 p-2 bg-white rounded-lg border border-gray-200 opacity-75"
                    >
                      <span className="text-lg grayscale">{achievement.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 truncate">
                          {achievement.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {achievement.description}
                        </p>
                        {achievement.progress !== undefined && (
                          <div className="mt-1">
                            <Progress value={achievement.progress} className="h-1" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgressCard;
