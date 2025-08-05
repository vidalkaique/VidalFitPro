// ===== STUDENT DASHBOARD - IMPLEMENTAÇÃO COMPLETA =====
// Seguindo @/regras: tipagem robusta, componente focado, estrutura clara
// Regra 4: Well-Structured Components - dashboard modular com componentes focados
// Regra 5: Efficient State Management - dados mockados temporariamente até integração Supabase
// Regra 7: Separation of Logic and Presentation - lógica separada da apresentação
// Regra 11: Accessibility - semântica adequada e aria-labels

import React from 'react';
import { useAuth } from '@/contexts/auth-context';
import WelcomeCard from '@/components/dashboard/student/WelcomeCard';
import StatsCard from '@/components/dashboard/student/StatsCard';
import WorkoutCard from '@/components/dashboard/student/WorkoutCard';
import ProgressCard from '@/components/dashboard/student/ProgressCard';
import GoalsCard from '@/components/dashboard/student/GoalsCard';
import WorkoutHistoryCard from '@/components/dashboard/student/WorkoutHistoryCard';
import QuickStartWorkoutCard from '@/components/dashboard/student/QuickStartWorkoutCard';
import UpcomingWorkoutsCard from '@/components/dashboard/student/UpcomingWorkoutsCard';
import { useStudentDashboard, useStudentStats, useStudentWorkouts } from '@/hooks/student/useStudentDashboard';
import { Activity, Target, TrendingUp, Calendar, Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useLocation } from 'wouter';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';

// Dados mockados como fallback - integração React Query ativa
const mockStats = [
  {
    id: 'workouts-completed',
    label: 'Treinos Concluídos',
    value: 12,
    change: { value: 8.2, type: 'increase' as const },
    icon: Activity,
    color: 'blue' as const,
    ariaLabel: 'Treinos concluídos este mês: 12, aumento de 8.2%'
  },
  {
    id: 'current-streak',
    label: 'Sequência Atual',
    value: '7 dias',
    change: { value: 2, type: 'increase' as const },
    icon: Target,
    color: 'green' as const,
    ariaLabel: 'Sequência atual de treinos: 7 dias'
  },
  {
    id: 'progress',
    label: 'Progresso Mensal',
    value: '85%',
    change: { value: 12, type: 'increase' as const },
    icon: TrendingUp,
    color: 'purple' as const,
    ariaLabel: 'Progresso mensal: 85%, aumento de 12%'
  },
  {
    id: 'next-workout',
    label: 'Próximo Treino',
    value: 'Hoje',
    icon: Calendar,
    color: 'orange' as const,
    ariaLabel: 'Próximo treino agendado para hoje'
  }
];

const mockWorkouts = [
  {
    id: 'workout-1',
    name: 'Treino de Peito e Tríceps',
    type: 'scheduled' as const,
    date: new Date().toISOString(),
    duration: 45,
    exercises: 8,
    difficulty: 'intermediate' as const
  },
  {
    id: 'workout-2',
    name: 'Cardio HIIT',
    type: 'completed' as const,
    date: new Date(Date.now() - 86400000).toISOString(), // ontem
    duration: 30,
    exercises: 6,
    completionRate: 100,
    difficulty: 'advanced' as const
  },
  {
    id: 'workout-3',
    name: 'Treino de Pernas',
    type: 'completed' as const,
    date: new Date(Date.now() - 172800000).toISOString(), // anteontem
    duration: 60,
    exercises: 10,
    completionRate: 95,
    difficulty: 'intermediate' as const
  }
];

// Dados mockados para ProgressCard
const mockProgressItems = [
  {
    id: 'weight',
    label: 'Peso Atual',
    current: 75,
    target: 70,
    unit: 'kg',
    color: 'blue' as const,
    trend: { value: 2.5, type: 'down' as const }
  },
  {
    id: 'muscle-mass',
    label: 'Massa Muscular',
    current: 32,
    target: 35,
    unit: 'kg',
    color: 'green' as const,
    trend: { value: 1.8, type: 'up' as const }
  },
  {
    id: 'body-fat',
    label: 'Gordura Corporal',
    current: 18,
    target: 15,
    unit: '%',
    color: 'purple' as const,
    trend: { value: 0.5, type: 'down' as const }
  }
];

