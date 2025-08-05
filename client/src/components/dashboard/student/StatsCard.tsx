// ===== STATS CARD - DASHBOARD ALUNO =====
// Seguindo @/regras: tipagem robusta, componente focado, acessibilidade
// Regra 4: Well-Structured Components - componente pequeno e focado
// Regra 3: Consistent Use of TypeScript - tipagem completa
// Regra 11: Accessibility - aria-labels e semântica adequada

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatItem {
  id: string;
  label: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon: React.ComponentType<{ className?: string }>;
  color: 'blue' | 'green' | 'purple' | 'orange';
  ariaLabel?: string;
}

interface StatsCardProps {
  stats: StatItem[];
  className?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  stats,
  className
}) => {
  const getColorClasses = (color: StatItem['color']) => {
    const colorMap = {
      blue: {
        bg: 'bg-blue-50',
        icon: 'text-blue-600',
        border: 'border-blue-200'
      },
      green: {
        bg: 'bg-green-50',
        icon: 'text-green-600',
        border: 'border-green-200'
      },
      purple: {
        bg: 'bg-purple-50',
        icon: 'text-purple-600',
        border: 'border-purple-200'
      },
      orange: {
        bg: 'bg-orange-50',
        icon: 'text-orange-600',
        border: 'border-orange-200'
      }
    };
    return colorMap[color];
  };

  const getChangeColor = (type: StatItem['change']['type']) => {
    if (type === 'increase') return 'text-green-600';
    if (type === 'decrease') return 'text-red-600';
    return 'text-gray-500';
  };

  const getChangeSymbol = (type: StatItem['change']['type']) => {
    if (type === 'increase') return '↗';
    if (type === 'decrease') return '↘';
    return '→';
  };

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4', className)}>
      {stats.map((stat) => {
        const Icon = stat.icon;
        const colors = getColorClasses(stat.color);
        
        return (
          <Card 
            key={stat.id} 
            className={cn('border hover:shadow-md transition-shadow', colors.border)}
            role="article"
            aria-label={stat.ariaLabel || `${stat.label}: ${stat.value}`}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  
                  {stat.change && (
                    <div className={cn(
                      'flex items-center gap-1 text-xs font-medium mt-1',
                      getChangeColor(stat.change.type)
                    )}>
                      <span>{getChangeSymbol(stat.change.type)}</span>
                      <span>{Math.abs(stat.change.value)}%</span>
                    </div>
                  )}
                </div>
                
                <div className={cn(
                  'p-3 rounded-full',
                  colors.bg
                )}>
                  <Icon className={cn('h-6 w-6', colors.icon)} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsCard;
