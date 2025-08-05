// ===== FORMULÁRIO DE CRIAÇÃO DE ROTINA =====
// Baseado nas imagens: campos, toggles, checkboxes, seleção de exercícios
// Seguindo @/regras: tipagem robusta, componente focado, responsivo, acessibilidade

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Save, ArrowLeft, Plus, Search, Filter, Target, Clock,
  Activity, Dumbbell, Heart, Zap, Star, Trash2, GripVertical
} from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  category: string;
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  muscleGroups: string[];
  instructions: string;
}

interface WorkoutExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  rest: number;
  weight?: string;
  notes?: string;
  isSuperset?: boolean;
}

interface WorkoutForm {
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number;
  isTemplate: boolean;
  isPublic: boolean;
  targetMuscles: string[];
  equipment: string[];
  exercises: WorkoutExercise[];
  warmupRequired: boolean;
  cooldownRequired: boolean;
  notes: string;
}

const CreateWorkout: React.FC = () => {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const [workoutForm, setWorkoutForm] = useState<WorkoutForm>({
    name: '',
    description: '',
    category: 'hipertrofia',
    difficulty: 'beginner',
    estimatedDuration: 60,
    isTemplate: true,
    isPublic: false,
    targetMuscles: [],
    equipment: [],
    exercises: [],
    warmupRequired: true,
    cooldownRequired: true,
    notes: ''
  });

  // Exercícios disponíveis simulados
  const availableExercises: Exercise[] = [
    {
      id: '1', name: 'Supino Reto', category: 'Peito', equipment: 'Barra',
      difficulty: 'intermediate', muscleGroups: ['Peito', 'Tríceps'],
      instructions: 'Deite no banco, segure a barra com pegada pronada...'
    },
    {
      id: '2', name: 'Agachamento', category: 'Pernas', equipment: 'Barra',
      difficulty: 'beginner', muscleGroups: ['Quadríceps', 'Glúteos'],
      instructions: 'Posicione a barra nos trapézios, desça mantendo a coluna ereta...'
    },
    {
      id: '3', name: 'Flexão de Braço', category: 'Peito', equipment: 'Corpo livre',
      difficulty: 'beginner', muscleGroups: ['Peito', 'Tríceps', 'Core'],
      instructions: 'Posição de prancha, desça até o peito quase tocar o chão...'
    },
    {
      id: '4', name: 'Remada Curvada', category: 'Costas', equipment: 'Barra',
      difficulty: 'intermediate', muscleGroups: ['Latíssimo', 'Romboides'],
      instructions: 'Incline o tronco, puxe a barra em direção ao abdômen...'
    },
    {
      id: '5', name: 'Burpees', category: 'Cardio', equipment: 'Corpo livre',
      difficulty: 'advanced', muscleGroups: ['Corpo todo'],
      instructions: 'Agachamento, prancha, flexão, salto...'
    }
  ];

  const categories = ['all', 'Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio'];
  const muscleGroups = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Bíceps', 'Tríceps', 'Core', 'Glúteos'];
  const equipmentOptions = ['Barra', 'Halter', 'Máquina', 'Corpo livre', 'Elástico', 'Kettlebell'];

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return <Star className="h-3 w-3" />;
      case 'intermediate': return <Zap className="h-3 w-3" />;
      case 'advanced': return <Target className="h-3 w-3" />;
      default: return <Star className="h-3 w-3" />;
    }
  };

  const filteredExercises = availableExercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addExerciseToWorkout = (exercise: Exercise) => {
    const newExercise: WorkoutExercise = {
      exerciseId: exercise.id,
      sets: 3,
      reps: '8-12',
      rest: 60,
      weight: '',
      notes: '',
      isSuperset: false
    };

    setWorkoutForm(prev => ({
      ...prev,
      exercises: [...prev.exercises, newExercise]
    }));
  };

  const removeExerciseFromWorkout = (index: number) => {
    setWorkoutForm(prev => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index)
    }));
  };

  const updateWorkoutExercise = (index: number, field: keyof WorkoutExercise, value: any) => {
    setWorkoutForm(prev => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) => 
        i === index ? { ...ex, [field]: value } : ex
      )
    }));
  };

  const handleSaveWorkout = () => {
    console.log('Saving workout:', workoutForm);
    // Lógica para salvar treino
    setLocation('/trainer/workouts');
  };

  const headerActions = [
    {
      id: 'save',
      label: 'Salvar Treino',
      icon: Save,
      variant: 'default' as const,
      onClick: handleSaveWorkout
    },
    {
      id: 'back',
      label: 'Voltar',
      icon: ArrowLeft,
      variant: 'outline' as const,
      onClick: () => setLocation('/trainer/workouts')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Treinos', path: '/trainer/workouts' },
    { label: 'Criar Treino', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Criar Novo Treino"
          subtitle="Monte sua rotina personalizada"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Formulário Principal */}
            <div className="lg:col-span-2 space-y-6">
              {/* Informações Básicas */}
              <Card>
                <CardHeader>
                  <CardTitle>Informações Básicas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome do Treino*</Label>
                      <Input
                        id="name"
                        value={workoutForm.name}
                        onChange={(e) => setWorkoutForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Ex: Treino de Peito Completo"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="category">Categoria</Label>
                      <Select
                        value={workoutForm.category}
                        onValueChange={(value) => setWorkoutForm(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hipertrofia">Hipertrofia</SelectItem>
                          <SelectItem value="forca">Força</SelectItem>
                          <SelectItem value="cardio">Cardio</SelectItem>
                          <SelectItem value="resistencia">Resistência</SelectItem>
                          <SelectItem value="flexibilidade">Flexibilidade</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="difficulty">Dificuldade</Label>
                      <Select
                        value={workoutForm.difficulty}
                        onValueChange={(value: any) => setWorkoutForm(prev => ({ ...prev, difficulty: value }))}
                      >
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
                      <Label htmlFor="duration">Duração Estimada (min)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={workoutForm.estimatedDuration}
                        onChange={(e) => setWorkoutForm(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) }))}
                        placeholder="60"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      value={workoutForm.description}
                      onChange={(e) => setWorkoutForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Descreva o objetivo e características do treino..."
                      className="min-h-[100px]"
                    />
                  </div>

                  {/* Configurações */}
                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Salvar como Template</Label>
                        <p className="text-sm text-gray-600">Disponível para reutilização</p>
                      </div>
                      <Switch
                        checked={workoutForm.isTemplate}
                        onCheckedChange={(checked) => setWorkoutForm(prev => ({ ...prev, isTemplate: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Aquecimento Obrigatório</Label>
                        <p className="text-sm text-gray-600">Incluir fase de aquecimento</p>
                      </div>
                      <Switch
                        checked={workoutForm.warmupRequired}
                        onCheckedChange={(checked) => setWorkoutForm(prev => ({ ...prev, warmupRequired: checked }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Relaxamento Obrigatório</Label>
                        <p className="text-sm text-gray-600">Incluir fase de relaxamento</p>
                      </div>
                      <Switch
                        checked={workoutForm.cooldownRequired}
                        onCheckedChange={(checked) => setWorkoutForm(prev => ({ ...prev, cooldownRequired: checked }))}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Exercícios Selecionados */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Exercícios do Treino ({workoutForm.exercises.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {workoutForm.exercises.length === 0 ? (
                    <div className="text-center py-8">
                      <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Adicione exercícios da biblioteca ao lado</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {workoutForm.exercises.map((exercise, index) => {
                        const exerciseData = availableExercises.find(ex => ex.id === exercise.exerciseId);
                        return (
                          <div key={index} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <GripVertical className="h-4 w-4 text-gray-400" />
                                <div>
                                  <p className="font-medium">{exerciseData?.name}</p>
                                  <p className="text-sm text-gray-600">{exerciseData?.category}</p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeExerciseFromWorkout(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              <div className="space-y-1">
                                <Label className="text-xs">Séries</Label>
                                <Input
                                  type="number"
                                  value={exercise.sets}
                                  onChange={(e) => updateWorkoutExercise(index, 'sets', parseInt(e.target.value))}
                                  className="h-8 text-sm"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Repetições</Label>
                                <Input
                                  value={exercise.reps}
                                  onChange={(e) => updateWorkoutExercise(index, 'reps', e.target.value)}
                                  placeholder="8-12"
                                  className="h-8 text-sm"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Descanso (s)</Label>
                                <Input
                                  type="number"
                                  value={exercise.rest}
                                  onChange={(e) => updateWorkoutExercise(index, 'rest', parseInt(e.target.value))}
                                  className="h-8 text-sm"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Peso</Label>
                                <Input
                                  value={exercise.weight || ''}
                                  onChange={(e) => updateWorkoutExercise(index, 'weight', e.target.value)}
                                  placeholder="Auto"
                                  className="h-8 text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Biblioteca de Exercícios */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Dumbbell className="h-5 w-5" />
                    Biblioteca de Exercícios
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Busca */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar exercícios..."
                      className="pl-10"
                    />
                  </div>

                  {/* Filtro de Categoria */}
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category === 'all' ? 'Todas as categorias' : category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Lista de Exercícios */}
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {filteredExercises.map((exercise) => (
                      <div key={exercise.id} className="border rounded-lg p-3 hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-sm">{exercise.name}</p>
                              <Badge variant="outline" className="text-xs">
                                {getDifficultyIcon(exercise.difficulty)}
                                <span className="ml-1">{exercise.difficulty}</span>
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-600">{exercise.category} • {exercise.equipment}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => addExerciseToWorkout(exercise)}
                            className="p-1"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Resumo do Treino */}
              <Card>
                <CardHeader>
                  <CardTitle>Resumo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Exercícios</span>
                    <span className="font-medium">{workoutForm.exercises.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Duração Estimada</span>
                    <span className="font-medium">{workoutForm.estimatedDuration}min</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Dificuldade</span>
                    <Badge variant="outline" className="text-xs">
                      {workoutForm.difficulty}
                    </Badge>
                  </div>
                  {workoutForm.isTemplate && (
                    <div className="flex justify-between text-sm">
                      <span>Template</span>
                      <Badge className="bg-purple-100 text-purple-800 text-xs">Sim</Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default CreateWorkout;
