import React, { Suspense } from 'react';
import { Switch, Route } from 'wouter';
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { useAuth } from "@/contexts/auth-context";
import { ErrorBoundary } from "@/components/error-boundary";
import { LoadingSpinner } from './components/ui/loading-spinner';

// ===== LAZY LOAD COMPONENTS - SEGUINDO @/regras =====
// Importação otimizada para performance, divisão clara por perfil

// Páginas Públicas
const SelectProfile = React.lazy(() => import('@/pages/public/SelectProfile'));
const LoginTrainer = React.lazy(() => import('@/pages/public/LoginTrainer'));
const LoginStudent = React.lazy(() => import('@/pages/public/LoginStudent'));
const SignupTrainer = React.lazy(() => import('@/pages/public/SignupTrainer'));
const SignupDeniedStudent = React.lazy(() => import('@/pages/public/SignupDeniedStudent'));

// Páginas do Trainer (Professor)
const TrainerDashboard = React.lazy(() => import('@/pages/trainer/TrainerDashboard'));
const StudentsList = React.lazy(() => import('@/pages/trainer/students/StudentsList'));
const AddStudent = React.lazy(() => import('@/pages/trainer/students/AddStudent'));
const EditStudent = React.lazy(() => import('@/pages/trainer/students/EditStudent'));
const SignupLink = React.lazy(() => import('@/pages/trainer/SignupLink'));
const PublicSignup = React.lazy(() => import('@/pages/public/PublicSignup'));
const StudentDetail = React.lazy(() => import('@/pages/trainer/students/StudentDetail'));
const PaymentsStudent = React.lazy(() => import('@/pages/trainer/payments/PaymentsStudent'));
const PaymentsStudentCreate = React.lazy(() => import('@/pages/trainer/payments/PaymentsStudentCreate'));
const PlansWelcome = React.lazy(() => import('@/pages/trainer/plans/PlansWelcome'));
const PlansCreate = React.lazy(() => import('@/pages/trainer/plans/PlansCreate'));
const PlansManage = React.lazy(() => import('@/pages/trainer/plans/PlansManage'));
const WorkoutLibrary = React.lazy(() => import('@/pages/trainer/workouts/WorkoutLibrary'));
const ExerciseLibrary = React.lazy(() => import('@/pages/trainer/exercises/ExerciseLibrary'));
const EvaluationsOverview = React.lazy(() => import('@/pages/trainer/evaluations/EvaluationsOverview'));
const FinancialOverview = React.lazy(() => import('@/pages/trainer/financial/FinancialOverview'));
const Schedule = React.lazy(() => import('@/pages/trainer/Schedule'));

// Páginas do Student (Aluno)
const StudentDashboard = React.lazy(() => import('@/pages/student/StudentDashboard'));
const MyWorkouts = React.lazy(() => import('@/pages/student/MyWorkouts'));
const StudentEvaluations = React.lazy(() => import('@/pages/student/StudentEvaluations'));
const MyProgress = React.lazy(() => import('@/pages/student/MyProgress'));
const StudentInvoices = React.lazy(() => import('@/pages/student/StudentInvoices'));

// Páginas Auxiliares (manter as existentes para não quebrar)
const UserProfile = React.lazy(() => import('@/pages/user-profile'));
const NotFound = React.lazy(() => import('@/pages/not-found'));

function AppRouter() {
  const { user, isLoading, isStudent, isTrainer } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Switch>
        {/* ===== ROTA RAIZ - SELEÇÃO DE PERFIL ===== */}
        <Route path="/">
          {() => (!user ? <SelectProfile /> : isStudent ? <StudentDashboard /> : <TrainerDashboard />)}
        </Route>
        
        {/* ===== ROTAS PÚBLICAS - AUTENTICAÇÃO ===== */}
        <Route path="/login/student">
          {() => (!user ? <LoginStudent /> : isStudent ? <StudentDashboard /> : <TrainerDashboard />)}
        </Route>
        <Route path="/login/trainer">
          {() => (!user ? <LoginTrainer /> : isStudent ? <StudentDashboard /> : <TrainerDashboard />)}
        </Route>
        <Route path="/signup/trainer" component={SignupTrainer} />
        <Route path="/signup/student" component={SignupDeniedStudent} />
        
        {/* ===== ROTAS DO PROFESSOR (TRAINER) ===== */}
        <Route path="/trainer/dashboard">
          {() => (user && isTrainer ? <TrainerDashboard /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/students">
          {() => (user && isTrainer ? <StudentsList /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/students/add">
          {() => (user && isTrainer ? <AddStudent /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/signup-link">
          {() => (user && isTrainer ? <SignupLink /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/students/edit/:id">
          {(params) => (user && isTrainer ? <EditStudent studentId={params.id} /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/students/:id">
          {(params) => (user && isTrainer ? <StudentDetail studentId={params.id} /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/students/:id/payments">
          {(params) => (user && isTrainer ? <PaymentsStudent studentId={params.id} /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/students/:id/payments/create">
          {(params) => (user && isTrainer ? <PaymentsStudentCreate studentId={params.id} /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/plans">
          {() => (user && isTrainer ? <PlansWelcome /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/plans/create">
          {() => (user && isTrainer ? <PlansCreate /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/plans/manage">
          {() => (user && isTrainer ? <PlansManage /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/workouts">
          {() => (user && isTrainer ? <WorkoutLibrary /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/exercises">
          {() => (user && isTrainer ? <ExerciseLibrary /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/evaluations">
          {() => (user && isTrainer ? <EvaluationsOverview /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/financial">
          {() => (user && isTrainer ? <FinancialOverview /> : <SelectProfile />)}
        </Route>
        <Route path="/trainer/schedule">
          {() => (user && isTrainer ? <Schedule /> : <SelectProfile />)}
        </Route>
        
        {/* ===== ROTAS DO ALUNO (STUDENT) ===== */}
        <Route path="/student/dashboard">
          {() => (user && isStudent ? <StudentDashboard /> : <SelectProfile />)}
        </Route>
        <Route path="/student/workouts">
          {() => (user && isStudent ? <MyWorkouts /> : <SelectProfile />)}
        </Route>
        <Route path="/student/evaluations">
          {() => (user && isStudent ? <StudentEvaluations /> : <SelectProfile />)}
        </Route>
        <Route path="/student/progress">
          {() => (user && isStudent ? <MyProgress /> : <SelectProfile />)}
        </Route>
        <Route path="/student/invoices">
          {() => (user && isStudent ? <StudentInvoices /> : <SelectProfile />)}
        </Route>
        <Route path="/register/trainer" component={SignupTrainer} />
        
        {/* Rota de Perfil - Protegida */}
        <Route path="/profile">
          {() => (user ? <UserProfile /> : <Landing />)}
        </Route>
        
        <Route path="/login/trainer">
          <SignupTrainer />
        </Route>
        <Route path="/signup/:trainerId">
          <PublicSignup />
        </Route>
        <Route path="/">
          <SelectProfile />
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <ErrorBoundary>
            <Suspense fallback={<LoadingSpinner />}>
              <AppRouter />
            </Suspense>
          </ErrorBoundary>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
