import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { goalsService, achievementsService, challengesService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { 
  Target, Trophy, Award, Star, Plus, CheckCircle, 
  Medal, BarChart3, Calendar, Zap, Play
} from 'lucide-react';

interface Goal {
  id: number;
  title: string;
  description: string;
  category: 'weight' | 'strength' | 'endurance' | 'habit';
  targetValue: number;
  currentValue: number;
  unit: string;
  targetDate: string;
  status: 'active' | 'completed' | 'paused';
  progress: number;
  points: number;
}

interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  isUnlocked: boolean;
  unlockedAt?: string;
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  type: 'individual' | 'group' | 'community';
  difficulty: 'easy' | 'medium' | 'hard';
  endDate: string;
  status: 'active' | 'completed';
  participants: number;
  progress: number;
  isParticipating: boolean;
}

interface GoalsAchievementsProps {
  userId: number;
  userType: 'trainer' | 'student';
}

const GoalsAchievements: React.FC<GoalsAchievementsProps> = ({ userId, userType }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [activeTab, setActiveTab] = useState('goals');
  const [isNewGoalOpen, setIsNewGoalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Form states
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'weight',
    targetValue: 0,
    currentValue: 0,
    unit: 'kg',
    targetDate: ''
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const queryClient = useQueryClient();

  // Query para carregar metas
  const {
    data: goals = [],
    isLoading: isLoadingGoals,
    error: goalsError,
    refetch: refetchGoals
  } = useQuery({
    queryKey: ['goals', userId],
    queryFn: async () => {
      console.log('🎯 Carregando metas do Supabase...');
      
      try {
        const response = await goalsService.getUserGoals(userId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar metas');
        }
        
        console.log('✅ Metas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar metas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para carregar conquistas
  const {
    data: achievements = [],
    isLoading: isLoadingAchievements,
    error: achievementsError
  } = useQuery({
    queryKey: ['achievements', userId],
    queryFn: async () => {
      console.log('🏆 Carregando conquistas do Supabase...');
      
      try {
        const response = await achievementsService.getUserAchievements(userId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar conquistas');
        }
        
        console.log('✅ Conquistas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar conquistas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para carregar desafios
  const {
    data: challenges = [],
    isLoading: isLoadingChallenges,
    error: challengesError
  } = useQuery({
    queryKey: ['challenges', userId],
    queryFn: async () => {
      console.log('🔥 Carregando desafios do Supabase...');
      
      try {
        const response = await challengesService.getActiveChallenges(userId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar desafios');
        }
        
        console.log('✅ Desafios carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar desafios:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Mutation para criar meta
  const createGoalMutation = useMutation({
    mutationFn: async (goalData: Omit<Goal, 'id' | 'progress'>) => {
      console.log('🎯 Criando nova meta:', goalData.title);
      
      const response = await goalsService.createGoal({
        ...goalData,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao criar meta');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Meta criada com sucesso!');
      setIsCreateModalOpen(false);
      setNewGoal({
        title: '',
        description: '',
        category: 'weight',
        targetValue: 0,
        currentValue: 0,
        unit: '',
        targetDate: ''
      });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao criar meta:', error);
      toast.error(error.message || 'Erro ao criar meta');
    }
  });

  // Mutation para atualizar progresso da meta
  const updateGoalProgressMutation = useMutation({
    mutationFn: async ({ goalId, currentValue }: { goalId: number; currentValue: number }) => {
      console.log('📈 Atualizando progresso da meta:', goalId);
      
      const response = await goalsService.updateGoalProgress(goalId, currentValue);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao atualizar progresso');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Progresso atualizado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao atualizar progresso:', error);
      toast.error(error.message || 'Erro ao atualizar progresso');
    }
  });

  // Mutation para participar de desafio
  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: number) => {
      console.log('🔥 Participando do desafio:', challengeId);
      
      const response = await challengesService.joinChallenge(challengeId, userId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao participar do desafio');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      toast.success('Você entrou no desafio!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao participar do desafio:', error);
      toast.error(error.message || 'Erro ao participar do desafio');
    }
  });

  const handleUpdateGoalProgress = (goalId: number, newValue: number) => {
    updateGoalProgressMutation.mutate({ goalId, currentValue: newValue });
  };

  const handleJoinChallenge = (challengeId: number) => {
    joinChallengeMutation.mutate(challengeId);
  };

  const handleCreateGoal = async () => {
    if (!newGoal.title || !newGoal.targetValue) {
      toast.error('Título e valor alvo são obrigatórios');
      return;
    }

    try {
      const goal: Goal = {
        id: Date.now(),
        title: newGoal.title,
        description: newGoal.description,
        category: newGoal.category as any,
        targetValue: newGoal.targetValue,
        currentValue: newGoal.currentValue,
        unit: newGoal.unit,
        targetDate: newGoal.targetDate,
        status: 'active',
        progress: 0,
        points: 100
      };

      createGoalMutation.mutate(goal);
    } catch (error) {
      toast.error('Erro ao criar meta');
    }
  };

  const loadAllData = async () => {
    try {
      const goalsResponse = await goalsService.getUserGoals(userId);
      const achievementsResponse = await achievementsService.getUserAchievements(userId);
      const challengesResponse = await challengesService.getActiveChallenges(userId);

      if (!goalsResponse.success) {
        throw new Error(goalsResponse.error || 'Erro ao carregar metas');
      }

      if (!achievementsResponse.success) {
        throw new Error(achievementsResponse.error || 'Erro ao carregar conquistas');
      }

      if (!challengesResponse.success) {
        throw new Error(challengesResponse.error || 'Erro ao carregar desafios');
      }

      setGoals(goalsResponse.data || []);
      setAchievements(achievementsResponse.data || []);
      setChallenges(challengesResponse.data || []);

    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setIsLoading(false);
    }
  };

  const isLoading = isLoadingGoals || isLoadingAchievements || isLoadingChallenges;
  const totalPoints = achievements.filter(a => a.isUnlocked).reduce((sum, a) => sum + a.points, 0);
  const unlockedAchievements = achievements.filter(a => a.isUnlocked).length;
  const activeGoals = goals.filter(g => g.status === 'active').length;
  const completedGoals = goals.filter(g => g.status === 'completed').length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando sistema de gamificação..." />
      </div>
    );
  }

  if (goalsError || achievementsError || challengesError) {
    toast.error('Erro ao carregar dados de gamificação');
  }

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Trophy className="w-6 h-6 mr-3 text-yellow-500" />
              Metas & Conquistas
            </h2>
            <p className="text-gray-600">Acompanhe seu progresso e desbloqueie conquistas</p>
          </div>
          
          <Dialog open={isNewGoalOpen} onOpenChange={setIsNewGoalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nova Meta
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Criar Nova Meta</DialogTitle>
                <DialogDescription>Defina um objetivo pessoal</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Título</Label>
                  <Input
                    placeholder="Ex: Perder 5kg"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Textarea
                    placeholder="Descrição da sua meta..."
                    value={newGoal.description}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select value={newGoal.category} onValueChange={(value) => 
                      setNewGoal(prev => ({ ...prev, category: value }))
                    }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weight">Peso</SelectItem>
                        <SelectItem value="strength">Força</SelectItem>
                        <SelectItem value="endurance">Resistência</SelectItem>
                        <SelectItem value="habit">Hábito</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Unidade</Label>
                    <Input
                      placeholder="kg, min, dias..."
                      value={newGoal.unit}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, unit: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Valor Atual</Label>
                    <Input
                      type="number"
                      value={newGoal.currentValue}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, currentValue: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Meta</Label>
                    <Input
                      type="number"
                      value={newGoal.targetValue}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, targetValue: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Data Limite</Label>
                  <Input
                    type="date"
                    value={newGoal.targetDate}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, targetDate: e.target.value }))}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsNewGoalOpen(false)}>
                    Cancelar
                  </Button>
                  <Button 
                    onClick={handleCreateGoal}
                    className="w-full"
                    disabled={createGoalMutation.isPending}
                  >
                    {createGoalMutation.isPending ? 'Criando...' : 'Criar Meta'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-500">Pontos Total</p>
                  <p className="text-xl font-bold">{totalPoints.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Medal className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-sm text-gray-500">Conquistas</p>
                  <p className="text-xl font-bold">{unlockedAchievements}/{achievements.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500">Metas Ativas</p>
                  <p className="text-xl font-bold">{activeGoals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">Concluídas</p>
                  <p className="text-xl font-bold">{completedGoals}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="goals">Metas ({goals.length})</TabsTrigger>
          <TabsTrigger value="achievements">Conquistas ({unlockedAchievements})</TabsTrigger>
          <TabsTrigger value="challenges">Desafios ({challenges.length})</TabsTrigger>
        </TabsList>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-4">
          {goals.map((goal) => (
            <Card key={goal.id} className={goal.status === 'completed' ? 'border-green-200 bg-green-50' : ''}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${
                      goal.category === 'weight' ? 'bg-blue-100' :
                      goal.category === 'strength' ? 'bg-red-100' :
                      goal.category === 'endurance' ? 'bg-orange-100' : 'bg-purple-100'
                    }`}>
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{goal.title}</h3>
                      <p className="text-sm text-gray-600">{goal.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {goal.points} pts
                    </Badge>
                    <Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
                      {goal.status === 'active' ? 'Ativa' : 'Concluída'}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>{goal.currentValue}{goal.unit} de {goal.targetValue}{goal.unit}</span>
                    <span>{goal.progress}%</span>
                  </div>
                  <Progress value={goal.progress} />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Meta: {new Date(goal.targetDate).toLocaleDateString('pt-BR')}</span>
                    <span>Categoria: {goal.category}</span>
                  </div>
                  <Button
                    onClick={() => handleUpdateGoalProgress(goal.id, goal.currentValue + 1)}
                    size="sm"
                    disabled={updateGoalProgressMutation.isPending}
                  >
                    +1
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement) => (
              <Card 
                key={achievement.id} 
                className={`${getRarityColor(achievement.rarity)} ${
                  achievement.isUnlocked ? 'opacity-100' : 'opacity-60'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-3xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium">{achievement.name}</h4>
                        {getRarityBadge(achievement.rarity)}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-yellow-600 font-medium">+{achievement.points} pts</span>
                        {achievement.isUnlocked && achievement.unlockedAt && (
                          <span className="text-gray-500">
                            {new Date(achievement.unlockedAt).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>
                    </div>
                    {achievement.isUnlocked && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Challenges Tab */}
        <TabsContent value="challenges" className="space-y-4">
          {challenges.map((challenge) => (
            <Card key={challenge.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{challenge.title}</h3>
                    <p className="text-sm text-gray-600">{challenge.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={`${
                      challenge.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                      challenge.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {challenge.difficulty === 'easy' ? 'Fácil' :
                       challenge.difficulty === 'medium' ? 'Médio' : 'Difícil'}
                    </Badge>
                    <Badge className="bg-blue-100 text-blue-800">
                      {challenge.type === 'individual' ? 'Individual' :
                       challenge.type === 'group' ? 'Grupo' : 'Comunidade'}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progresso</span>
                    <span>{challenge.progress}%</span>
                  </div>
                  <Progress value={challenge.progress} />
                  
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      <p>{challenge.participants} participantes</p>
                      <p>Termina em: {new Date(challenge.endDate).toLocaleDateString('pt-BR')}</p>
                    </div>
                    
                    {!challenge.isParticipating ? (
                      <Button 
                        onClick={() => handleJoinChallenge(challenge.id)}
                        size="sm"
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Participar
                      </Button>
                    ) : (
                      <Badge className="bg-green-100 text-green-800">
                        Participando
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GoalsAchievements;
