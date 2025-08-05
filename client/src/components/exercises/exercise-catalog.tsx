import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { exercisesService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Search, 
  Filter, 
  Plus, 
  Play, 
  Heart, 
  Edit, 
  Trash2,
  Upload,
  Tag,
  Dumbbell,
  Target,
  Clock,
  Users
} from 'lucide-react';

interface Exercise {
  id: number;
  name: string;
  description: string;
  muscleGroups: string[];
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  videoUrl?: string;
  imageUrl?: string;
  instructions: string[];
  tips: string[];
  isFavorite?: boolean;
  createdBy?: string;
}

interface ExerciseFilters {
  search: string;
  muscleGroup: string;
  equipment: string;
  difficulty: string;
  showFavoritesOnly: boolean;
}

const ExerciseCatalog: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  
  const [filters, setFilters] = useState<ExerciseFilters>({
    search: '',
    muscleGroup: 'all',
    equipment: 'all',
    difficulty: 'all',
    showFavoritesOnly: false
  });

  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    name: '',
    description: '',
    muscleGroups: [],
    equipment: [],
    difficulty: 'beginner',
    instructions: [''],
    tips: ['']
  });

  // Grupos musculares disponíveis
  const muscleGroups = [
    'Peitoral', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Antebraços',
    'Quadríceps', 'Posteriores', 'Glúteos', 'Panturrilhas', 'Abdômen', 'Core'
  ];

  // Equipamentos disponíveis
  const equipmentOptions = [
    'Peso Livre', 'Halteres', 'Barras', 'Máquinas', 'Cabos', 'Kettlebell',
    'Elásticos', 'Peso Corporal', 'TRX', 'Bola Suíça', 'Medicine Ball'
  ];

  // Carregar exercícios
  useEffect(() => {
    loadExercises();
  }, []);

  // Aplicar filtros
  useEffect(() => {
    applyFilters();
  }, [exercises, filters]);

  const queryClient = useQueryClient();
  const userId = 1; // Seria obtido do contexto de autenticação

  // Query para carregar exercícios
  const {
    data: exercises = [],
    isLoading,
    error,
    refetch: refetchExercises
  } = useQuery({
    queryKey: ['exercises', filters],
    queryFn: async () => {
      console.log('📋 Carregando exercícios do Supabase...');
      
      try {
        const response = await exercisesService.getExercises({
          search: filters.search,
          muscleGroup: filters.muscleGroup !== 'all' ? filters.muscleGroup : undefined,
          equipment: filters.equipment !== 'all' ? filters.equipment : undefined,
          difficulty: filters.difficulty !== 'all' ? filters.difficulty : undefined,
          favoritesOnly: filters.showFavoritesOnly ? userId : undefined,
          limit: 100,
          orderBy: 'name:asc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar exercícios');
        }
        
        console.log('✅ Exercícios carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar exercícios:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutos
    retry: 3
  });

  // Mutation para favoritar exercício
  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ exerciseId, isFavorite }: { exerciseId: number; isFavorite: boolean }) => {
      console.log('❤️ Alterando favorito do exercício:', exerciseId, !isFavorite);
      
      const response = await exercisesService.toggleFavorite(exerciseId, userId, !isFavorite);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao alterar favorito');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      toast.success('Favorito atualizado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao alterar favorito:', error);
      toast.error(error.message || 'Erro ao alterar favorito');
    }
  });

  // Mutation para criar exercício personalizado
  const createExerciseMutation = useMutation({
    mutationFn: async (exerciseData: Omit<Exercise, 'id' | 'isFavorite'>) => {
      console.log('🏋️ Criando exercício personalizado:', exerciseData.name);
      
      const response = await exercisesService.createCustomExercise({
        ...exerciseData,
        createdBy: userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao criar exercício');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      toast.success('Exercício criado com sucesso!');
      setIsCreateModalOpen(false);
      setNewExercise({
        name: '',
        description: '',
        muscleGroups: [],
        equipment: [],
        difficulty: 'beginner',
        instructions: [],
        tips: []
      });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao criar exercício:', error);
      toast.error(error.message || 'Erro ao criar exercício');
    }
  });

  // Aplicar filtros é gerenciado pelo React Query via queryKey
  const filteredExercises = exercises;

  const handleToggleFavorite = (exerciseId: number) => {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (exercise) {
      toggleFavoriteMutation.mutate({ exerciseId, isFavorite: exercise.isFavorite || false });
    }
  };

  const handleCreateExercise = () => {
    if (!newExercise.name || !newExercise.description) {
      toast.error('Nome e descrição são obrigatórios');
      return;
    }

    createExerciseMutation.mutate(newExercise);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando catálogo de exercícios..." />
      </div>
    );
  }

  if (error) {
    toast.error('Erro ao carregar exercícios');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Catálogo de Exercícios</h2>
          <p className="text-gray-600">
            {filteredExercises.length} de {exercises.length} exercícios
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              Novo Exercício
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Novo Exercício</DialogTitle>
              <DialogDescription>
                Adicione um novo exercício ao catálogo
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome do Exercício</Label>
                  <Input
                    placeholder="Ex: Supino Inclinado"
                    value={newExercise.name || ''}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Dificuldade</Label>
                  <Select 
                    value={newExercise.difficulty || 'beginner'} 
                    onValueChange={(value) => setNewExercise(prev => ({ ...prev, difficulty: value as any }))}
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
              </div>
              
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea
                  placeholder="Descrição detalhada do exercício..."
                  value={newExercise.description || ''}
                  onChange={(e) => setNewExercise(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateExercise}>
                  Criar Exercício
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar exercícios..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={filters.muscleGroup} onValueChange={(value) => setFilters(prev => ({ ...prev, muscleGroup: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Grupo Muscular" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Grupos</SelectItem>
                {muscleGroups.map(group => (
                  <SelectItem key={group} value={group}>{group}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.equipment} onValueChange={(value) => setFilters(prev => ({ ...prev, equipment: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Equipamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos Equipamentos</SelectItem>
                {equipmentOptions.map(equipment => (
                  <SelectItem key={equipment} value={equipment}>{equipment}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.difficulty} onValueChange={(value) => setFilters(prev => ({ ...prev, difficulty: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Dificuldade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Dificuldades</SelectItem>
                <SelectItem value="beginner">Iniciante</SelectItem>
                <SelectItem value="intermediate">Intermediário</SelectItem>
                <SelectItem value="advanced">Avançado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2 mt-4">
            <Button
              variant={filters.showFavoritesOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setFilters(prev => ({ ...prev, showFavoritesOnly: !prev.showFavoritesOnly }))}
            >
              <Heart className={`w-4 h-4 mr-2 ${filters.showFavoritesOnly ? 'fill-current' : ''}`} />
              Apenas Favoritos
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Exercícios */}
      {filteredExercises.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Dumbbell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filters.search || filters.muscleGroup !== 'all' || filters.equipment !== 'all' || filters.difficulty !== 'all' || filters.showFavoritesOnly
                ? 'Nenhum exercício encontrado'
                : 'Nenhum exercício ainda'
              }
            </h3>
            <p className="text-gray-500 mb-6">
              {filters.search || filters.muscleGroup !== 'all' || filters.equipment !== 'all' || filters.difficulty !== 'all' || filters.showFavoritesOnly
                ? 'Tente ajustar os filtros de busca'
                : 'Comece adicionando seus primeiros exercícios'
              }
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Primeiro Exercício
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExercises.map((exercise) => (
            <Card key={exercise.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2" onClick={() => showExerciseDetail(exercise)}>
                      {exercise.name}
                    </CardTitle>
                    <div className="flex items-center space-x-2 mt-2">
                      {getDifficultyBadge(exercise.difficulty)}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleFavorite(exercise.id)}
                        disabled={toggleFavoriteMutation.isPending}
                        className={`p-2 rounded-full transition-colors ${
                          exercise.isFavorite 
                            ? 'text-red-500 hover:text-red-600' 
                            : 'text-gray-400 hover:text-red-500'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${
                          exercise.isFavorite ? 'fill-current' : ''
                        }`} />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent onClick={() => showExerciseDetail(exercise)}>
                <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                  {exercise.description}
                </p>
                
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {exercise.muscleGroups.slice(0, 3).map((muscle, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {muscle}
                      </Badge>
                    ))}
                    {exercise.muscleGroups.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{exercise.muscleGroups.length - 3}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{exercise.equipment.join(', ')}</span>
                    {exercise.videoUrl && (
                      <div className="flex items-center">
                        <Play className="w-3 h-3 mr-1" />
                        Vídeo
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de Detalhes do Exercício */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedExercise && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle className="text-2xl">{selectedExercise.name}</DialogTitle>
                    <DialogDescription className="mt-2">
                      {selectedExercise.description}
                    </DialogDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getDifficultyBadge(selectedExercise.difficulty)}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFavorite(selectedExercise.id)}
                    >
                      <Heart className={`w-5 h-5 ${selectedExercise.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                    </Button>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Grupos Musculares e Equipamentos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Target className="w-4 h-4 mr-2" />
                      Grupos Musculares
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedExercise.muscleGroups.map((muscle, index) => (
                        <Badge key={index} variant="secondary">
                          {muscle}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Dumbbell className="w-4 h-4 mr-2" />
                      Equipamentos
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedExercise.equipment.map((equip, index) => (
                        <Badge key={index} variant="outline">
                          {equip}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Instruções */}
                {selectedExercise.instructions && selectedExercise.instructions.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Como Executar</h4>
                    <ol className="space-y-2">
                      {selectedExercise.instructions.map((instruction, index) => (
                        <li key={index} className="flex items-start">
                          <span className="bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5 flex-shrink-0">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{instruction}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Dicas */}
                {selectedExercise.tips && selectedExercise.tips.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Dicas Importantes</h4>
                    <ul className="space-y-2">
                      {selectedExercise.tips.map((tip, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-yellow-500 mr-2">💡</span>
                          <span className="text-gray-700">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Vídeo */}
                {selectedExercise.videoUrl && (
                  <div>
                    <h4 className="font-medium mb-3">Vídeo Demonstrativo</h4>
                    <div className="bg-gray-100 rounded-lg p-8 text-center">
                      <Play className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Vídeo demonstrativo disponível</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExerciseCatalog;
