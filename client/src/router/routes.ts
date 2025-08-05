// ===== ESTRUTURA DE ROTAS BASEADA NAS IMAGENS DE REFERÊNCIA =====
// Seguindo @/regras: tipagem robusta, organização clara, DRY principle

export interface RouteConfig {
  path: string;
  component: string;
  title: string;
  icon?: string;
  requiresAuth: boolean;
  userType?: 'personal_trainer' | 'student';
  showInSidebar?: boolean;
}

// ===== ROTAS PÚBLICAS =====
export const PUBLIC_ROUTES: RouteConfig[] = [
  {
    path: '/',
    component: 'SelectProfile',
    title: 'Selecionar Perfil',
    requiresAuth: false
  },
  {
    path: '/login/trainer',
    component: 'LoginTrainer',
    title: 'Login Professor',
    requiresAuth: false
  },
  {
    path: '/login/student',
    component: 'LoginStudent', 
    title: 'Login Aluno',
    requiresAuth: false
  },
  {
    path: '/signup/trainer',
    component: 'SignupTrainer',
    title: 'Cadastro Professor',
    requiresAuth: false
  },
  {
    path: '/signup/student',
    component: 'SignupDeniedStudent',
    title: 'Cadastro Negado',
    requiresAuth: false
  }
];

// ===== ROTAS DO PROFESSOR (TRAINER) =====
export const TRAINER_ROUTES: RouteConfig[] = [
  // Dashboard Principal
  {
    path: '/trainer/dashboard',
    component: 'TrainerDashboard',
    title: 'Dashboard',
    icon: 'home',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Gestão de Alunos
  {
    path: '/trainer/students',
    component: 'StudentsList',
    title: 'Gerenciador de Alunos',
    icon: 'users',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  {
    path: '/trainer/students/:studentId',
    component: 'StudentDetail',
    title: 'Detalhes do Aluno',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/students/add',
    component: 'AddStudent',
    title: 'Adicionar Aluno',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Link de Cadastro
  {
    path: '/trainer/registration-link',
    component: 'RegistrationLink',
    title: 'Link de Cadastro',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Biblioteca de Treinos
  {
    path: '/trainer/workouts',
    component: 'WorkoutLibrary',
    title: 'Biblioteca de Treinos',
    icon: 'dumbbell',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  {
    path: '/trainer/workouts/:studentId/routines',
    component: 'TrainingRoutines',
    title: 'Rotinas de Treino',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/workouts/create-routine',
    component: 'CreateRoutine',
    title: 'Criar Rotina',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Biblioteca de Exercícios
  {
    path: '/trainer/exercises',
    component: 'ExerciseLibrary',
    title: 'Biblioteca de Exercícios',
    icon: 'exercise',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  {
    path: '/trainer/exercises/create',
    component: 'CreateExercise',
    title: 'Criar Exercício',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Avaliações
  {
    path: '/trainer/evaluations/:studentId',
    component: 'EvaluationsOverview',
    title: 'Avaliações Físicas',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/evaluations/:studentId/details',
    component: 'EvaluationsData',
    title: 'Detalhes das Avaliações',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/evaluations/:studentId/neuromotor',
    component: 'NeuromotorFlexibility',
    title: 'Neuromotores e Flexibilidade',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/evaluations/:studentId/test/:testType',
    component: 'TestHistory',
    title: 'Histórico de Teste',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/evaluations/:studentId/test/:testType/new',
    component: 'NewTest',
    title: 'Novo Teste',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Anamneses
  {
    path: '/trainer/anamnesis/:studentId',
    component: 'AnamnesisList',
    title: 'Anamneses',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/anamnesis/:studentId/:anamnesisId',
    component: 'AnamnesisForm',
    title: 'Questionário de Anamnese',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Financeiro
  {
    path: '/trainer/financial/:studentId',
    component: 'StudentFinance',
    title: 'Finanças do Aluno',
    requiresAuth: true,
    userType: 'trainer'
  },
  {
    path: '/trainer/financial/overview',
    component: 'FinancialOverview',
    title: 'Finanças Pessoais',
    icon: 'dollar-sign',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Relatórios
  {
    path: '/trainer/reports/frequency',
    component: 'FrequencyReport',
    title: 'Relatório de Frequência',
    requiresAuth: true,
    userType: 'trainer'
  },
  
  // Carteira MFIT
  {
    path: '/trainer/mfit-wallet',
    component: 'MFITWallet',
    title: 'Carteira MFIT',
    icon: 'id-card',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Gerenciador de Planos
  {
    path: '/trainer/plans',
    component: 'PlansManager',
    title: 'Gerenciador de Planos',
    icon: 'clipboard-list',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Grupos de Desafio
  {
    path: '/trainer/challenges',
    component: 'ChallengeGroups',
    title: 'Grupos de Desafio',
    icon: 'trophy',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Notificações
  {
    path: '/trainer/notifications',
    component: 'SendNotifications',
    title: 'Enviar Notificações',
    icon: 'bell',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Parceiros
  {
    path: '/trainer/partners',
    component: 'Partners',
    title: 'Parceiros',
    icon: 'handshake',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Instagram
  {
    path: '/trainer/instagram',
    component: 'InstagramIntegration',
    title: 'Instagram',
    icon: 'instagram',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Materiais Exclusivos
  {
    path: '/trainer/exclusive-materials',
    component: 'ExclusiveMaterials',
    title: 'Materiais Exclusivos',
    icon: 'star',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Loja
  {
    path: '/trainer/store',
    component: 'Store',
    title: 'Loja',
    icon: 'shopping-cart',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  },
  
  // Agenda
  {
    path: '/trainer/schedule',
    component: 'Schedule',
    title: 'Agenda',
    icon: 'calendar',
    requiresAuth: true,
    userType: 'trainer',
    showInSidebar: true
  }
];

// ===== ROTAS DO ALUNO (STUDENT) =====
export const STUDENT_ROUTES: RouteConfig[] = [
  // Dashboard Principal
  {
    path: '/student/dashboard',
    component: 'StudentDashboard',
    title: 'Dashboard',
    icon: 'home',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  },
  
  // Meus Treinos
  {
    path: '/student/workouts',
    component: 'MyWorkouts',
    title: 'Treinos',
    icon: 'dumbbell',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  },
  {
    path: '/student/workouts/extra',
    component: 'ExtraWorkouts',
    title: 'Treinos Extra',
    icon: 'plus-circle',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  },
  
  // Avaliações
  {
    path: '/student/evaluations',
    component: 'StudentEvaluations',
    title: 'Avaliações',
    icon: 'clipboard-check',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  },
  
  // Progresso
  {
    path: '/student/progress',
    component: 'MyProgress',
    title: 'Meu Progresso',
    icon: 'trending-up',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  },
  
  // Faturas
  {
    path: '/student/invoices',
    component: 'StudentInvoices',
    title: 'Faturas',
    icon: 'dollar-sign',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  },
  
  // Arquivos
  {
    path: '/student/files',
    component: 'StudentFiles',
    title: 'Arquivos',
    icon: 'folder',
    requiresAuth: true,
    userType: 'student',
    showInSidebar: true
  }
];

// ===== TODAS AS ROTAS COMBINADAS =====
export const ALL_ROUTES: RouteConfig[] = [
  ...PUBLIC_ROUTES,
  ...TRAINER_ROUTES,
  ...STUDENT_ROUTES
];

// ===== HELPER FUNCTIONS =====
export const getRoutesByUserType = (userType: 'personal_trainer' | 'student'): RouteConfig[] => {
  return userType === 'personal_trainer' ? TRAINER_ROUTES : STUDENT_ROUTES;
};

export const getSidebarRoutes = (userType: 'personal_trainer' | 'student'): RouteConfig[] => {
  return getRoutesByUserType(userType).filter(route => route.showInSidebar);
};

export const getRouteByPath = (path: string): RouteConfig | undefined => {
  return ALL_ROUTES.find(route => route.path === path);
};