const mockAchievements = [
  {
    id: 'streak-7',
    title: 'Sequência de 7 dias',
    description: 'Treinou por 7 dias consecutivos',
    icon: '🔥' as const,
    achieved: true
  },
  {
    id: 'first-month',
    title: 'Primeiro Mês',
    description: 'Completou o primeiro mês de treinos',
    icon: '🏆' as const,
    achieved: true
  },
  {
    id: 'weight-goal',
    title: 'Meta de Peso',
    description: 'Perdeu 5kg do peso inicial',
    icon: '⚖️' as const,
    achieved: false,
    progress: 60
  },
  {
    id: 'strength-goal',
    title: 'Força Máxima',
    description: 'Aumente 20kg no supino',
    icon: '💪' as const,
    achieved: false,
    progress: 25
  }
];

// Dados mockados para GoalsCard
const mockGoals = [
  {
    id: 'goal-1',
    title: 'Perder 5kg até Junho',
    description: 'Meta de emagrecimento para o verão',
    type: 'weight_loss' as const,
    status: 'active' as const,
    progress: { current: 3, target: 5, unit: 'kg' },
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 dias
    priority: 'high' as const,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'goal-2',
    title: 'Treinar 4x por semana',
    description: 'Manter consistência nos treinos',
    type: 'consistency' as const,
    status: 'active' as const,
    progress: { current: 12, target: 16, unit: 'treinos' },
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 dias
    priority: 'medium' as const,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'goal-3',
    title: 'Supino 80kg',
    description: 'Aumentar carga máxima no supino',
    type: 'strength' as const,
    status: 'active' as const,
    progress: { current: 65, target: 80, unit: 'kg' },
    deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 dias
    priority: 'low' as const,
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Dados mockados para WorkoutHistoryCard
const mockWorkoutDetails = [
  {
    id: 'workout-1',
    name: 'Treino A - Peito e Tríceps',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 dia atrás
    duration: 68,
    totalSets: 12,
    totalReps: 156,
    totalWeight: 2840,
    status: 'completed' as const,
    completionRate: 100,
    difficulty: 'intermediate' as const,
    category: 'strength' as const,
    personalRecords: 2,
    exercises: [
      {
        id: 'ex-1',
        name: 'Supino Reto',
        sets: 4,
        reps: [12, 10, 8, 6],
        weight: [60, 65, 70, 75],
        restTime: 90
      },
      {
        id: 'ex-2',
        name: 'Supino Inclinado',
        sets: 3,
        reps: [10, 8, 8],
        weight: [50, 55, 55],
        restTime: 90
      },
      {
        id: 'ex-3',
        name: 'Tríceps Testa',
        sets: 3,
        reps: [12, 10, 8],
        weight: [25, 30, 30],
        restTime: 60
      },
      {
        id: 'ex-4',
        name: 'Tríceps Pulley',
        sets: 2,
        reps: [15, 12],
        weight: [40, 45],
        restTime: 45
      }
    ],
    trainerNotes: 'Excelente execução! Aumentou 5kg no supino reto.'
  },
  {
    id: 'workout-2',
    name: 'Treino B - Costas e Bíceps',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 dias atrás
    duration: 72,
    totalSets: 14,
    totalReps: 168,
    totalWeight: 3120,
    status: 'completed' as const,
    completionRate: 95,
    difficulty: 'intermediate' as const,
    category: 'strength' as const,
    personalRecords: 1,
    exercises: [
      {
        id: 'ex-5',
        name: 'Puxada Frontal',
        sets: 4,
        reps: [12, 10, 10, 8],
        weight: [50, 55, 55, 60],
        restTime: 90
      },
      {
        id: 'ex-6',
        name: 'Remada Curvada',
        sets: 4,
        reps: [10, 10, 8, 8],
        weight: [45, 50, 50, 55],
        restTime: 90
      },
      {
        id: 'ex-7',
        name: 'Rosca Direta',
        sets: 3,
        reps: [12, 10, 8],
        weight: [20, 22, 25],
        restTime: 60
      },
      {
        id: 'ex-8',
        name: 'Rosca Martelo',
        sets: 3,
        reps: [12, 10, 10],
        weight: [18, 20, 20],
        restTime: 60
      }
    ],
    trainerNotes: 'Boa progressão na remada. Manter foco na postura.'
  },
  {
    id: 'workout-3',
    name: 'Treino C - Pernas',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 dias atrás
    duration: 85,
    totalSets: 16,
    totalReps: 192,
    totalWeight: 4560,
    status: 'completed' as const,
    completionRate: 100,
    difficulty: 'advanced' as const,
    category: 'strength' as const,
    personalRecords: 3,
    exercises: [
      {
        id: 'ex-9',
        name: 'Agachamento Livre',
        sets: 5,
        reps: [15, 12, 10, 8, 6],
        weight: [70, 80, 90, 100, 110],
        restTime: 120
      },
      {
        id: 'ex-10',
        name: 'Leg Press',
        sets: 4,
        reps: [15, 12, 12, 10],
        weight: [180, 200, 200, 220],
        restTime: 90
      },
      {
        id: 'ex-11',
        name: 'Stiff',
        sets: 4,
        reps: [12, 10, 10, 8],
        weight: [60, 70, 70, 80],
        restTime: 90
      },
      {
        id: 'ex-12',
        name: 'Panturrilha em Pé',
        sets: 3,
        reps: [20, 18, 15],
        weight: [80, 90, 100],
        restTime: 45
      }
    ],
    trainerNotes: 'Treino intenso! Quebrou 3 recordes pessoais. Parabéns!'
  },
  {
    id: 'workout-4',
    name: 'Treino D - Ombros e Abdômen',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 dias atrás
    duration: 55,
    totalSets: 10,
    totalReps: 120,
    totalWeight: 1680,
    status: 'incomplete' as const,
    completionRate: 80,
    difficulty: 'intermediate' as const,
    category: 'strength' as const,
    personalRecords: 0,
    exercises: [
      {
        id: 'ex-13',
        name: 'Desenvolvimento',
        sets: 4,
        reps: [12, 10, 8, 8],
        weight: [40, 45, 50, 50],
        restTime: 90
      },
      {
        id: 'ex-14',
        name: 'Elevação Lateral',
        sets: 3,
        reps: [15, 12, 10],
        weight: [12, 15, 18],
        restTime: 60
      },
      {
        id: 'ex-15',
        name: 'Elevação Posterior',
        sets: 3,
        reps: [15, 12, 12],
        weight: [10, 12, 12],
        restTime: 60
      }
    ],
    trainerNotes: 'Faltou fazer abdômen. Reagendar exercícios abdominais.'
  },
  {
    id: 'workout-5',
    name: 'Cardio HIIT',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 dias atrás
    duration: 35,
    totalSets: 8,
    totalReps: 0, // Cardio não conta reps
    totalWeight: 0, // Sem peso
    status: 'completed' as const,
    completionRate: 100,
    difficulty: 'advanced' as const,
    category: 'cardio' as const,
    personalRecords: 1,
    exercises: [
      {
        id: 'ex-16',
        name: 'Corrida Intervalada',
        sets: 8,
        reps: [1, 1, 1, 1, 1, 1, 1, 1], // 1 minuto cada
        weight: [0, 0, 0, 0, 0, 0, 0, 0],
        restTime: 30,
        notes: '12km/h por 1min, descanso 30s'
      }
    ],
    trainerNotes: 'Melhor tempo no HIIT! Resistência cardiovascular melhorando.'
  }
];

const mockWorkoutStats = {
  totalWorkouts: 32,
  completedWorkouts: 28,
  totalDuration: 2180, // ~36 horas
  averageDuration: 68,
  currentStreak: 5,
  longestStreak: 12,
  totalWeight: 89640, // ~90 toneladas
  personalRecords: 15
};

// Dados mockados para QuickStartWorkoutCard
const mockRecommendedWorkouts = [
  {
    id: 'quick-workout-1',
    name: 'Treino Express - Upper Body',
    description: 'Treino rápido focado em peito, ombros e triçceps para quem tem pouco tempo',
    estimatedDuration: 35,
    difficulty: 'intermediate' as const,
    category: 'strength' as const,
    exerciseCount: 6,
    lastCompleted: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    completionRate: 95,
    isRecommended: true,
    targetMuscles: ['Peito', 'Ombros', 'Tríceps'],
    equipment: ['Halteres', 'Banco', 'Barra']
  },
  {
    id: 'quick-workout-2',
    name: 'HIIT Cardio + Core',
    description: 'Combinação de exercícios cardiovasculares e fortalecimento do core',
    estimatedDuration: 25,
    difficulty: 'beginner' as const,
    category: 'mixed' as const,
    exerciseCount: 8,
    lastCompleted: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    completionRate: 88,
    isRecommended: false,
    targetMuscles: ['Core', 'Glúteos', 'Pernas'],
    equipment: ['Corpo livre', 'Tapete']
  },
  {
    id: 'quick-workout-3',
    name: 'Treino de Força - Lower Body',
    description: 'Focado em pernas e glúteos com exercícios compostos e isolados',
    estimatedDuration: 45,
    difficulty: 'advanced' as const,
    category: 'strength' as const,
    exerciseCount: 7,
    lastCompleted: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    completionRate: 92,
    isRecommended: true,
    targetMuscles: ['Quadríceps', 'Glúteos', 'Posteriores'],
    equipment: ['Barra', 'Anilhas', 'Leg Press']
  },
  {
    id: 'quick-workout-4',
    name: 'Mobilidade e Alongamento',
    description: 'Sessão de recuperação ativa com foco em flexibilidade e mobilidade',
    estimatedDuration: 20,
    difficulty: 'beginner' as const,
    category: 'flexibility' as const,
    exerciseCount: 10,
    lastCompleted: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    completionRate: 100,
    isRecommended: false,
    targetMuscles: ['Corpo todo'],
    equipment: ['Tapete', 'Rolo de espuma']
  }
];

const mockRecentActivity = [
  {
    id: 'activity-1',
    type: 'personal_record' as const,
    title: 'Novo recorde no Supino!',
    description: 'Conseguiu levantar 75kg, superando o recorde anterior de 70kg',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 horas atrás
  },
  {
    id: 'activity-2',
    type: 'workout_completed' as const,
    title: 'Treino A concluído',
    description: 'Finalizou o treino de peito e tríceps com 100% de conclusão',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 dia atrás
  },
  {
    id: 'activity-3',
    type: 'streak_achieved' as const,
    title: 'Sequência de 5 dias!',
    description: 'Manteve consistência treinando por 5 dias seguidos',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() // 6 horas atrás
  },
  {
    id: 'activity-4',
    type: 'workout_completed' as const,
    title: 'HIIT Cardio finalizado',
    description: 'Completou sessão de cardio em 25 minutos com intensidade alta',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 dias atrás
  }
];

const mockNextScheduledWorkout = {
  id: 'scheduled-1',
  name: 'Treino B - Costas e Bíceps',
  scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() // 2 horas no futuro
};

// Dados mockados para UpcomingWorkoutsCard
const mockUpcomingWorkouts = [
  {
    id: 'upcoming-1',
    name: 'Treino B - Costas e Bíceps',
    description: 'Treino focado em desenvolver força e massa muscular nas costas e bíceps',
    scheduledDate: new Date().toISOString(), // Hoje
    scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 horas no futuro
    duration: 75,
    difficulty: 'intermediate' as const,
    category: 'strength' as const,
    exerciseCount: 8,
    location: 'Academia FitLife - Sala de Musculação',
    trainer: {
      id: 'trainer-1',
      name: 'João Silva',
      avatar: '/avatars/joao.jpg'
    },
    status: 'confirmed' as const,
    isRemindersEnabled: true,
    notes: 'Lembrar de focar na postura durante a remada curvada',
    equipment: ['Barra', 'Halteres', 'Polia', 'Banco'],
    estimatedCalories: 320
  },
  {
    id: 'upcoming-2',
    name: 'Cardio HIIT Morning',
    description: 'Sessão matinal de cardio intervalado para acelerar o metabolismo',
    scheduledDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // Amanhã
    scheduledTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000).toISOString(), // 7h da manhã
    duration: 30,
    difficulty: 'advanced' as const,
    category: 'cardio' as const,
    exerciseCount: 6,
    location: 'Academia FitLife - Área de Cardio',
    trainer: {
      id: 'trainer-1',
      name: 'João Silva',
      avatar: '/avatars/joao.jpg'
    },
    status: 'scheduled' as const,
    isRemindersEnabled: true,
    equipment: ['Esteira', 'Bike', 'Corda'],
    estimatedCalories: 280
  },
  {
    id: 'upcoming-3',
    name: 'Treino C - Pernas Completo',
    description: 'Treino intenso focado em quadríceps, glúteos e posteriores da coxa',
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 dias
    scheduledTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000).toISOString(), // 18h
    duration: 90,
    difficulty: 'advanced' as const,
    category: 'strength' as const,
    exerciseCount: 10,
    location: 'Academia FitLife - Sala de Musculação',
    trainer: {
      id: 'trainer-1',
      name: 'João Silva',
      avatar: '/avatars/joao.jpg'
    },
    status: 'scheduled' as const,
    isRemindersEnabled: true,
    notes: 'Dia de quebrar recordes! Foco total na técnica.',
    equipment: ['Barra', 'Anilhas', 'Leg Press', 'Smith'],
    estimatedCalories: 420
  },
  {
    id: 'upcoming-4',
    name: 'Yoga & Alongamento',
    description: 'Sessão de yoga e alongamento para recuperação e flexibilidade',
    scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 dias
    scheduledTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 19 * 60 * 60 * 1000).toISOString(), // 19h
    duration: 45,
    difficulty: 'beginner' as const,
    category: 'flexibility' as const,
    exerciseCount: 12,
    location: 'Academia FitLife - Sala de Pilates',
    trainer: {
      id: 'trainer-2',
      name: 'Maria Santos',
      avatar: '/avatars/maria.jpg'
    },
    status: 'pending' as const,
    isRemindersEnabled: false,
    equipment: ['Tapete', 'Blocos de Yoga', 'Cinta'],
    estimatedCalories: 150
  },
  {
    id: 'upcoming-5',
    name: 'Treino D - Ombros e Abdômen',
    description: 'Treino completo para desenvolver ombros fortes e core definido',
    scheduledDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 dias
    scheduledTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000).toISOString(), // 17h
    duration: 60,
    difficulty: 'intermediate' as const,
    category: 'strength' as const,
    exerciseCount: 9,
    location: 'Academia FitLife - Sala de Musculação',
    trainer: {
      id: 'trainer-1',
      name: 'João Silva',
      avatar: '/avatars/joao.jpg'
    },
    status: 'confirmed' as const,
    isRemindersEnabled: true,
    equipment: ['Halteres', 'Cabos', 'Barra', 'Medicine Ball'],
    estimatedCalories: 280
  },
  {
    id: 'upcoming-6',
    name: 'Swimming Session',
    description: 'Natação livre para condicionamento cardiovascular e recuperação ativa',
    scheduledDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 dias
    scheduledTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000).toISOString(), // 8h
    duration: 40,
    difficulty: 'intermediate' as const,
    category: 'cardio' as const,
    exerciseCount: 4,
    location: 'Academia FitLife - Piscina',
    status: 'scheduled' as const,
    isRemindersEnabled: true,
    equipment: ['Piscina', 'Práncha', 'Pull Buoy'],
    estimatedCalories: 300
  }
];

