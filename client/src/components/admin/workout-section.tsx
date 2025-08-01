import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
  Clock
} from 'lucide-react';

export function WorkoutSection() {
  const [activeTab, setActiveTab] = useState('templates');

  const workoutTemplates = [
    {
      id: 1,
      name: 'Hipertrofia Peito/Tríceps',
      exercises: 8,
      duration: '45-60 min',
      difficulty: 'Intermediário',
      studentsUsing: 23,
      lastUsed: 'Hoje'
    },
    {
      id: 2,
      name: 'Força Pernas',
      exercises: 6,
      duration: '60-75 min',
      difficulty: 'Avançado',
      studentsUsing: 15,
      lastUsed: 'Ontem'
    },
    {
      id: 3,
      name: 'Cardio HIIT',
      exercises: 12,
      duration: '30 min',
      difficulty: 'Iniciante',
      studentsUsing: 34,
      lastUsed: '2 dias atrás'
    }
  ];

  const exerciseLibrary = [
    {
      id: 1,
      name: 'Supino Reto',
      category: 'Peito',
      equipment: 'Barra',
      difficulty: 'Intermediário',
      hasVideo: true,
      hasImage: true
    },
    {
      id: 2,
      name: 'Agachamento Livre',
      category: 'Pernas',
      equipment: 'Barra',
      difficulty: 'Avançado',
      hasVideo: true,
      hasImage: true
    },
    {
      id: 3,
      name: 'Flexão de Braço',
      category: 'Peito',
      equipment: 'Peso Corporal',
      difficulty: 'Iniciante',
      hasVideo: false,
      hasImage: true
    }
  ];

  const tabs = [
    { id: 'templates', label: 'Templates de Treino', icon: Dumbbell },
    { id: 'library', label: 'Biblioteca de Exercícios', icon: Users },
    { id: 'analytics', label: 'Analytics de Treino', icon: Calendar }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'iniciante':
        return 'bg-green-100 text-green-800';
      case 'intermediário':
        return 'bg-yellow-100 text-yellow-800';
      case 'avançado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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