import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { progressService, goalService, recordService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { 
  TrendingUp, TrendingDown, Calendar, Camera, Ruler, Scale, Target,
  Plus, Edit, Trash2, Eye, ChevronRight, BarChart3, LineChart,
  Award, Zap, Activity, Heart
} from 'lucide-react';

interface BodyMeasurement {
  id: number;
  studentId: number;
  date: string;
  weight: number;
  bodyFat?: number;
  muscleMass?: number;
  measurements: {
    chest?: number;
    waist?: number;
    hips?: number;
    biceps?: number;
    thighs?: number;
    neck?: number;
  };
  notes?: string;
}

interface ProgressPhoto {
  id: number;
  studentId: number;
  date: string;
  type: 'front' | 'side' | 'back';
  imageUrl: string;
  notes?: string;
}

interface PersonalRecord {
  id: number;
  studentId: number;
  exerciseId: number;
  exerciseName: string;
  type: '1RM' | 'volume' | 'endurance';
  value: number;
  unit: string;
  date: string;
  notes?: string;
}

interface Goal {
  id: number;
  studentId: number;
  title: string;
  description: string;
  category: 'weight' | 'strength' | 'endurance' | 'measurements' | 'other';
  targetValue: number;
  currentValue: number;
  unit: string;
  targetDate: string;
  status: 'active' | 'completed' | 'paused';
  progress: number; // percentage
}

const ProgressTracking: React.FC = () => {
  const [activeTab, setActiveTab] = useState('measurements');
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // Estados para novos registros
  const [newMeasurement, setNewMeasurement] = useState<Partial<BodyMeasurement>>({
    date: new Date().toISOString().split('T')[0],
    weight: 0,
    measurements: {}
  });

  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    title: '',
    description: '',
    category: 'weight',
    targetValue: 0,
    currentValue: 0,
    unit: 'kg',
    targetDate: '',
    status: 'active'
  });

  const queryClient = useQueryClient();
  const currentStudentId = 1; // TODO: Get from auth context

  // Query para medidas corporais
  const {
    data: measurements = [],
    isLoading: measurementsLoading,
    error: measurementsError,
    refetch: refetchMeasurements
  } = useQuery({
    queryKey: ['body-measurements', currentStudentId],
    queryFn: async () => {
      console.log('📊 Carregando medidas corporais do Supabase...');
      
      try {
        const response = await progressService.getBodyMeasurements(currentStudentId, {
          limit: 50,
          orderBy: 'date:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar medidas');
        }
        
        console.log('✅ Medidas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar medidas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para recordes pessoais
  const {
    data: records = [],
    isLoading: recordsLoading,
    error: recordsError
  } = useQuery({
    queryKey: ['personal-records', currentStudentId],
    queryFn: async () => {
      console.log('🏆 Carregando recordes pessoais do Supabase...');
      
      try {
        const response = await recordService.getPersonalRecords(currentStudentId, {
          limit: 100,
          orderBy: 'date:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar recordes');
        }
        
        console.log('✅ Recordes carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar recordes:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutos
    retry: 3
  });

  // Query para fotos de progresso
  const {
    data: photos = [],
    isLoading: photosLoading,
    error: photosError
  } = useQuery({
    queryKey: ['progress-photos', currentStudentId],
    queryFn: async () => {
      console.log('📷 Carregando fotos de progresso do Supabase...');
      
      try {
        const response = await progressService.getProgressPhotos(currentStudentId, {
          limit: 50,
          orderBy: 'date:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar fotos');
        }
        
        console.log('✅ Fotos carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar fotos:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 15, // 15 minutos
    retry: 3
  });

  // Query para metas
  const {
    data: goals = [],
    isLoading: goalsLoading,
    error: goalsError
  } = useQuery({
    queryKey: ['goals', currentStudentId],
    queryFn: async () => {
      console.log('🎯 Carregando metas do Supabase...');
      
      try {
        const response = await goalService.getGoals(currentStudentId, {
          limit: 50,
          orderBy: 'createdAt:desc'
        });
        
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

  // Mutation para adicionar medida corporal
  const addMeasurementMutation = useMutation({
    mutationFn: async (data: Omit<BodyMeasurement, 'id'>) => {
      console.log('📈 Adicionando nova medida...');
      
      const response = await progressService.addBodyMeasurement(data);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao adicionar medida');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['body-measurements'] });
      toast.success('Medida adicionada com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao adicionar medida:', error);
      toast.error(error.message || 'Erro ao adicionar medida');
    }
  });

  // Mutation para adicionar recorde pessoal
  const addRecordMutation = useMutation({
    mutationFn: async (data: Omit<PersonalRecord, 'id'>) => {
      console.log('🏆 Adicionando novo recorde...');
      
      const response = await recordService.addPersonalRecord(data);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao adicionar recorde');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personal-records'] });
      toast.success('Recorde adicionado com sucesso!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao adicionar recorde:', error);
      toast.error(error.message || 'Erro ao adicionar recorde');
    }
  });

  // Load mock data
  const loadMockData = () => {
    console.log('📊 Carregando dados mock do progresso...');
    // Mock data would be loaded here
  };

  const handleAddMeasurement = async () => {
    if (!newMeasurement.weight || newMeasurement.weight <= 0) {
      toast.error('Peso é obrigatório');
      return;
    }

    try {
      console.log('➕ Adicionando nova medição:', newMeasurement);
      
      const measurement: BodyMeasurement = {
        id: Date.now(),
        studentId: 1, // Assumindo ID do aluno logado
        date: newMeasurement.date || new Date().toISOString().split('T')[0],
        weight: newMeasurement.weight,
        bodyFat: newMeasurement.bodyFat,
        muscleMass: newMeasurement.muscleMass,
        measurements: newMeasurement.measurements || {},
        notes: newMeasurement.notes
      };

      setMeasurements(prev => [measurement, ...prev]);
      setIsAddDialogOpen(false);
      setNewMeasurement({
        date: new Date().toISOString().split('T')[0],
        weight: 0,
        measurements: {}
      });
      
      toast.success('Medição adicionada com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao adicionar medição:', error);
      toast.error('Erro ao adicionar medição');
    }
  };

  const handleAddGoal = async () => {
    if (!newGoal.title || !newGoal.targetValue) {
      toast.error('Título e valor alvo são obrigatórios');
      return;
    }

    try {
      console.log('🎯 Adicionando nova meta:', newGoal);
      
      const goal: Goal = {
        id: Date.now(),
        studentId: 1,
        title: newGoal.title,
        description: newGoal.description || '',
        category: newGoal.category || 'weight',
        targetValue: newGoal.targetValue,
        currentValue: newGoal.currentValue || 0,
        unit: newGoal.unit || 'kg',
        targetDate: newGoal.targetDate || '',
        status: 'active',
        progress: 0
      };

      setGoals(prev => [...prev, goal]);
      setNewGoal({
        title: '',
        description: '',
        category: 'weight',
        targetValue: 0,
        currentValue: 0,
        unit: 'kg',
        targetDate: '',
        status: 'active'
      });
      
      toast.success('Meta criada com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao criar meta:', error);
      toast.error('Erro ao criar meta');
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const getGoalStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Concluída</Badge>;
      case 'active':
        return <Badge className="bg-blue-100 text-blue-800">Ativa</Badge>;
      case 'paused':
        return <Badge className="bg-gray-100 text-gray-800">Pausada</Badge>;
      default:
        return <Badge variant="outline">Desconhecida</Badge>;
    }
  };

  const calculateTrend = (values: number[]) => {
    if (values.length < 2) return { trend: 'stable', percentage: 0 };
    
    const latest = values[values.length - 1];
    const previous = values[values.length - 2];
    const diff = latest - previous;
    const percentage = Math.abs((diff / previous) * 100);
    
    if (diff > 0) return { trend: 'up', percentage };
    if (diff < 0) return { trend: 'down', percentage };
    return { trend: 'stable', percentage: 0 };
  };

  const isLoading = measurementsLoading || recordsLoading || photosLoading || goalsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando dados de progresso..." />
      </div>
    );
  }

  if (measurementsError || recordsError || photosError || goalsError) {
    toast.error('Erro ao carregar dados de progresso');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Acompanhamento de Progresso</h2>
          <p className="text-gray-600">
            Monitore sua evolução e conquiste suas metas
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="measurements" className="flex items-center">
            <Ruler className="w-4 h-4 mr-2" />
            Medidas
          </TabsTrigger>
          <TabsTrigger value="records" className="flex items-center">
            <Award className="w-4 h-4 mr-2" />
            Recordes
          </TabsTrigger>
          <TabsTrigger value="goals" className="flex items-center">
            <Target className="w-4 h-4 mr-2" />
            Metas
          </TabsTrigger>
          <TabsTrigger value="photos" className="flex items-center">
            <Camera className="w-4 h-4 mr-2" />
            Fotos
          </TabsTrigger>
        </TabsList>

        {/* Medidas Corporais */}
        <TabsContent value="measurements" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Medidas Corporais</h3>
            <Dialog open={isAddDialogOpen && activeTab === 'measurements'} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Medição
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Adicionar Nova Medição</DialogTitle>
                  <DialogDescription>
                    Registre suas medidas corporais atuais
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Data</Label>
                      <Input
                        type="date"
                        value={newMeasurement.date}
                        onChange={(e) => setNewMeasurement(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Peso (kg)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="75.5"
                        value={newMeasurement.weight || ''}
                        onChange={(e) => setNewMeasurement(prev => ({ ...prev, weight: parseFloat(e.target.value) }))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>% Gordura</Label>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="18.5"
                        value={newMeasurement.bodyFat || ''}
                        onChange={(e) => setNewMeasurement(prev => ({ ...prev, bodyFat: parseFloat(e.target.value) }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Massa Muscular (kg)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="32.1"
                        value={newMeasurement.muscleMass || ''}
                        onChange={(e) => setNewMeasurement(prev => ({ ...prev, muscleMass: parseFloat(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Peitoral (cm)</Label>
                      <Input
                        type="number"
                        placeholder="95"
                        value={newMeasurement.measurements?.chest || ''}
                        onChange={(e) => setNewMeasurement(prev => ({ 
                          ...prev, 
                          measurements: { ...prev.measurements, chest: parseInt(e.target.value) }
                        }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Cintura (cm)</Label>
                      <Input
                        type="number"
                        placeholder="82"
                        value={newMeasurement.measurements?.waist || ''}
                        onChange={(e) => setNewMeasurement(prev => ({ 
                          ...prev, 
                          measurements: { ...prev.measurements, waist: parseInt(e.target.value) }
                        }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Quadril (cm)</Label>
                      <Input
                        type="number"
                        placeholder="98"
                        value={newMeasurement.measurements?.hips || ''}
                        onChange={(e) => setNewMeasurement(prev => ({ 
                          ...prev, 
                          measurements: { ...prev.measurements, hips: parseInt(e.target.value) }
                        }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Observações</Label>
                    <Textarea
                      placeholder="Observações sobre esta medição..."
                      value={newMeasurement.notes || ''}
                      onChange={(e) => setNewMeasurement(prev => ({ ...prev, notes: e.target.value }))}
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleAddMeasurement}>
                      Salvar Medição
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Cards de Resumo */}
          {measurements.length > 1 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {(() => {
                const weights = measurements.map(m => m.weight);
                const weightTrend = calculateTrend(weights);
                
                return (
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-500">Peso Atual</p>
                          <p className="text-2xl font-bold">{weights[weights.length - 1]}kg</p>
                        </div>
                        <div className="flex items-center space-x-1">
                          {weightTrend.trend === 'up' && <TrendingUp className="w-5 h-5 text-red-500" />}
                          {weightTrend.trend === 'down' && <TrendingDown className="w-5 h-5 text-green-500" />}
                          {weightTrend.trend === 'stable' && <Activity className="w-5 h-5 text-gray-500" />}
                          <span className="text-sm text-gray-500">
                            {weightTrend.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}
            </div>
          )}

          {/* Lista de Medições */}
          <div className="space-y-4">
            {measurements.map((measurement) => (
              <Card key={measurement.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <Scale className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {new Date(measurement.date).toLocaleDateString('pt-BR')}
                        </p>
                        <p className="text-sm text-gray-500">
                          Peso: {measurement.weight}kg
                          {measurement.bodyFat && ` • Gordura: ${measurement.bodyFat}%`}
                          {measurement.muscleMass && ` • Músculo: ${measurement.muscleMass}kg`}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {Object.keys(measurement.measurements).length > 0 && (
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mt-3 pt-3 border-t">
                      {Object.entries(measurement.measurements).map(([key, value]) => (
                        value && (
                          <div key={key} className="text-center">
                            <p className="text-xs text-gray-500 capitalize">
                              {key === 'chest' ? 'Peitoral' :
                               key === 'waist' ? 'Cintura' :
                               key === 'hips' ? 'Quadril' :
                               key === 'biceps' ? 'Bíceps' :
                               key === 'thighs' ? 'Coxa' :
                               key === 'neck' ? 'Pescoço' : key}
                            </p>
                            <p className="font-medium">{value}cm</p>
                          </div>
                        )
                      ))}
                    </div>
                  )}
                  
                  {measurement.notes && (
                    <p className="text-sm text-gray-600 mt-3 pt-3 border-t">
                      {measurement.notes}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Recordes Pessoais */}
        <TabsContent value="records" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Recordes Pessoais</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Recorde
            </Button>
          </div>

          <div className="space-y-4">
            {records.map((record) => (
              <Card key={record.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-yellow-100 p-2 rounded-full">
                        <Award className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium">{record.exerciseName}</p>
                        <p className="text-sm text-gray-500">
                          {record.value}{record.unit} • {record.type} • {new Date(record.date).toLocaleDateString('pt-BR')}
                        </p>
                        {record.notes && (
                          <p className="text-sm text-gray-600 mt-1">{record.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Metas */}
        <TabsContent value="goals" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Metas e Objetivos</h3>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Meta
            </Button>
          </div>

          <div className="space-y-4">
            {goals.map((goal) => (
              <Card key={goal.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium">{goal.title}</h4>
                        {getGoalStatusBadge(goal.status)}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{goal.description}</p>
                      <p className="text-sm text-gray-500">
                        {goal.currentValue}{goal.unit} de {goal.targetValue}{goal.unit}
                        {goal.targetDate && ` • Meta: ${new Date(goal.targetDate).toLocaleDateString('pt-BR')}`}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progresso</span>
                      <span>{goal.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all ${getProgressColor(goal.progress)}`}
                        style={{ width: `${Math.min(goal.progress, 100)}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Fotos de Progresso */}
        <TabsContent value="photos" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Fotos de Progresso</h3>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nova Foto
            </Button>
          </div>

          <Card>
            <CardContent className="text-center py-12">
              <Camera className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma foto ainda
              </h3>
              <p className="text-gray-500 mb-6">
                Adicione fotos para acompanhar sua transformação visual
              </p>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Primeira Foto
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProgressTracking;
