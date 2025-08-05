import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { 
  Dumbbell, Plus, Edit, Copy, Calendar, User, 
  Clock, TrendingUp, Play, Activity, CheckCircle, Eye
} from 'lucide-react';
import { workoutService } from '@/services/supabase-api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface WorkoutPlan {
  id: number;
  title: string;
  description: string;
  studentId: number;
  studentName: string;
  status: 'active' | 'completed' | 'paused' | 'draft';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  frequency: number;
  duration: number;
  goals: string[];
  progress: {
    completedWorkouts: number;
    totalWorkouts: number;
    adherence: number;
  };
  createdAt: string;
}

interface WorkoutPlansProps {
  userId: number;
  userType: 'trainer' | 'student';
}

const WorkoutPlans: React.FC<WorkoutPlansProps> = ({ userId, userType }) => {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [activeTab, setActiveTab] = useState('active');
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newPlan, setNewPlan] = useState({
    title: '',
    description: '',
    studentId: 0,
    difficulty: 'intermediate',
    frequency: 3,
    duration: 8,
    goals: ['']
  });

  const queryClient = useQueryClient();

  // Query para carregar planos de treino
  const {
    data: plans = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['workout-plans', userId, userType],
    queryFn: async () => {
      console.log('📋 Carregando planos de treino do Supabase...');
      
      try {
        const response = await workoutService.getWorkoutPlans({
          userId,
          userType: userType as 'trainer' | 'student'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar planos');
        }
        
        console.log('✅ Planos carregados do Supabase:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar planos:', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Mutation para criar plano
  const createPlanMutation = useMutation({
    mutationFn: async (planData: any) => {
      console.log('📝 Criando plano no Supabase:', planData);
      
      const response = await workoutService.createWorkoutPlan({
        ...planData,
        trainerId: userType === 'personal_trainer' ? userId : undefined
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao criar plano');
      }
      
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workout-plans'] });
      setIsCreatePlanOpen(false);
      resetPlanForm();
      toast.success('Plano criado com sucesso!');
      console.log('✅ Plano criado:', data);
    },
    onError: (error: any) => {
      console.error('❌ Erro ao criar plano:', error);
      toast.error(error.message || 'Erro ao criar plano');
    }
  });

  // Mutation para duplicar plano
  const duplicatePlanMutation = useMutation({
    mutationFn: async (planId: number) => {
      console.log('📋 Duplicando plano:', planId);
      
      const response = await workoutService.duplicateWorkoutPlan(planId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao duplicar plano');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-plans'] });
      toast.success('Plano duplicado com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao duplicar plano:', error);
      toast.error(error.message || 'Erro ao duplicar plano');
    }
  });

  // Mutation para excluir plano
  const deletePlanMutation = useMutation({
    mutationFn: async (planId: number) => {
      console.log('📋 Excluindo plano:', planId);
      
      const response = await workoutService.deleteWorkoutPlan(planId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao excluir plano');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-plans'] });
      toast.success('Plano excluído com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao excluir plano:', error);
      toast.error(error.message || 'Erro ao excluir plano');
    }
  });

  // Mutation para atualizar status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ planId, status }: { planId: number; status: string }) => {
      const response = await workoutService.updateWorkoutPlanStatus(planId, status);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao atualizar status');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-plans'] });
      toast.success('Status atualizado com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao atualizar status:', error);
      toast.error(error.message || 'Erro ao atualizar status');
    }
  });

  const createWorkoutPlan = async () => {
    if (!newPlan.title || !newPlan.studentId) {
      toast.error('Título e aluno são obrigatórios');
      return;
    }

    const cleanGoals = newPlan.goals.filter(g => g.trim() !== '');
    if (cleanGoals.length === 0) {
      toast.error('Pelo menos um objetivo é obrigatório');
      return;
    }

    createPlanMutation.mutate({
      title: newPlan.title,
      description: newPlan.description,
      studentId: newPlan.studentId,
      difficulty: newPlan.difficulty,
      frequency: newPlan.frequency,
      duration: newPlan.duration,
      goals: cleanGoals,
      startDate: newPlan.startDate
    });
  };

  const duplicatePlan = async (planId: number) => {
    duplicatePlanMutation.mutate(planId);
  };

  const addGoal = () => {
    setNewPlan(prev => ({
      ...prev,
      goals: [...prev.goals, '']
    }));
  };

  const updateGoal = (index: number, value: string) => {
    setNewPlan(prev => ({
      ...prev,
      goals: prev.goals.map((goal, i) => i === index ? value : goal)
    }));
  };

  const resetPlanForm = () => {
    setNewPlan({
      title: '',
      description: '',
      studentId: 0,
      difficulty: 'intermediate',
      frequency: 3,
      duration: 8,
      goals: ['']
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Ativo</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">Concluído</Badge>;
      case 'paused':
        return <Badge className="bg-yellow-100 text-yellow-800">Pausado</Badge>;
      case 'draft':
        return <Badge className="bg-gray-100 text-gray-800">Rascunho</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return <Badge className="bg-green-100 text-green-800">Iniciante</Badge>;
      case 'intermediate':
        return <Badge className="bg-yellow-100 text-yellow-800">Intermediário</Badge>;
      case 'advanced':
        return <Badge className="bg-red-100 text-red-800">Avançado</Badge>;
      default:
        return <Badge variant="outline">{difficulty}</Badge>;
    }
  };

  const getProgressColor = (adherence: number) => {
    if (adherence >= 90) return 'bg-green-500';
    if (adherence >= 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const filteredPlans = plans.filter(plan => {
    switch (activeTab) {
      case 'active': return plan.status === 'active';
      case 'completed': return plan.status === 'completed';
      case 'paused': return plan.status === 'paused';
      case 'draft': return plan.status === 'draft';
      default: return true;
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Dumbbell className="w-6 h-6 mr-3 text-blue-500" />
            Planos de Treino
          </h2>
          <p className="text-gray-600">Gerencie planos personalizados para seus alunos</p>
        </div>
        
        {userType === 'personal_trainer' && (
          <Dialog open={isCreatePlanOpen} onOpenChange={setIsCreatePlanOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Novo Plano
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Criar Novo Plano de Treino</DialogTitle>
                <DialogDescription>Configure um plano personalizado</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Título do Plano</Label>
                    <Input
                      placeholder="Ex: Plano Hipertrofia Maria"
                      value={newPlan.title}
                      onChange={(e) => setNewPlan(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Aluno</Label>
                    <Select onValueChange={(value) => setNewPlan(prev => ({ ...prev, studentId: parseInt(value) }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o aluno" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Maria Silva</SelectItem>
                        <SelectItem value="2">João Santos</SelectItem>
                        <SelectItem value="3">Ana Costa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Textarea
                    placeholder="Descrição do plano..."
                    value={newPlan.description}
                    onChange={(e) => setNewPlan(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Dificuldade</Label>
                    <Select value={newPlan.difficulty} onValueChange={(value) => 
                      setNewPlan(prev => ({ ...prev, difficulty: value }))
                    }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Iniciante</SelectItem>
                        <SelectItem value="intermediate">Intermediário</SelectItem>
                        <SelectItem value="advanced">Avançado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Frequência (dias/semana)</Label>
                    <Input
                      type="number"
                      min="1"
                      max="7"
                      value={newPlan.frequency}
                      onChange={(e) => setNewPlan(prev => ({ ...prev, frequency: parseInt(e.target.value) || 1 }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Duração (semanas)</Label>
                    <Input
                      type="number"
                      min="1"
                      max="52"
                      value={newPlan.duration}
                      onChange={(e) => setNewPlan(prev => ({ ...prev, duration: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Objetivos do Plano</Label>
                  {newPlan.goals.map((goal, index) => (
                    <div key={index} className="flex space-x-2">
                      <Input
                        placeholder="Ex: Ganho de massa muscular"
                        value={goal}
                        onChange={(e) => updateGoal(index, e.target.value)}
                      />
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addGoal}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Objetivo
                  </Button>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsCreatePlanOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={createWorkoutPlan}>
                    Criar Plano
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-500">Planos Ativos</p>
                <p className="text-xl font-bold">{plans.filter(p => p.status === 'active').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm text-gray-500">Concluídos</p>
                <p className="text-xl font-bold">{plans.filter(p => p.status === 'completed').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-gray-500">Aderência Média</p>
                <p className="text-xl font-bold">
                  {plans.length > 0 
                    ? Math.round(plans.reduce((sum, p) => sum + p.progress.adherence, 0) / plans.length)
                    : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-gray-500">Total Planos</p>
                <p className="text-xl font-bold">{plans.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active">Ativos ({plans.filter(p => p.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="draft">Rascunhos ({plans.filter(p => p.status === 'draft').length})</TabsTrigger>
          <TabsTrigger value="paused">Pausados ({plans.filter(p => p.status === 'paused').length})</TabsTrigger>
          <TabsTrigger value="completed">Concluídos ({plans.filter(p => p.status === 'completed').length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPlans.map((plan) => (
              <Card key={plan.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <CardTitle className="text-lg">{plan.title}</CardTitle>
                      <CardDescription>{plan.description}</CardDescription>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(plan.status)}
                        {getDifficultyBadge(plan.difficulty)}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      {userType === 'personal_trainer' && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => duplicatePlan(plan.id)}>
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Student & Schedule Info */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span>{plan.studentName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span>{plan.frequency}x/semana • {plan.duration} semanas</span>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progresso</span>
                        <span>{plan.progress.completedWorkouts}/{plan.progress.totalWorkouts} treinos</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getProgressColor(plan.progress.adherence)}`}
                          style={{ width: `${(plan.progress.completedWorkouts / plan.progress.totalWorkouts) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Aderência: {plan.progress.adherence}%</span>
                        <span>Criado: {new Date(plan.createdAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>

                    {/* Goals */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Objetivos:</h4>
                      <div className="flex flex-wrap gap-2">
                        {plan.goals.map((goal, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {goal}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    {plan.status === 'active' && (
                      <div className="flex space-x-2">
                        <Button size="sm" className="flex-1">
                          <Play className="w-4 h-4 mr-2" />
                          Ver Treinos
                        </Button>
                        {userType === 'personal_trainer' && (
                          <Button variant="outline" size="sm">
                            Pausar
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WorkoutPlans;
