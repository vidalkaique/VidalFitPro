import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutService, exerciseService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Copy,
  Trash2,
  Dumbbell,
  Users,
  Calendar,
  Clock,
  RefreshCw,
  Play,
  Image,
  Video
} from 'lucide-react';

export function WorkoutSection() {
  const [activeTab, setActiveTab] = useState('templates');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const queryClient = useQueryClient();

  // Query para templates de treino
  const {
    data: workoutTemplates = [],
    isLoading: templatesLoading,
    error: templatesError,
    refetch: refetchTemplates
  } = useQuery({
    queryKey: ['workout-templates', searchTerm, difficultyFilter],
    queryFn: async () => {
      console.log('🏋️ Carregando templates de treino do Supabase...');
      
      try {
        const response = await workoutService.getWorkoutPlans({
          search: searchTerm || undefined,
          difficulty: difficultyFilter !== 'all' ? difficultyFilter : undefined,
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
    retry: 3,
    enabled: activeTab === 'templates'
  });

  // Query para biblioteca de exercícios
  const {
    data: exerciseLibrary = [],
    isLoading: exercisesLoading,
    error: exercisesError,
    refetch: refetchExercises
  } = useQuery({
    queryKey: ['exercises', searchTerm, categoryFilter],
    queryFn: async () => {
      console.log('💪 Carregando biblioteca de exercícios do Supabase...');
      
      try {
        const response = await exerciseService.getExercises({
          search: searchTerm || undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
          limit: 100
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
    staleTime: 1000 * 60 * 10, // 10 minutos (exercícios mudam menos)
    retry: 3,
    enabled: activeTab === 'exercises'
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

  // Mutation para deletar template
  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: number) => {
      console.log('🗑️ Deletando template:', templateId);
      
      const response = await workoutService.deleteWorkoutPlan(templateId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao deletar template');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
      toast.success('Template removido com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao deletar template:', error);
      toast.error(error.message || 'Erro ao remover template');
    }
  });

  const handleCloneTemplate = (templateId: number) => {
    cloneTemplateMutation.mutate(templateId);
  };

  const handleDeleteTemplate = async (templateId: number, templateName: string) => {
    if (!confirm(`Tem certeza que deseja remover o template "${templateName}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    
    deleteTemplateMutation.mutate(templateId);
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
      case 'Iniciante':
        return <Badge className="bg-green-100 text-green-800">Iniciante</Badge>;
      case 'intermediate':
      case 'Intermediário':
        return <Badge className="bg-yellow-100 text-yellow-800">Intermediário</Badge>;
      case 'advanced':
      case 'Avançado':
        return <Badge className="bg-red-100 text-red-800">Avançado</Badge>;
      default:
        return <Badge variant="secondary">{difficulty}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const colors = {
      'Peito': 'bg-blue-100 text-blue-800',
      'Costas': 'bg-purple-100 text-purple-800',
      'Pernas': 'bg-orange-100 text-orange-800',
      'Ombros': 'bg-teal-100 text-teal-800',
      'Braços': 'bg-pink-100 text-pink-800',
      'Core': 'bg-indigo-100 text-indigo-800',
      'Cardio': 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge className={colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {category}
      </Badge>
    );
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`;
  };

  const tabs = [
    { id: 'templates', label: 'Templates de Treino', icon: Dumbbell },
    { id: 'library', label: 'Biblioteca de Exercícios', icon: Users },
    { id: 'analytics', label: 'Analytics de Treino', icon: Calendar }
  ];

  if ((templatesLoading && activeTab === 'templates') || (exercisesLoading && activeTab === 'exercises')) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text={`Carregando ${activeTab === 'templates' ? 'templates' : 'exercícios'}...`} />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Sistema de Treinos</h3>
            <p className="text-gray-600">Gerencie templates, exercícios e planos personalizados</p>
          </div>
          <Button className="bg-gradient-to-r from-primary to-secondary text-white hover:shadow-lg">
            <Plus className="w-4 h-4 mr-2" />
            Novo Template
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'templates' && (
        <div>
          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input placeholder="Buscar templates..." className="pl-10" />
                </div>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option>Nível de Dificuldade</option>
                  <option>Iniciante</option>
                  <option>Intermediário</option>
                  <option>Avançado</option>
                </select>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option>Grupo Muscular</option>
                  <option>Peito</option>
                  <option>Costas</option>
                  <option>Pernas</option>
                  <option>Braços</option>
                </select>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  Filtrar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workoutTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <Badge className={getDifficultyColor(template.difficulty)}>
                      {template.difficulty}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Dumbbell className="w-4 h-4 mr-2" />
                      {template.exercises} exercícios
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      {template.duration}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-2" />
                      {template.studentsUsing} alunos usando
                    </div>
                    <div className="text-sm text-gray-500">
                      Último uso: {template.lastUsed}
                    </div>
                    
                    <div className="flex space-x-2 pt-3">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="w-4 h-4 mr-1" />
                        Ver
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button size="sm" variant="outline">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div>
          {/* Search and Filters for Exercise Library */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input placeholder="Buscar exercícios..." className="pl-10" />
                </div>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option>Categoria</option>
                  <option>Peito</option>
                  <option>Costas</option>
                  <option>Pernas</option>
                  <option>Braços</option>
                  <option>Ombro</option>
                  <option>Core</option>
                </select>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
                  <option>Equipamento</option>
                  <option>Peso Corporal</option>
                  <option>Halteres</option>
                  <option>Barra</option>
                  <option>Máquina</option>
                </select>
                <Button className="bg-primary text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Exercício
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Exercise Library Table */}
          <Card>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Exercício
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Categoria
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Equipamento
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dificuldade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mídia
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {exerciseLibrary.map((exercise) => (
                    <tr key={exercise.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{exercise.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="secondary">{exercise.category}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {exercise.equipment}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={getDifficultyColor(exercise.difficulty)}>
                          {exercise.difficulty}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {exercise.hasVideo && (
                            <Badge className="bg-blue-100 text-blue-800">Vídeo</Badge>
                          )}
                          {exercise.hasImage && (
                            <Badge className="bg-green-100 text-green-800">Imagem</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button size="sm" variant="ghost" className="text-primary hover:text-primary/80">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-secondary hover:text-secondary/80">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-800">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Exercícios Mais Populares</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Dumbbell className="w-12 h-12 mx-auto mb-2" />
                  <div className="font-medium">Gráfico de Popularidade</div>
                  <div className="text-sm">Top 10 exercícios mais usados</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Eficiência dos Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gradient-to-br from-green-50 to-green-100 rounded-xl flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-2" />
                  <div className="font-medium">Taxa de Conclusão</div>
                  <div className="text-sm">Por template de treino</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}