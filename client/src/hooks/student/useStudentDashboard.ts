// ===== HOOKS DO DASHBOARD DO ALUNO =====
// Seguindo @/regras: gerenciamento eficiente de estado, uso adequado de hooks
// Regra 5: Efficient State Management - React Query para cache e sincronização
// Regra 6: Proper Use of React Hooks - hooks customizados para lógica reutilizável
// Regra 8: Proper Error Handling - tratamento robusto de erros

import { useQuery } from '@tanstack/react-query';
import { workoutService, progressService, goalService, analyticsService } from '@/services/supabase-api';
import { useAuth } from '@/contexts/auth-context';

// Interfaces para tipagem
interface StudentDashboardData {
  welcomeMessage: string;
  lastLoginDate: string;
  currentStreak: number;
  nextWorkout?: {
    id: string;
    name: string;
    scheduledTime: string;
  };
  quickStats: {
    completedWorkouts: number;
    currentWeight: number;
    activeGoals: number;
    weeklyProgress: number;
  };
}

interface StudentStats {
  totalWorkouts: number;
  thisWeekWorkouts: number;
  totalHours: number;
  averageSession: number;
  personalRecords: number;
  currentStreak: number;
  achievements: number;
  completionRate: number;
}

interface StudentWorkout {
  id: string;
  name: string;
  type: string;
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  scheduledTime?: string;
  completedAt?: string;
  status: 'scheduled' | 'completed' | 'in_progress' | 'skipped';
  exerciseCount: number;
  targetMuscles: string[];
}

interface WorkoutSummary {
  id: string;
  name: string;
  type: 'scheduled' | 'completed' | 'missed';
  date: string;
  duration?: number;
  exercises?: number;
  completionRate?: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface StudentDashboardData {
  stats: StudentStats;
  upcomingWorkouts: WorkoutSummary[];
  recentWorkouts: WorkoutSummary[];
  notifications: Array<{
    id: string;
    message: string;
    type: 'info' | 'warning' | 'success';
    date: string;
  }>;
}

// Hook principal para dados do dashboard do aluno
export const useStudentDashboard = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['student-dashboard', user?.userId],
    queryFn: async (): Promise<StudentDashboardData> => {
      if (!user?.userId) {
        throw new Error('Usuário não autenticado');
      }

      try {
        console.log('🔄 Carregando dados do dashboard do aluno...');
        
        // Buscar dados analíticos do dashboard
        const dashboardStats = await analyticsService.getDashboardStats(user.userId);
        
        // Buscar próximos treinos
        const userWorkouts = await workoutService.getUserWorkouts(user.userId);
        const nextWorkout = userWorkouts.find(w => 
          new Date(w.scheduled_time || '') > new Date()
        );
        
        // Buscar metas ativas
        const activeGoals = await goalService.getUserGoals(user.userId);
        const activeGoalsCount = activeGoals.filter(g => g.status === 'active').length;
        
        // Buscar medidas corporais mais recentes
        const measurements = await progressService.getBodyMeasurements(user.userId);
        const latestMeasurement = measurements[0];
        
        const dashboardData: StudentDashboardData = {
          welcomeMessage: `Olá, ${user.name}! Pronto para seu treino hoje?`,
          lastLoginDate: new Date().toISOString(),
          currentStreak: dashboardStats?.workout_streak || 0,
          nextWorkout: nextWorkout ? {
            id: nextWorkout.id.toString(),
            name: nextWorkout.title,
            scheduledTime: nextWorkout.scheduled_time || ''
          } : undefined,
          quickStats: {
            completedWorkouts: dashboardStats?.total_workouts || 0,
            currentWeight: latestMeasurement?.weight || 0,
            activeGoals: activeGoalsCount,
            weeklyProgress: dashboardStats?.weekly_completion_rate || 0
          }
        };
        
        console.log('✅ Dados do dashboard carregados com sucesso');
        return dashboardData;
      } catch (error) {
        console.error('❌ Erro ao carregar dashboard:', error);
        // Fallback com dados básicos
        return {
          welcomeMessage: `Olá, ${user.name}! Bem-vindo ao seu dashboard.`,
          lastLoginDate: new Date().toISOString(),
          currentStreak: 0,
          quickStats: {
            completedWorkouts: 0,
            currentWeight: 0,
            activeGoals: 0,
            weeklyProgress: 0
          }
        };
      }
    },
    enabled: !!user?.userId,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 30 * 60 * 1000, // 30 minutos (cacheTime foi renomeado para gcTime no v5)
    retry: 2
  });
};

// Hook para estatísticas do aluno
export const useStudentStats = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['student-stats', user?.userId],
    queryFn: async (): Promise<StudentStats> => {
      if (!user?.userId) {
        throw new Error('Usuário não autenticado');
      }

      // TODO: Implementar query real usando MCP Supabase
      // const result = await mcp2_execute_sql({
      //   query: `
      //     SELECT 
      //       COUNT(*) as workouts_completed,
      //       -- outras queries...
      //     FROM workout_logs 
      //     WHERE user_id = $1 AND created_at >= date_trunc('month', now())
      //   `,
      //   params: [user.id]
      // });

      return {
        totalWorkouts: 12,
        thisWeekWorkouts: 4,
        totalHours: 28,
        averageSession: 65,
        personalRecords: 8,
        currentStreak: 7,
        achievements: 15,
        completionRate: 85
      };
    },
    enabled: !!user?.userId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
};

// Hook para treinos do aluno
export const useStudentWorkouts = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['student-workouts', user?.userId],
    queryFn: async (): Promise<{ upcoming: WorkoutSummary[]; recent: WorkoutSummary[] }> => {
      if (!user?.userId) {
        throw new Error('Usuário não autenticado');
      }

      // TODO: Implementar queries reais usando MCP Supabase
      return {
        upcoming: [
          {
            id: 'workout-1',
            name: 'Treino de Peito e Tríceps',
            type: 'scheduled',
            date: new Date().toISOString(),
            duration: 45,
            exercises: 8,
            difficulty: 'intermediate'
          }
        ],
        recent: [
          {
            id: 'workout-2',
            name: 'Cardio HIIT',
            type: 'completed',
            date: new Date(Date.now() - 86400000).toISOString(),
            duration: 30,
            exercises: 6,
            completionRate: 100,
            difficulty: 'advanced'
          }
        ]
      };
    },
    enabled: !!user?.userId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
};

export default useStudentDashboard;
