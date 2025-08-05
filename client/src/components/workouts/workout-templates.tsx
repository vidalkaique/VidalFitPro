import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutService, exerciseService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Plus, Copy, Edit, Trash2, Clock, Users, Target, Calendar, Star, Search, 
  Filter, Dumbbell, Timer, Save, X, ChevronRight
} from 'lucide-react';

interface Exercise {
  id: number;
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  rest: string;
  notes?: string;
  order: number;
}

interface WorkoutTemplate {
  id: number;
  name: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  exercises: Exercise[];
  tags: string[];
  isPublic: boolean;
  isFavorite: boolean;
  createdBy: string;
  createdAt: string;
  usageCount: number;
}

const WorkoutTemplates: React.FC = () => {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<WorkoutTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkoutTemplate | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    difficulty: 'all',
    showFavoritesOnly: false
  });

  const [newTemplate, setNewTemplate] = useState<Partial<WorkoutTemplate>>({
    name: '',
    description: '',
    category: 'Força',
    difficulty: 'beginner',
    duration: 60,
    exercises: [],
    tags: [],
    isPublic: false
  });

  const categories = [
    'Força', 'Hipertrofia', 'Resistência', 'Funcional', 'Cardio', 
    'Flexibilidade', 'Reabilitação', 'Powerlifting', 'Calistenia'
  ];

  // Query para buscar templates
  const { data: templates = [], isLoading, error } = useQuery({
    queryKey: ['workout-templates', searchTerm, categoryFilter, difficultyFilter],
    queryFn: async () => {
      console.log('🔍 Buscando templates:', { searchTerm, categoryFilter, difficultyFilter });
      
      try {
        const response = await workoutService.getWorkoutPlans({
          search: searchTerm || undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
          difficulty: difficultyFilter !== 'all' ? difficultyFilter : undefined,
          includeExercises: true,
          limit: 50
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar templates');
        }
        
        console.log('✅ Templates carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar templates:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Mutation para clonar template
  const cloneTemplateMutation = useMutation({
    mutationFn: async (templateId: number) => {
      console.log('📋 Clonando template:', templateId);
      
      const response = await workoutService.cloneWorkoutPlan(templateId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao clonar template');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
      toast.success('Template clonado com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao clonar template:', error);
      toast.error(error.message || 'Erro ao clonar template');
    }
  });

  // Mutation para favoritar template
  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ templateId, isFavorite }: { templateId: number; isFavorite: boolean }) => {
      const response = await workoutService.toggleFavoriteWorkoutPlan(templateId, !isFavorite);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao favoritar template');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
      toast.success('Template atualizado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao favoritar template:', error);
      toast.error(error.message || 'Erro ao atualizar template');
    }
  });

  const handleCloneTemplate = (templateId: number) => {
    cloneTemplateMutation.mutate(templateId);
  };

  const handleToggleFavorite = (templateId: number, isFavorite: boolean) => {
    toggleFavoriteMutation.mutate({ templateId, isFavorite });
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = !searchTerm || 
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    const matchesDifficulty = difficultyFilter === 'all' || template.difficulty === difficultyFilter;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando templates de treino..." />
      </div>
    );
  }

  if (error) {
    toast.error('Erro ao carregar templates de treino');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Templates de Treino</h2>
          <p className="text-gray-600">
            {filteredTemplates.length} de {templates.length} templates
          </p>
        </div>
        
        <Button className="flex items-center" onClick={() => setIsDetailDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Template
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Categorias</SelectItem>
                <SelectItem value="Força">Força</SelectItem>
                <SelectItem value="Hipertrofia">Hipertrofia</SelectItem>
                <SelectItem value="Resistência">Resistência</SelectItem>
                <SelectItem value="Funcional">Funcional</SelectItem>
                <SelectItem value="Cardio">Cardio</SelectItem>
                <SelectItem value="Flexibilidade">Flexibilidade</SelectItem>
                <SelectItem value="Reabilitação">Reabilitação</SelectItem>
                <SelectItem value="Powerlifting">Powerlifting</SelectItem>
                <SelectItem value="Calistenia">Calistenia</SelectItem>
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={(value) => setDifficultyFilter(value)}>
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
        </CardContent>
      </Card>

      {/* Lista de Templates */}
      {filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum template encontrado
            </h3>
            <p className="text-gray-500 mb-6">
              Comece criando seus primeiros templates
            </p>
            <Button onClick={() => setIsDetailDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Criar Primeiro Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2 cursor-pointer" onClick={() => setSelectedTemplate(template)}>
                      {template.name}
                    </CardTitle>
                    <div className="flex items-center space-x-2 mt-2">
                      {getDifficultyBadge(template.difficulty)}
                      <Badge variant="outline" className="text-xs">
                        {template.category}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleFavorite(template.id, template.isFavorite)}
                    className={template.isFavorite ? 'text-yellow-500 hover:text-yellow-600' : 'text-gray-400 hover:text-gray-600'}
                    disabled={toggleFavoriteMutation.isPending}
                  >
                    <Heart className={`w-4 h-4 ${template.isFavorite ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                  {template.description}
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {template.duration} min
                    </div>
                    <div className="flex items-center">
                      <Dumbbell className="w-4 h-4 mr-1" />
                      {template.exercises.length} exercícios
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {template.usageCount} usos
                    </div>
                    <div className="flex items-center">
                      <Target className="w-4 h-4 mr-1" />
                      {template.createdBy}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {template.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center pt-3 border-t">
                    <Button size="sm" variant="outline" onClick={() => showTemplateDetail(template)}>
                      Ver Detalhes
                    </Button>
                    <div className="flex space-x-1">
                      <Button size="sm" variant="ghost" title="Duplicar">
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" title="Editar">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" title="Excluir">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de Detalhes do Template */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedTemplate && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedTemplate.name}</DialogTitle>
                <DialogDescription>{selectedTemplate.description}</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Informações Gerais */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{selectedTemplate.duration}</p>
                    <p className="text-sm text-gray-500">minutos</p>
                  </div>
                  <div className="text-center">
                    <Dumbbell className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{selectedTemplate.exercises.length}</p>
                    <p className="text-sm text-gray-500">exercícios</p>
                  </div>
                  <div className="text-center">
                    <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{selectedTemplate.usageCount}</p>
                    <p className="text-sm text-gray-500">usos</p>
                  </div>
                  <div className="text-center">
                    <Target className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-900">{selectedTemplate.createdBy}</p>
                    <p className="text-sm text-gray-500">criador</p>
                  </div>
                </div>

                {/* Lista de Exercícios */}
                <div>
                  <h4 className="font-medium mb-4 text-lg">Exercícios do Treino</h4>
                  <div className="space-y-3">
                    {selectedTemplate.exercises
                      .sort((a, b) => a.order - b.order)
                      .map((exercise, index) => (
                      <div key={exercise.id} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <h5 className="font-medium">{exercise.name}</h5>
                            <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                              <span>{exercise.sets} séries</span>
                              <span>•</span>
                              <span>{exercise.reps} reps</span>
                              {exercise.weight && (
                                <>
                                  <span>•</span>
                                  <span>{exercise.weight}</span>
                                </>
                              )}
                              <span>•</span>
                              <span>{exercise.rest} descanso</span>
                            </div>
                            {exercise.notes && (
                              <p className="text-sm text-gray-600 mt-1">{exercise.notes}</p>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorkoutTemplates;
