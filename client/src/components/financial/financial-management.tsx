import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { financialService, plansService, subscriptionsService, paymentsService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  DollarSign, TrendingUp, Users, Plus, CheckCircle,
  Receipt, AlertCircle, PieChart, Download, XCircle
} from 'lucide-react';

interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
  features: string[];
  isActive: boolean;
  studentsCount: number;
}

interface Subscription {
  id: number;
  studentName: string;
  planName: string;
  amount: number;
  status: 'active' | 'expired' | 'pending' | 'cancelled';
  startDate: string;
  endDate: string;
  paymentMethod: string;
}

interface Payment {
  id: number;
  studentName: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  paymentDate: string;
  paymentMethod: string;
  description: string;
}

interface FinancialStats {
  monthlyRevenue: number;
  activeStudents: number;
  pendingPayments: number;
  monthlyGrowth: number;
  totalRevenue: number;
  averageTicket: number;
}

interface FinancialManagementProps {
  userId: number;
  userType: 'trainer' | 'student';
}

const FinancialManagement: React.FC<FinancialManagementProps> = ({ userId, userType }) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<FinancialStats | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isNewPlanOpen, setIsNewPlanOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    price: 0,
    duration: 1,
    features: ['']
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const queryClient = useQueryClient();
  const trainerId = userId; // Para trainer, userId é o próprio ID

  // Query para carregar planos
  const {
    data: plans = [],
    isLoading: isLoadingPlans,
    error: plansError,
    refetch: refetchPlans
  } = useQuery({
    queryKey: ['trainer-plans', trainerId],
    queryFn: async () => {
      console.log('💰 Carregando planos do Supabase...');
      
      try {
        const response = await plansService.getTrainerPlans({
          trainerId,
          status: 'active',
          limit: 50,
          orderBy: 'price:asc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar planos');
        }
        
        console.log('✅ Planos carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar planos:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para carregar assinaturas
  const {
    data: subscriptions = [],
    isLoading: isLoadingSubscriptions,
    error: subscriptionsError
  } = useQuery({
    queryKey: ['trainer-subscriptions', trainerId],
    queryFn: async () => {
      console.log('📄 Carregando assinaturas do Supabase...');
      
      try {
        const response = await subscriptionsService.getTrainerSubscriptions({
          trainerId,
          limit: 100,
          orderBy: 'startDate:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar assinaturas');
        }
        
        console.log('✅ Assinaturas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar assinaturas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3
  });

  // Query para carregar pagamentos
  const {
    data: payments = [],
    isLoading: isLoadingPayments,
    error: paymentsError
  } = useQuery({
    queryKey: ['trainer-payments', trainerId],
    queryFn: async () => {
      console.log('💳 Carregando pagamentos do Supabase...');
      
      try {
        const response = await paymentsService.getTrainerPayments({
          trainerId,
          limit: 50,
          orderBy: 'paymentDate:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar pagamentos');
        }
        
        console.log('✅ Pagamentos carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar pagamentos:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3
  });

  // Query para carregar estatísticas financeiras
  const {
    data: financialStats = {},
    isLoading: isLoadingStats,
    error: statsError
  } = useQuery({
    queryKey: ['trainer-financial-stats', trainerId],
    queryFn: async () => {
      console.log('📈 Carregando estatísticas financeiras do Supabase...');
      
      try {
        const response = await financialService.getTrainerFinancialStats(trainerId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar estatísticas');
        }
        
        console.log('✅ Estatísticas financeiras carregadas');
        return response.data || {};
      } catch (error) {
        console.error('❌ Erro ao carregar estatísticas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Mutation para criar plano
  const createPlanMutation = useMutation({
    mutationFn: async (planData: Omit<Plan, 'id' | 'studentsCount'>) => {
      console.log('🎯 Criando novo plano:', planData.name);
      
      const response = await plansService.createPlan({
        ...planData,
        trainerId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao criar plano');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainer-plans'] });
      queryClient.invalidateQueries({ queryKey: ['trainer-financial-stats'] });
      toast.success('Plano criado com sucesso!');
      setIsCreatePlanOpen(false);
      setNewPlan({
        name: '',
        description: '',
        price: 0,
        duration: 1,
        features: [],
        isActive: true
      });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao criar plano:', error);
      toast.error(error.message || 'Erro ao criar plano');
    }
  });

  // Mutation para atualizar status da assinatura
  const updateSubscriptionStatusMutation = useMutation({
    mutationFn: async ({ subscriptionId, status }: { subscriptionId: number; status: Subscription['status'] }) => {
      console.log('🔄 Atualizando status da assinatura:', subscriptionId, status);
      
      const response = await subscriptionsService.updateSubscriptionStatus(subscriptionId, status);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao atualizar assinatura');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainer-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['trainer-financial-stats'] });
      toast.success('Status da assinatura atualizado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao atualizar assinatura:', error);
      toast.error(error.message || 'Erro ao atualizar assinatura');
    }
  });

  // Mutation para processar pagamento
  const processPaymentMutation = useMutation({
    mutationFn: async (paymentId: number) => {
      console.log('💳 Processando pagamento:', paymentId);
      
      const response = await paymentsService.processPayment(paymentId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao processar pagamento');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainer-payments'] });
      queryClient.invalidateQueries({ queryKey: ['trainer-financial-stats'] });
      toast.success('Pagamento processado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao processar pagamento:', error);
      toast.error(error.message || 'Erro ao processar pagamento');
    }
  });

  const handleCreatePlan = () => {
    if (!newPlan.name || !newPlan.price) {
      toast.error('Nome e preço são obrigatórios');
      return;
    }

    createPlanMutation.mutate(newPlan);
  };

  const handleUpdateSubscriptionStatus = (subscriptionId: number, status: Subscription['status']) => {
    updateSubscriptionStatusMutation.mutate({ subscriptionId, status });
  };

  const handleProcessPayment = (paymentId: number) => {
    processPaymentMutation.mutate(paymentId);
  };

  const addFeature = () => {
    setNewPlan(prev => ({
      ...prev,
      features: [...prev.features, '']
    }));
  };

  const updateFeature = (index: number, value: string) => {
    setNewPlan(prev => ({
      ...prev,
      features: prev.features.map((feature, i) => 
        i === index ? value : feature
      )
    }));
  };

  const removeFeature = (index: number) => {
    setNewPlan(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const resetPlanForm = () => {
    setNewPlan({
      name: '',
      description: '',
      price: 0,
      duration: 1,
      features: ['']
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">Ativo</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>;
      case 'expired':
      case 'cancelled':
        return <Badge className="bg-gray-100 text-gray-800">Expirado</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Falhou</Badge>;
      default:
        return <Badge variant="outline">-</Badge>;
    }
  };

  const isLoading = isLoadingPlans || isLoadingSubscriptions || isLoadingPayments || isLoadingStats;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando gestão financeira..." />
      </div>
    );
  }

  if (plansError || subscriptionsError || paymentsError || statsError) {
    toast.error('Erro ao carregar dados financeiros');
  }

  if (userType !== 'trainer') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <DollarSign className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Acesso Restrito</h3>
          <p className="text-gray-600">Esta funcionalidade está disponível apenas para personal trainers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <DollarSign className="w-6 h-6 mr-3 text-green-500" />
            Gestão Financeira
          </h2>
          <p className="text-gray-600">Controle seus planos, assinaturas e receitas</p>
        </div>
        
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
          
          <Dialog open={isNewPlanOpen} onOpenChange={setIsNewPlanOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Novo Plano
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Criar Novo Plano</DialogTitle>
                <DialogDescription>Configure um novo plano de assinatura</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nome do Plano</Label>
                    <Input
                      placeholder="Ex: Plano Premium"
                      value={newPlan.name}
                      onChange={(e) => setNewPlan(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Duração (meses)</Label>
                    <Select value={newPlan.duration.toString()} onValueChange={(value) => 
                      setNewPlan(prev => ({ ...prev, duration: parseInt(value) }))
                    }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 mês</SelectItem>
                        <SelectItem value="3">3 meses</SelectItem>
                        <SelectItem value="6">6 meses</SelectItem>
                        <SelectItem value="12">12 meses</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Textarea
                    placeholder="Descrição do plano..."
                    value={newPlan.description}
                    onChange={(e) => setNewPlan(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Preço (R$)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newPlan.price}
                    onChange={(e) => setNewPlan(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Recursos Inclusos</Label>
                  {newPlan.features.map((feature, index) => (
                    <div key={index} className="flex space-x-2">
                      <Input
                        placeholder="Ex: Treinos personalizados"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                      />
                      {newPlan.features.length > 1 && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeFeature(index)}
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addFeature}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Recurso
                  </Button>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsNewPlanOpen(false)}>
                    Cancelar
                  </Button>
                  <Button 
                    onClick={handleCreatePlan}
                    disabled={createPlanMutation.isPending}
                  >
                    {createPlanMutation.isPending ? 'Criando...' : 'Criar Plano'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">Receita Mensal</p>
                  <p className="text-xl font-bold">R$ {stats.monthlyRevenue.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500">Alunos Ativos</p>
                  <p className="text-xl font-bold">{stats.activeStudents}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-sm text-gray-500">Pendentes</p>
                  <p className="text-xl font-bold">{stats.pendingPayments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-sm text-gray-500">Crescimento</p>
                  <p className="text-xl font-bold">+{stats.monthlyGrowth}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="text-xl font-bold">R$ {stats.totalRevenue.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-indigo-500" />
                <div>
                  <p className="text-sm text-gray-500">Ticket Médio</p>
                  <p className="text-xl font-bold">R$ {stats.averageTicket.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="plans">Planos ({plans.length})</TabsTrigger>
          <TabsTrigger value="subscriptions">Assinaturas ({subscriptions.length})</TabsTrigger>
          <TabsTrigger value="payments">Pagamentos ({payments.length})</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Receipt className="w-5 h-5 mr-2" />
                  Pagamentos Recentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {payments.slice(0, 5).map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{payment.studentName}</p>
                          <p className="text-sm text-gray-600">R$ {payment.amount.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(payment.status)}
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(payment.paymentDate).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Performance dos Planos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {plans.filter(p => p.isActive).map((plan) => (
                    <div key={plan.id} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{plan.name}</span>
                        <span className="text-sm text-gray-600">{plan.studentsCount} alunos</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(plan.studentsCount / 30) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>R$ {plan.price.toFixed(2)}/mês</span>
                        <span>R$ {(plan.price * plan.studentsCount).toFixed(2)}/mês</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Plans Tab */}
        <TabsContent value="plans" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <Card key={plan.id} className={!plan.isActive ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      <p className="text-sm text-gray-600">{plan.description}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => togglePlanStatus(plan.id)}
                    >
                      {plan.isActive ? 'Desativar' : 'Ativar'}
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-green-600">
                        R$ {plan.price.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-600">
                        por {plan.duration} {plan.duration === 1 ? 'mês' : 'meses'}
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium">Recursos inclusos:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center text-sm">
                        <span>Alunos ativos:</span>
                        <span className="font-medium">{plan.studentsCount}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span>Receita/mês:</span>
                        <span className="font-medium text-green-600">
                          R$ {(plan.price * plan.studentsCount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Subscriptions Tab */}
        <TabsContent value="subscriptions" className="space-y-4">
          {subscriptions.map((subscription) => (
            <Card key={subscription.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="font-semibold">{subscription.studentName}</h3>
                      <p className="text-sm text-gray-600">{subscription.planName}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg font-bold">R$ {subscription.amount.toFixed(2)}</span>
                      {getStatusBadge(subscription.status)}
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(subscription.startDate).toLocaleDateString('pt-BR')} - {new Date(subscription.endDate).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-xs text-gray-500">{subscription.paymentMethod}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-4">
          {payments.map((payment) => (
            <Card key={payment.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{payment.studentName}</h3>
                    <p className="text-sm text-gray-600">{payment.description}</p>
                    <p className="text-xs text-gray-500">{payment.paymentMethod}</p>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg font-bold">R$ {payment.amount.toFixed(2)}</span>
                      {getStatusBadge(payment.status)}
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(payment.paymentDate).toLocaleDateString('pt-BR')}
                    </p>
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

export default FinancialManagement;