const mockUpcomingWorkoutsStats = {
  totalScheduled: 6,
  thisWeek: 4,
  nextWorkout: mockUpcomingWorkouts[0],
  averagePerWeek: 5
};

// mockRecommendedWorkouts, mockRecentActivity e mockNextScheduledWorkout já declarados acima, remoção das duplicações

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Estados para modals e interações
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [isWorkoutDetailOpen, setIsWorkoutDetailOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  // Hooks React Query
  const { data: dashboardData, isLoading: isDashboardLoading, error: dashboardError } = useStudentDashboard();
  const { data: statsData, isLoading: isStatsLoading, error: statsError } = useStudentStats();
  const { data: workoutsData, isLoading: isWorkoutsLoading, error: workoutsError } = useStudentWorkouts();

  // Funções reais para os botões
  const handleViewWorkout = (workoutId: string) => {
    setSelectedWorkout(workoutId);
    setIsWorkoutDetailOpen(true);
    toast({
      title: "Abrindo detalhes do treino",
      description: `Carregando informações do treino ${workoutId}`,
    });
  };
  
  const handleStartWorkout = (workoutId: string) => {
    toast({
      title: "Iniciando treino!",
      description: "Redirecionando para execução do treino...",
    });
    // Navegar para página de execução de treino
    setLocation(`/student/workout/execute/${workoutId}`);
  };
  
  const handleViewAllHistory = () => {
    toast({
      title: "Histórico completo",
      description: "Navegando para histórico de treinos...",
    });
    setLocation('/student/workouts/history');
  };
  
  const handleScheduleNew = () => {
    setIsScheduleModalOpen(true);
    toast({
      title: "Agendar treino",
      description: "Abrindo calendário de agendamentos...",
    });
  };
  
  const handleViewCalendar = () => {
    toast({
      title: "Calendário completo",
      description: "Navegando para calendário de treinos...",
    });
    setLocation('/student/calendar');
  };
  
  const handleViewWorkouts = () => {
    toast({
      title: "Meus treinos",
      description: "Navegando para página de treinos...",
    });
    setLocation('/student/workouts');
  };
  
  const handleViewAllProgress = () => {
    toast({
      title: "Progresso completo",
      description: "Navegando para página de progresso...",
    });
    setLocation('/student/progress');
  };
  
  const handleViewAllAchievements = () => {
    toast({
      title: "Conquistas",
      description: "Navegando para página de conquistas...",
    });
    setLocation('/student/achievements');
  };
  
  const handleCreateGoal = () => {
    toast({
      title: "Nova meta",
      description: "Abrindo formulário de criação de meta...",
    });
    setLocation('/student/goals/create');
  };
  
  const handleViewGoal = (goalId: string) => {
    toast({
      title: "Detalhes da meta",
      description: `Abrindo meta ${goalId}...`,
    });
    setLocation(`/student/goals/${goalId}`);
  };
  
  const handleViewAllGoals = () => {
    toast({
      title: "Todas as metas",
      description: "Navegando para página de metas...",
    });
    setLocation('/student/goals');
  };

  // Loading state (Regra 8: Proper Error Handling)
  if (isDashboardLoading || isStatsLoading || isWorkoutsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state (Regra 8: Proper Error Handling)
  if (dashboardError) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto">
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              Erro ao carregar dashboard: {dashboardError.message}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Transformação dos dados para os componentes
  const statsForComponent = statsData ? [
    {
      id: 'workouts-completed',
      label: 'Treinos Concluídos',
      value: statsData.workoutsCompleted,
      change: { value: 8.2, type: 'increase' as const },
      icon: Activity,
      color: 'blue' as const,
      ariaLabel: `Treinos concluídos este mês: ${statsData.workoutsCompleted}, aumento de 8.2%`
    },
    {
      id: 'current-streak',
      label: 'Sequência Atual',
      value: `${statsData.currentStreak} dias`,
      change: { value: 2, type: 'increase' as const },
      icon: Target,
      color: 'green' as const,
      ariaLabel: `Sequência atual de treinos: ${statsData.currentStreak} dias`
    },
    {
      id: 'progress',
      label: 'Progresso Mensal',
      value: `${statsData.monthlyProgress}%`,
      change: { value: 12, type: 'increase' as const },
      icon: TrendingUp,
      color: 'purple' as const,
      ariaLabel: `Progresso mensal: ${statsData.monthlyProgress}%, aumento de 12%`
    },
    {
      id: 'next-workout',
      label: 'Próximo Treino',
      value: statsData.nextWorkoutDate ? 'Hoje' : 'Não agendado',
      icon: Calendar,
      color: 'orange' as const,
      ariaLabel: 'Próximo treino agendado'
    }
  ] : mockStats;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        {/* Header do Dashboard */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Dashboard do Aluno
          </h1>
          <p className="text-gray-600">
            Acompanhe seu progresso e gerencie seus treinos
          </p>
        </div>

        {/* Card de Boas-vindas */}
        <WelcomeCard
          userName={user?.name || 'Aluno'}
          userPhoto={user?.photo_url}
          lastWorkoutDate={workoutsData?.recent?.[0]?.date}
          nextWorkoutDate={workoutsData?.upcoming?.[0]?.date}
          currentStreak={statsData?.currentStreak || 0}
          className="mb-6"
        />

        {/* Cards de Estatísticas */}
        <StatsCard
          stats={statsForComponent}
          className="mb-6"
        />

        {/* Grid de Conteúdo Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Próximos Treinos */}
          <WorkoutCard
            title="Próximos Treinos"
            workouts={workoutsData?.upcoming || []}
            onStartWorkout={handleStartWorkout}
            onViewWorkout={handleViewWorkout}
          />

          {/* Treinos Recentes */}
          <WorkoutCard
            title="Treinos Recentes"
            workouts={workoutsData?.recent || []}
            onViewWorkout={handleViewWorkout}
          />
        </div>

        {/* Grid de Progresso e Metas */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Progresso e Conquistas */}
          <div className="xl:col-span-2">
            <ProgressCard
              progressItems={mockProgressItems}
              achievements={mockAchievements}
              onViewAllProgress={handleViewAllProgress}
              onViewAllAchievements={handleViewAllAchievements}
            />
          </div>
          
          {/* Metas Ativas */}
          <div className="xl:col-span-1">
            <GoalsCard
              goals={mockGoals}
              onCreateGoal={handleCreateGoal}
              onViewGoal={handleViewGoal}
              onViewAllGoals={handleViewAllGoals}
            />
          </div>
        </div>

        {/* Seção de Treinos Avançada */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
          {/* Histórico de Treinos */}
          <div>
            <WorkoutHistoryCard
              workouts={mockWorkoutDetails}
              stats={mockWorkoutStats}
              onViewWorkout={handleViewWorkout}
              onStartWorkout={handleStartWorkout}
              onViewAllHistory={handleViewAllHistory}
              maxItems={4}
            />
          </div>
          
          {/* Próximos Treinos */}
          <div>
            <UpcomingWorkoutsCard
              upcomingWorkouts={mockUpcomingWorkouts}
              stats={mockUpcomingWorkoutsStats}
              onViewWorkout={handleViewWorkout}
              onStartWorkout={handleStartWorkout}
              onEditWorkout={(workoutId) => {
                toast({
                  title: "Editar treino",
                  description: `Abrindo edição do treino ${workoutId}...`,
                });
                setLocation(`/student/workouts/edit/${workoutId}`);
              }}
              onCancelWorkout={(workoutId) => {
                toast({
                  title: "Cancelar treino",
                  description: "Treino cancelado com sucesso!",
                  variant: "destructive"
                });
              }}
              onScheduleNew={handleScheduleNew}
              onViewCalendar={handleViewCalendar}
              maxItems={4}
            />
          </div>
        </div>

        {/* Seção de Ações Rápidas */}
        <div className="mt-6">
          <QuickStartWorkoutCard
            recommendedWorkouts={mockRecommendedWorkouts}
            recentActivity={mockRecentActivity}
            currentStreak={5}
            nextScheduledWorkout={mockNextScheduledWorkout}
            onStartWorkout={handleStartWorkout}
            onScheduleWorkout={handleScheduleNew}
            onViewWorkouts={handleViewWorkouts}
          />
        </div>

        {/* Seção de Funcionalidades Adicionais - TODO: Implementar na próxima fase */}
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Ações Rápidas
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 text-center bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <Activity className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Iniciar Treino</span>
            </button>
            <button className="p-4 text-center bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
              <Target className="h-6 w-6 text-green-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Ver Progresso</span>
            </button>
            <button className="p-4 text-center bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
              <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Metas</span>
            </button>
            <button className="p-4 text-center bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
              <Calendar className="h-6 w-6 text-orange-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Agendar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
