// ===== BIBLIOTECA DE EXERCÍCIOS =====
// Baseado nas imagens: filtros, busca, cards, paginação, categorias, dificuldade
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
  Dumbbell, Plus, Search, Filter, Heart, Star, Target,
  Play, BookOpen, Clock, Users, TrendingUp, Eye, Edit,
  ChevronLeft, ChevronRight, Grid3X3, List, Zap
} from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  description: string;
  category: string;
  muscleGroups: string[];
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  instructions: string[];
  tips: string[];
  videoUrl?: string;
  imageUrl?: string;
  calories: number;
  variations: string[];
  createdBy: string;
  isFavorite: boolean;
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

const ExerciseLibrary: React.FC = () => {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const exercisesPerPage = 12;

  // Dados simulados de exercícios
  const exercises: Exercise[] = [
    {
      id: '1', name: 'Supino Reto', description: 'Exercício fundamental para desenvolvimento do peitoral',
      category: 'Peito', muscleGroups: ['Peitoral', 'Tríceps', 'Ombros'], equipment: 'Barra',
      difficulty: 'intermediate', duration: 45, calories: 120,
      instructions: ['Deite no banco', 'Segure a barra', 'Desça controladamente', 'Empurre para cima'],
      tips: ['Mantenha os pés no chão', 'Não arqueie demais as costas'],
      variations: ['Supino inclinado', 'Supino declinado'], createdBy: 'Sistema',
      isFavorite: true, usageCount: 156, rating: 4.8, tags: ['Básico', 'Força']
    },
    {
      id: '2', name: 'Agachamento Livre', description: 'Exercício composto para pernas e glúteos',
      category: 'Pernas', muscleGroups: ['Quadríceps', 'Glúteos', 'Core'], equipment: 'Barra',
      difficulty: 'beginner', duration: 40, calories: 100,
      instructions: ['Posicione a barra', 'Desça em squat', 'Mantenha joelhos alinhados', 'Suba explosivamente'],
      tips: ['Olhe para frente', 'Distribua o peso nos calcanhares'],
      variations: ['Agachamento frontal', 'Agachamento búlgaro'], createdBy: 'Sistema',
      isFavorite: false, usageCount: 203, rating: 4.9, tags: ['Funcional', 'Core']
    },
    {
      id: '3', name: 'Flexão de Braço', description: 'Exercício de peso corporal para peito e braços',
      category: 'Peito', muscleGroups: ['Peitoral', 'Tríceps', 'Core'], equipment: 'Corpo livre',
      difficulty: 'beginner', duration: 20, calories: 60,
      instructions: ['Posição de prancha', 'Desça até quase tocar o chão', 'Empurre para cima'],
      tips: ['Mantenha o corpo reto', 'Controle a descida'],
      variations: ['Flexão inclinada', 'Flexão com palmas'], createdBy: 'Sistema',
      isFavorite: true, usageCount: 89, rating: 4.6, tags: ['Peso corporal', 'Iniciante']
    },
    {
      id: '4', name: 'Remada Curvada', description: 'Exercício para desenvolvimento das costas',
      category: 'Costas', muscleGroups: ['Latíssimo', 'Romboides', 'Bíceps'], equipment: 'Barra',
      difficulty: 'intermediate', duration: 35, calories: 90,
      instructions: ['Incline o tronco', 'Puxe a barra para o abdômen', 'Controle a descida'],
      tips: ['Mantenha as costas retas', 'Aperte as escápulas'],
      variations: ['Remada unilateral', 'Remada alta'], createdBy: 'Sistema',
      isFavorite: false, usageCount: 134, rating: 4.7, tags: ['Puxar', 'Postura']
    },
    {
      id: '5', name: 'Burpees', description: 'Exercício cardio de alta intensidade',
      category: 'Cardio', muscleGroups: ['Corpo todo'], equipment: 'Corpo livre',
      difficulty: 'advanced', duration: 30, calories: 150,
      instructions: ['Agachamento', 'Prancha', 'Flexão', 'Salto'],
      tips: ['Mantenha ritmo constante', 'Respire corretamente'],
      variations: ['Burpee com salto', 'Half burpee'], createdBy: 'Sistema',
      isFavorite: false, usageCount: 67, rating: 4.5, tags: ['HIIT', 'Queima gordura']
    },
    {
      id: '6', name: 'Desenvolvimento Militar', description: 'Exercício para ombros e força core',
      category: 'Ombros', muscleGroups: ['Deltoides', 'Core', 'Tríceps'], equipment: 'Barra',
      difficulty: 'intermediate', duration: 40, calories: 85,
      instructions: ['Posição ereta', 'Empurre a barra acima da cabeça', 'Desça controladamente'],
      tips: ['Contraia o abdômen', 'Não arqueie as costas'],
      variations: ['Desenvolvimento sentado', 'Desenvolvimento com halteres'], createdBy: 'Sistema',
      isFavorite: true, usageCount: 112, rating: 4.8, tags: ['Força', 'Estabilidade']
    }
  ];

  const categories = ['all', 'Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio'];
  const equipmentTypes = ['all', 'Barra', 'Halter', 'Máquina', 'Corpo livre', 'Elástico'];
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced'];

  const filterOptions: FilterOption[] = [
    { id: 'favorites', label: 'Favoritos', value: 'favorites', count: exercises.filter(e => e.isFavorite).length, color: 'red' },
    { id: 'popular', label: 'Populares', value: 'popular', count: exercises.filter(e => e.usageCount > 100).length, color: 'purple' },
    { id: 'beginner', label: 'Iniciante', value: 'beginner', count: exercises.filter(e => e.difficulty === 'beginner').length, color: 'green' },
    { id: 'intermediate', label: 'Intermediário', value: 'intermediate', count: exercises.filter(e => e.difficulty === 'intermediate').length, color: 'yellow' },
    { id: 'advanced', label: 'Avançado', value: 'advanced', count: exercises.filter(e => e.difficulty === 'advanced').length, color: 'red' },
    { id: 'cardio', label: 'Cardio', value: 'cardio', count: exercises.filter(e => e.category === 'Cardio').length, color: 'blue' }
  ];

  const tabItems = [
    { id: 'all', label: 'Todos os Exercícios', badge: exercises.length },
    { id: 'Peito', label: 'Peito', badge: exercises.filter(e => e.category === 'Peito').length },
    { id: 'Costas', label: 'Costas', badge: exercises.filter(e => e.category === 'Costas').length },
    { id: 'Pernas', label: 'Pernas', badge: exercises.filter(e => e.category === 'Pernas').length },
    { id: 'Cardio', label: 'Cardio', badge: exercises.filter(e => e.category === 'Cardio').length }
  ];

  const getDifficultyBadge = (difficulty: string) => ({
    beginner: { label: 'Iniciante', className: 'bg-green-100 text-green-800', icon: <Star className="h-3 w-3" /> },
    intermediate: { label: 'Intermediário', className: 'bg-yellow-100 text-yellow-800', icon: <Zap className="h-3 w-3" /> },
    advanced: { label: 'Avançado', className: 'bg-red-100 text-red-800', icon: <Target className="h-3 w-3" /> }
  }[difficulty] || { label: 'Iniciante', className: 'bg-green-100 text-green-800', icon: <Star className="h-3 w-3" /> });

  const handleCreateExercise = () => {
    setLocation('/trainer/exercises/create');
  };

  const handleViewExercise = (exerciseId: string) => {
    setLocation(`/trainer/exercises/${exerciseId}`);
  };

  const toggleFavorite = (exerciseId: string) => {
    console.log('Toggle favorite:', exerciseId);
  };

  const headerActions = [
    {
      id: 'create',
      label: 'Criar Exercício',
      icon: Plus,
      variant: 'default' as const,
      onClick: handleCreateExercise
    },
    {
      id: 'view-mode',
      label: viewMode === 'grid' ? 'Lista' : 'Grade',
      icon: viewMode === 'grid' ? List : Grid3X3,
      variant: 'ghost' as const,
      onClick: () => setViewMode(viewMode === 'grid' ? 'list' : 'grid')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Exercícios', active: true }
  ];

  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exercise.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exercise.muscleGroups.some(mg => mg.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         exercise.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTab = activeTab === 'all' || exercise.category === activeTab;
    
    return matchesSearch && matchesTab;
  });

  const totalPages = Math.ceil(filteredExercises.length / exercisesPerPage);
  const paginatedExercises = filteredExercises.slice(
    (currentPage - 1) * exercisesPerPage,
    currentPage * exercisesPerPage
  );

  const favoriteExercises = exercises.filter(e => e.isFavorite);
  const popularExercises = exercises.filter(e => e.usageCount > 100);
  const avgRating = exercises.reduce((acc, e) => acc + e.rating, 0) / exercises.length;

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Biblioteca de Exercícios"
          subtitle={`${exercises.length} exercícios disponíveis`}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={true}
          searchPlaceholder="Buscar exercícios..."
          onSearchChange={setSearchTerm}
          searchValue={searchTerm}
          badge={favoriteExercises.length.toString()}
          badgeVariant="default"
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            <TabsHorizontal items={tabItems} defaultTab={activeTab} onTabChange={setActiveTab} />

            <FilterChips
              filters={filterOptions}
              activeFilters={activeFilters}
              onFilterAdd={(filter) => setActiveFilters([...activeFilters, filter])}
              onFilterRemove={(filterId) => setActiveFilters(activeFilters.filter(f => f.id !== filterId))}
              onClearAll={() => setActiveFilters([])}
              showSearch={false}
              variant="default"
            />

            {/* Cards de Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Dumbbell className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="text-2xl font-bold text-gray-900">{exercises.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <Heart className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Favoritos</p>
                      <p className="text-2xl font-bold text-gray-900">{favoriteExercises.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Populares</p>
                      <p className="text-2xl font-bold text-gray-900">{popularExercises.length}</p>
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
                      <p className="text-sm text-gray-600">Avaliação</p>
                      <p className="text-2xl font-bold text-gray-900">{avgRating.toFixed(1)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lista/Grade de Exercícios */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedExercises.map((exercise) => {
                  const difficultyBadge = getDifficultyBadge(exercise.difficulty);
                  return (
                    <Card key={exercise.id} className="hover:shadow-lg transition-shadow group">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 mb-1">{exercise.name}</h3>
                              <p className="text-sm text-gray-600 line-clamp-2">{exercise.description}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleFavorite(exercise.id)}
                              className="p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Heart className={`h-4 w-4 ${exercise.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                            </Button>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Badge className={difficultyBadge.className}>
                              {difficultyBadge.icon}
                              <span className="ml-1">{difficultyBadge.label}</span>
                            </Badge>
                            <Badge variant="outline">{exercise.category}</Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{exercise.duration}min</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Zap className="h-3 w-3" />
                              <span>{exercise.calories}cal</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-500 fill-current" />
                              <span>{exercise.rating}</span>
                            </div>
                          </div>
                          
                          <div className="text-xs text-gray-600">
                            <span>Músculos: {exercise.muscleGroups.join(', ')}</span>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewExercise(exercise.id)}
                              className="flex-1"
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Ver
                            </Button>
                            <Button
                              variant="default"
                              size="sm"
                              className="bg-blue-900 hover:bg-blue-800 px-3"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-200">
                    {paginatedExercises.map((exercise) => {
                      const difficultyBadge = getDifficultyBadge(exercise.difficulty);
                      return (
                        <div key={exercise.id} className="p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <Dumbbell className="h-5 w-5 text-blue-600" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-gray-900">{exercise.name}</h3>
                                  <Badge className={difficultyBadge.className}>
                                    {difficultyBadge.label}
                                  </Badge>
                                  <Badge variant="outline">{exercise.category}</Badge>
                                  {exercise.isFavorite && <Heart className="h-4 w-4 fill-red-500 text-red-500" />}
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <span>{exercise.equipment}</span>
                                  <span>•</span>
                                  <span>{exercise.duration}min</span>
                                  <span>•</span>
                                  <span>{exercise.calories}cal</span>
                                  <span>•</span>
                                  <span>★ {exercise.rating}</span>
                                  <span>•</span>
                                  <span>{exercise.usageCount} usos</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleViewExercise(exercise.id)}>
                                <Eye className="h-4 w-4 mr-2" />Ver Detalhes
                              </Button>
                              <Button variant="default" size="sm" className="bg-blue-900 hover:bg-blue-800">
                                <Plus className="h-4 w-4 mr-2" />Adicionar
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

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Mostrando {((currentPage - 1) * exercisesPerPage) + 1} até {Math.min(currentPage * exercisesPerPage, filteredExercises.length)} de {filteredExercises.length} exercícios
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </Button>
                  
                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <Button
                        key={page}
                        variant={page === currentPage ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="w-8 h-8 p-0"
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Próximo
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Estado Vazio */}
            {filteredExercises.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Dumbbell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum exercício encontrado</h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm ? `Não encontramos exercícios com "${searchTerm}"` : 'Comece criando seu primeiro exercício'}
                  </p>
                  <Button onClick={handleCreateExercise}>
                    <Plus className="h-4 w-4 mr-2" />Criar Primeiro Exercício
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

export default ExerciseLibrary;
