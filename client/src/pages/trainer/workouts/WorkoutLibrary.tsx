// ===== BIBLIOTECA DE TREINOS =====
// Baseado nas imagens 26-35: biblioteca, criação, templates, exercícios
// Seguindo @/regras: tipagem robusta, componente focado, responsivo, acessibilidade

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import FilterChips from '@/components/ui/filter-chips';
import TabsHorizontal from '@/components/ui/tabs-horizontal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Activity,
  Plus,
  Search,
  Filter,
  Download,
  Copy,
  Edit,
  Trash2,
  Clock,
  Target,
  Users,
  Calendar,
  TrendingUp,
  MoreHorizontal,
  PlayCircle,
  Star,
  BookOpen,
  Zap,
  Heart,
  Dumbbell
} from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  category: string;
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  muscleGroups: string[];
  duration?: number;
}

interface Workout {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  exercises: Exercise[];
  createdBy: string;
  createdAt: string;
  isTemplate: boolean;
  usageCount: number;
  rating: number;
  tags: string[];
}

interface FilterOption {
  id: string;
  label: string;
  value: string;
  count?: number;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
}

const WorkoutLibrary: React.FC = () => {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Dados simulados baseados nas imagens
  const workouts: Workout[] = [
    {
      id: '1',
      name: 'Treino de Peito Completo',
      description: 'Treino focado no desenvolvimento do peitoral com exercícios compostos e isolados',
      category: 'Hipertrofia',
      difficulty: 'intermediate',
      duration: 60,
      exercises: [
        { id: '1', name: 'Supino Reto', category: 'Peito', equipment: 'Barra', difficulty: 'intermediate', muscleGroups: ['Peito', 'Tríceps'] },
        { id: '2', name: 'Supino Inclinado', category: 'Peito', equipment: 'Halter', difficulty: 'intermediate', muscleGroups: ['Peito'] },
        { id: '3', name: 'Crucifixo', category: 'Peito', equipment: 'Halter', difficulty: 'beginner', muscleGroups: ['Peito'] }
      ],
      createdBy: 'Você',
      createdAt: '2024-01-15',
      isTemplate: true,
      usageCount: 15,
      rating: 4.8,
      tags: ['Peito', 'Hipertrofia', 'Avançado']
    },
    {
      id: '2',
      name: 'HIIT Cardio Intenso',
      description: 'Treino de alta intensidade para queima de gordura e condicionamento',
      category: 'Cardio',
      difficulty: 'advanced',
      duration: 30,
      exercises: [
        { id: '4', name: 'Burpees', category: 'Cardio', equipment: 'Corpo livre', difficulty: 'intermediate', muscleGroups: ['Corpo todo'] },
        { id: '5', name: 'Mountain Climbers', category: 'Cardio', equipment: 'Corpo livre', difficulty: 'beginner', muscleGroups: ['Core', 'Pernas'] },
        { id: '6', name: 'Jump Squats', category: 'Cardio', equipment: 'Corpo livre', difficulty: 'intermediate', muscleGroups: ['Pernas'] }
      ],
      createdBy: 'Você',
      createdAt: '2024-01-20',
      isTemplate: false,
      usageCount: 8,
      rating: 4.5,
      tags: ['Cardio', 'HIIT', 'Queima de gordura']
    },
    {
      id: '3',
      name: 'Treino de Pernas Iniciante',
      description: 'Treino básico para desenvolvimento das pernas e glúteos',
      category: 'Hipertrofia',
      difficulty: 'beginner',
      duration: 45,
      exercises: [
        { id: '7', name: 'Agachamento', category: 'Pernas', equipment: 'Corpo livre', difficulty: 'beginner', muscleGroups: ['Pernas', 'Glúteos'] },
        { id: '8', name: 'Afundo', category: 'Pernas', equipment: 'Halter', difficulty: 'beginner', muscleGroups: ['Pernas'] }
      ],
      createdBy: 'Você',
      createdAt: '2024-01-10',
      isTemplate: true,
      usageCount: 22,
      rating: 4.9,
      tags: ['Pernas', 'Iniciante', 'Básico']
    }
  ];

  const filterOptions: FilterOption[] = [
    { id: 'hipertrofia', label: 'Hipertrofia', value: 'hipertrofia', count: 12, color: 'blue' },
    { id: 'cardio', label: 'Cardio', value: 'cardio', count: 8, color: 'red' },
    { id: 'força', label: 'Força', value: 'força', count: 6, color: 'purple' },
    { id: 'beginner', label: 'Iniciante', value: 'beginner', count: 15, color: 'green' },
    { id: 'intermediate', label: 'Intermediário', value: 'intermediate', count: 10, color: 'yellow' },
    { id: 'advanced', label: 'Avançado', value: 'advanced', count: 5, color: 'red' },
    { id: 'templates', label: 'Templates', value: 'templates', count: 8, color: 'purple' }
  ];

  const tabItems = [
    { id: 'all', label: 'Todos os Treinos', badge: workouts.length },
    { id: 'templates', label: 'Templates', badge: workouts.filter(w => w.isTemplate).length },
    { id: 'custom', label: 'Personalizados', badge: workouts.filter(w => !w.isTemplate).length },
    { id: 'popular', label: 'Populares' }
  ];

  const getDifficultyBadge = (difficulty: string) => {
    const variants = {
      beginner: { label: 'Iniciante', className: 'bg-green-100 text-green-800' },
      intermediate: { label: 'Intermediário', className: 'bg-yellow-100 text-yellow-800' },
      advanced: { label: 'Avançado', className: 'bg-red-100 text-red-800' }
    };
    return variants[difficulty as keyof typeof variants] || variants.beginner;
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return <Star className="h-3 w-3" />;
      case 'intermediate': return <Zap className="h-3 w-3" />;
      case 'advanced': return <Target className="h-3 w-3" />;
      default: return <Star className="h-3 w-3" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'hipertrofia': return <Dumbbell className="h-4 w-4" />;
      case 'cardio': return <Heart className="h-4 w-4" />;
      case 'força': return <Target className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const handleCreateWorkout = () => {
    setLocation('/trainer/workouts/create');
  };

  const handleEditWorkout = (workoutId: string) => {
    setLocation(`/trainer/workouts/edit/${workoutId}`);
  };

  const handleDuplicateWorkout = (workout: Workout) => {
    console.log('Duplicating workout:', workout.name);
    // Lógica para duplicar treino
  };

  const handleDeleteWorkout = (workoutId: string) => {
    console.log('Deleting workout:', workoutId);
    // Lógica para deletar treino
  };

  const headerActions = [
    {
      id: 'create-workout',
      label: 'Criar Treino',
      icon: Plus,
      variant: 'default' as const,
      onClick: handleCreateWorkout
    },
    {
      id: 'import',
      label: 'Importar',
      icon: Download,
      variant: 'outline' as const,
      onClick: () => console.log('Import')
    },
    {
      id: 'view-mode',
      label: viewMode === 'grid' ? 'Lista' : 'Grade',
      icon: Filter,
      variant: 'ghost' as const,
      onClick: () => setViewMode(viewMode === 'grid' ? 'list' : 'grid')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Treinos', active: true }
  ];

  const filteredWorkouts = workouts.filter(workout => {
    const matchesSearch = workout.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workout.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workout.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'templates' && workout.isTemplate) ||
                      (activeTab === 'custom' && !workout.isTemplate) ||
                      (activeTab === 'popular' && workout.rating >= 4.5);
    
    return matchesSearch && matchesTab;
  });

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          title="Biblioteca de Treinos"
          subtitle={`${workouts.length} treinos disponíveis`}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={true}
          searchPlaceholder="Buscar treinos..."
          onSearchChange={setSearchTerm}
          searchValue={searchTerm}
          badge={workouts.filter(w => w.isTemplate).length.toString()}
          badgeVariant="default"
        />
        
        {/* Conteúdo */}
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Abas */}
            <TabsHorizontal
              items={tabItems}
              defaultTab={activeTab}
              onTabChange={setActiveTab}
              variant="underline"
            />

            {/* Filtros */}
            <FilterChips
              filters={filterOptions}
              activeFilters={activeFilters}
              onFilterAdd={(filter) => setActiveFilters([...activeFilters, filter])}
              onFilterRemove={(filterId) => setActiveFilters(activeFilters.filter(f => f.id !== filterId))}
              onClearAll={() => setActiveFilters([])}
              showSearch={false}
              variant="default"
            />

            {/* Cards de Estatísticas Rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Activity className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total de Treinos</p>
                      <p className="text-2xl font-bold text-gray-900">{workouts.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <BookOpen className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Templates</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {workouts.filter(w => w.isTemplate).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Uso Total</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {workouts.reduce((acc, w) => acc + w.usageCount, 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Star className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Avaliação Média</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {(workouts.reduce((acc, w) => acc + w.rating, 0) / workouts.length).toFixed(1)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lista/Grade de Treinos */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredWorkouts.map((workout) => {
                  const difficultyBadge = getDifficultyBadge(workout.difficulty);
                  const CategoryIcon = getCategoryIcon(workout.category);
                  
                  return (
                    <Card key={workout.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2">{workout.name}</CardTitle>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={difficultyBadge.className}>
                                {getDifficultyIcon(workout.difficulty)}
                                <span className="ml-1">{difficultyBadge.label}</span>
                              </Badge>
                              {workout.isTemplate && (
                                <Badge variant="outline" className="bg-purple-50 text-purple-700">
                                  <BookOpen className="h-3 w-3 mr-1" />
                                  Template
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" className="p-1">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                          {workout.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                          <div className="flex items-center gap-1">
                            <CategoryIcon />
                            <span>{workout.category}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{workout.duration}min</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Activity className="h-3 w-3" />
                            <span>{workout.exercises.length} exerc.</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-yellow-500 fill-current" />
                            <span className="text-xs text-gray-600">
                              {workout.rating} ({workout.usageCount} usos)
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDuplicateWorkout(workout)}
                              className="p-1 h-auto"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditWorkout(workout.id)}
                              className="p-1 h-auto"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            
                            <Button
                              variant="default"
                              size="sm"
                              className="bg-blue-900 hover:bg-blue-800 text-xs px-3 py-1"
                            >
                              <PlayCircle className="h-3 w-3 mr-1" />
                              Usar
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              // View Lista
              <Card>
                <CardHeader>
                  <CardTitle>Treinos ({filteredWorkouts.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-200">
                    {filteredWorkouts.map((workout) => {
                      const difficultyBadge = getDifficultyBadge(workout.difficulty);
                      const CategoryIcon = getCategoryIcon(workout.category);
                      
                      return (
                        <div key={workout.id} className="p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <CategoryIcon className="text-blue-600" />
                              </div>
                              
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-gray-900">{workout.name}</h3>
                                  <Badge className={difficultyBadge.className}>
                                    {difficultyBadge.label}
                                  </Badge>
                                  {workout.isTemplate && (
                                    <Badge variant="outline">
                                      Template
                                    </Badge>
                                  )}
                                </div>
                                
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <span>{workout.category}</span>
                                  <span>•</span>
                                  <span>{workout.duration}min</span>
                                  <span>•</span>
                                  <span>{workout.exercises.length} exercícios</span>
                                  <span>•</span>
                                  <span>★ {workout.rating}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDuplicateWorkout(workout)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditWorkout(workout.id)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              
                              <Button
                                variant="default"
                                size="sm"
                                className="bg-blue-900 hover:bg-blue-800"
                              >
                                <PlayCircle className="h-4 w-4 mr-2" />
                                Usar Treino
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Estado Vazio */}
            {filteredWorkouts.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhum treino encontrado
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm 
                      ? `Não encontramos treinos com "${searchTerm}"`
                      : 'Comece criando seu primeiro treino'
                    }
                  </p>
                  <Button onClick={handleCreateWorkout}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeiro Treino
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default WorkoutLibrary;
