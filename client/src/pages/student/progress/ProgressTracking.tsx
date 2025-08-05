// ===== PROGRESSO E METAS DO ALUNO =====
// Baseado nas imagens: gráficos, cards, metas, evolução, medidas
// Seguindo @/regras: tipagem robusta, componente focado, responsivo

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  TrendingUp, TrendingDown, Target, Trophy, Camera, Plus,
  Calendar, Weight, Ruler, Activity, Zap, Heart, Timer,
  Award, Star, ChevronRight, BarChart3, PieChart, LineChart
} from 'lucide-react';

interface ProgressData {
  weight: { date: string; value: number }[];
  bodyFat: { date: string; value: number }[];
  muscle: { date: string; value: number }[];
  measurements: {
    chest: { date: string; value: number }[];
    waist: { date: string; value: number }[];
    arm: { date: string; value: number }[];
    thigh: { date: string; value: number }[];
  };
}

interface Goal {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
  category: 'weight' | 'strength' | 'endurance' | 'body_composition';
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'completed' | 'paused';
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedDate: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

const ProgressTracking: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedPeriod, setSelectedPeriod] = useState('3months');
  const [selectedTab, setSelectedTab] = useState('overview');

  // Mock data - em produção virá da API
  const progressData: ProgressData = {
    weight: [
      { date: '2024-01-01', value: 85.2 },
      { date: '2024-01-08', value: 84.8 },
      { date: '2024-01-15', value: 84.5 }
    ],
    bodyFat: [
      { date: '2024-01-01', value: 18.5 },
      { date: '2024-01-08', value: 18.2 },
      { date: '2024-01-15', value: 17.8 }
    ],
    muscle: [
      { date: '2024-01-01', value: 68.9 },
      { date: '2024-01-08', value: 69.2 },
      { date: '2024-01-15', value: 69.5 }
    ],
    measurements: {
      chest: [{ date: '2024-01-01', value: 102 }, { date: '2024-01-15', value: 103 }],
      waist: [{ date: '2024-01-01', value: 88 }, { date: '2024-01-15', value: 86 }],
      arm: [{ date: '2024-01-01', value: 38 }, { date: '2024-01-15', value: 38.5 }],
      thigh: [{ date: '2024-01-01', value: 58 }, { date: '2024-01-15', value: 58.5 }]
    }
  };

  const goals: Goal[] = [
    {
      id: '1',
      title: 'Perder 5kg',
      description: 'Reduzir peso corporal para melhorar definição',
      target: 5,
      current: 2.7,
      unit: 'kg',
      deadline: '2024-04-01',
      category: 'weight',
      priority: 'high',
      status: 'active'
    },
    {
      id: '2',
      title: 'Supino 100kg',
      description: 'Aumentar força no supino reto',
      target: 100,
      current: 85,
      unit: 'kg',
      deadline: '2024-03-15',
      category: 'strength',
      priority: 'medium',
      status: 'active'
    },
    {
      id: '3',
      title: 'Correr 5km em 25min',
      description: 'Melhorar resistência cardiovascular',
      target: 25,
      current: 28,
      unit: 'min',
      deadline: '2024-02-28',
      category: 'endurance',
      priority: 'medium',
      status: 'active'
    }
  ];

  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'Primeira Semana',
      description: 'Completou 7 dias consecutivos de treino',
      icon: '🏆',
      unlockedDate: '2024-01-08',
      category: 'Consistência',
      rarity: 'common'
    },
    {
      id: '2',
      title: 'Perdeu 2kg',
      description: 'Alcançou redução de 2kg no peso corporal',
      icon: '⚖️',
      unlockedDate: '2024-01-12',
      category: 'Peso',
      rarity: 'rare'
    },
    {
      id: '3',
      title: 'Força Crescente',
      description: 'Aumentou 10kg no supino reto',
      icon: '💪',
      unlockedDate: '2024-01-14',
      category: 'Força',
      rarity: 'epic'
    }
  ];

  const getGoalProgress = (goal: Goal) => {
    const progress = (goal.current / goal.target) * 100;
    return Math.min(progress, 100);
  };

  const getGoalColor = (category: string) => {
    switch (category) {
      case 'weight': return 'bg-blue-500';
      case 'strength': return 'bg-red-500';
      case 'endurance': return 'bg-green-500';
      case 'body_composition': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800';
      case 'rare': return 'bg-blue-100 text-blue-800';
      case 'epic': return 'bg-purple-100 text-purple-800';
      case 'legendary': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Vencido';
    if (diffDays === 0) return 'Hoje';
    if (diffDays === 1) return 'Amanhã';
    if (diffDays <= 7) return `${diffDays} dias`;
    if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} semanas`;
    return `${Math.ceil(diffDays / 30)} meses`;
  };

  const getCurrentValue = (type: string) => {
    switch (type) {
      case 'weight':
        return progressData.weight[progressData.weight.length - 1]?.value || 0;
      case 'bodyFat':
        return progressData.bodyFat[progressData.bodyFat.length - 1]?.value || 0;
      case 'muscle':
        return progressData.muscle[progressData.muscle.length - 1]?.value || 0;
      default:
        return 0;
    }
  };

  const getChange = (type: string) => {
    let data;
    switch (type) {
      case 'weight':
        data = progressData.weight;
        break;
      case 'bodyFat':
        data = progressData.bodyFat;
        break;
      case 'muscle':
        data = progressData.muscle;
        break;
      default:
        return 0;
    }
    
    if (data.length < 2) return 0;
    return data[data.length - 1].value - data[0].value;
  };

  const headerActions = [
    {
      id: 'add-measurement',
      label: 'Adicionar Medida',
      icon: Plus,
      variant: 'default' as const,
      onClick: () => setLocation('/student/progress/add-measurement')
    },
    {
      id: 'take-photo',
      label: 'Foto de Progresso',
      icon: Camera,
      variant: 'outline' as const,
      onClick: () => setLocation('/student/progress/photos')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Progresso', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Progresso e Metas"
          subtitle="Acompanhe sua evolução e objetivos"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Period Filter */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1month">Último Mês</SelectItem>
                    <SelectItem value="3months">Últimos 3 Meses</SelectItem>
                    <SelectItem value="6months">Últimos 6 Meses</SelectItem>
                    <SelectItem value="1year">Último Ano</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Peso Atual</p>
                      <p className="text-2xl font-bold text-gray-900">{getCurrentValue('weight')}kg</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Weight className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    {getChange('weight') < 0 ? (
                      <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingUp className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-medium ${getChange('weight') < 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(getChange('weight')).toFixed(1)}kg
                    </span>
                    <span className="text-sm text-gray-600 ml-2">no período</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Gordura Corporal</p>
                      <p className="text-2xl font-bold text-gray-900">{getCurrentValue('bodyFat')}%</p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <PieChart className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600 font-medium">
                      -{Math.abs(getChange('bodyFat')).toFixed(1)}%
                    </span>
                    <span className="text-sm text-gray-600 ml-2">no período</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Massa Muscular</p>
                      <p className="text-2xl font-bold text-gray-900">{getCurrentValue('muscle')}kg</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <Activity className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600 font-medium">
                      +{getChange('muscle').toFixed(1)}kg
                    </span>
                    <span className="text-sm text-gray-600 ml-2">no período</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="goals">Metas</TabsTrigger>
                <TabsTrigger value="measurements">Medidas</TabsTrigger>
                <TabsTrigger value="achievements">Conquistas</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Weight Progress Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <LineChart className="h-5 w-5 text-blue-600" />
                        Evolução do Peso
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                        <div className="text-center">
                          <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600">Gráfico de evolução do peso</p>
                          <p className="text-sm text-gray-500">Dados dos últimos 3 meses</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Body Composition */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <PieChart className="h-5 w-5 text-purple-600" />
                        Composição Corporal
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Massa Muscular</span>
                          <span className="text-sm text-gray-600">{getCurrentValue('muscle')}kg</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Gordura Corporal</span>
                          <span className="text-sm text-gray-600">{getCurrentValue('bodyFat')}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Peso Total</span>
                          <span className="text-sm text-gray-600">{getCurrentValue('weight')}kg</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="goals" className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Suas Metas</h3>
                  <Button onClick={() => setLocation('/student/goals/create')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Meta
                  </Button>
                </div>

                <div className="space-y-4">
                  {goals.map(goal => (
                    <Card key={goal.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-lg">{goal.title}</h4>
                              <Badge className={getPriorityColor(goal.priority)} variant="outline">
                                {goal.priority === 'high' ? 'Alta' : goal.priority === 'medium' ? 'Média' : 'Baixa'}
                              </Badge>
                            </div>
                            <p className="text-gray-600 text-sm mb-3">{goal.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Target className="h-4 w-4" />
                                {goal.current}{goal.unit} de {goal.target}{goal.unit}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatDeadline(goal.deadline)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Progresso</span>
                            <span className="font-medium">{getGoalProgress(goal).toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getGoalColor(goal.category)}`}
                              style={{ width: `${getGoalProgress(goal)}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 mt-4">
                          <Button variant="outline" size="sm" onClick={() => setLocation(`/student/goals/${goal.id}`)}>
                            Ver Detalhes
                          </Button>
                          <Button variant="outline" size="sm">
                            Editar Meta
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="measurements" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Medidas Corporais</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Peito</span>
                          <span className="text-sm text-gray-600">
                            {progressData.measurements.chest[progressData.measurements.chest.length - 1]?.value}cm
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Cintura</span>
                          <span className="text-sm text-gray-600">
                            {progressData.measurements.waist[progressData.measurements.waist.length - 1]?.value}cm
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Braço</span>
                          <span className="text-sm text-gray-600">
                            {progressData.measurements.arm[progressData.measurements.arm.length - 1]?.value}cm
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Coxa</span>
                          <span className="text-sm text-gray-600">
                            {progressData.measurements.thigh[progressData.measurements.thigh.length - 1]?.value}cm
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Fotos de Progresso</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                          <Camera className="h-8 w-8 text-gray-400" />
                        </div>
                        <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                          <Camera className="h-8 w-8 text-gray-400" />
                        </div>
                      </div>
                      <Button variant="outline" className="w-full mt-4" onClick={() => setLocation('/student/progress/photos')}>
                        <Camera className="h-4 w-4 mr-2" />
                        Adicionar Foto
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="achievements" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements.map(achievement => (
                    <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6 text-center">
                        <div className="text-4xl mb-3">{achievement.icon}</div>
                        <h3 className="font-semibold text-lg mb-2">{achievement.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Badge className={getRarityColor(achievement.rarity)} variant="outline">
                            {achievement.rarity === 'common' ? 'Comum' : 
                             achievement.rarity === 'rare' ? 'Raro' :
                             achievement.rarity === 'epic' ? 'Épico' : 'Lendário'}
                          </Badge>
                          <Badge variant="secondary">{achievement.category}</Badge>
                        </div>
                        <p className="text-xs text-gray-500">
                          Desbloqueado em {new Date(achievement.unlockedDate).toLocaleDateString('pt-BR')}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default ProgressTracking;
