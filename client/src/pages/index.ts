// ===== BARREL EXPORTS PARA TODAS AS PÁGINAS =====
// Seguindo @/regras: organização clara, imports otimizados, tipagem robusta

// ===== PÁGINAS PÚBLICAS =====
export { default as SelectProfile } from './public/SelectProfile';
export { default as LoginTrainer } from './public/LoginTrainer';
export { default as LoginStudent } from './public/LoginStudent';
export { default as SignupTrainer } from './public/SignupTrainer';
export { default as SignupDeniedStudent } from './public/SignupDeniedStudent';

// ===== PÁGINAS DO PROFESSOR (TRAINER) =====
export { default as TrainerDashboard } from './trainer/TrainerDashboard';
export { default as StudentsList } from './trainer/students/StudentsList';
export { default as StudentDetail } from './trainer/students/StudentDetail';
export { default as AddStudent } from './trainer/students/AddStudent';
export { default as RegistrationLink } from './trainer/RegistrationLink';
export { default as WorkoutLibrary } from './trainer/workouts/WorkoutLibrary';
export { default as TrainingRoutines } from './trainer/workouts/TrainingRoutines';
export { default as CreateRoutine } from './trainer/workouts/CreateRoutine';
export { default as ExerciseLibrary } from './trainer/exercises/ExerciseLibrary';
export { default as CreateExercise } from './trainer/exercises/CreateExercise';
export { default as EvaluationsOverview } from './trainer/evaluations/EvaluationsOverview';
export { default as EvaluationsData } from './trainer/evaluations/EvaluationsData';
export { default as NeuromotorFlexibility } from './trainer/evaluations/NeuromotorFlexibility';
export { default as TestHistory } from './trainer/evaluations/TestHistory';
export { default as NewTest } from './trainer/evaluations/NewTest';
export { default as AnamnesisList } from './trainer/anamnesis/AnamnesisList';
export { default as AnamnesisForm } from './trainer/anamnesis/AnamnesisForm';
export { default as StudentFinance } from './trainer/financial/StudentFinance';
export { default as FinancialOverview } from './trainer/financial/FinancialOverview';
export { default as FrequencyReport } from './trainer/reports/FrequencyReport';
export { default as MFITWallet } from './trainer/MFITWallet';
export { default as PlansManager } from './trainer/PlansManager';
export { default as ChallengeGroups } from './trainer/ChallengeGroups';
export { default as SendNotifications } from './trainer/SendNotifications';
export { default as Partners } from './trainer/Partners';
export { default as InstagramIntegration } from './trainer/InstagramIntegration';
export { default as ExclusiveMaterials } from './trainer/ExclusiveMaterials';
export { default as Store } from './trainer/Store';
export { default as Schedule } from './trainer/Schedule';

// ===== PÁGINAS DO ALUNO (STUDENT) =====
export { default as StudentDashboard } from './student/StudentDashboard';
export { default as MyWorkouts } from './student/MyWorkouts';
export { default as ExtraWorkouts } from './student/ExtraWorkouts';
export { default as StudentEvaluations } from './student/StudentEvaluations';
export { default as MyProgress } from './student/MyProgress';
export { default as StudentInvoices } from './student/StudentInvoices';
export { default as StudentFiles } from './student/StudentFiles';
