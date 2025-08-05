// ===== WELCOME CARD - DASHBOARD ALUNO =====
// Seguindo @/regras: tipagem robusta, componente focado, acessibilidade
// Regra 4: Well-Structured Components - componente pequeno e focado
// Regra 3: Consistent Use of TypeScript - tipagem completa

import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WelcomeCardProps {
  userName: string;
  userPhoto?: string;
  lastWorkoutDate?: string;
  nextWorkoutDate?: string;
  currentStreak?: number;
  className?: string;
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({
  userName,
  userPhoto,
  lastWorkoutDate,
  nextWorkoutDate,
  currentStreak = 0,
  className
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  return (
    <Card className={cn('bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-blue-200">
              <AvatarImage src={userPhoto} alt={`Foto de ${userName}`} />
              <AvatarFallback className="bg-blue-500 text-white font-semibold">
                {getUserInitials(userName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {getGreeting()}, {userName}!
              </h2>
              <p className="text-sm text-blue-600 font-medium">
                Pronto para treinar hoje?
              </p>
            </div>
          </div>
          
          {currentStreak > 0 && (
            <Badge variant="secondary" className="bg-blue-500 text-white px-3 py-1">
              🔥 {currentStreak} dias
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lastWorkoutDate && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4 text-blue-500" />
              <span>
                Último treino: <strong>{formatDate(lastWorkoutDate)}</strong>
              </span>
            </div>
          )}
          
          {nextWorkoutDate && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4 text-green-500" />
              <span>
                Próximo: <strong>{formatDate(nextWorkoutDate)}</strong>
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default WelcomeCard;
