// ===== GERENCIAMENTO DE PLANOS - LAYOUT MFITPERSONAL =====
// Seguindo @/regras: layout idêntico à quarta imagem, tipagem robusta, componente bem estruturado
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ArrowLeft, MoreVertical, Plus, Users, Calendar, DollarSign } from 'lucide-react';
import AddPlanToStudentModal from '@/components/plans/AddPlanToStudentModal';

// Interface para dados do plano (Regra 3: Consistent TypeScript)
interface Plan {
  id: number;
  name: string;
  description: string;
  value: number;
  billing_frequency: 'monthly' | 'quarterly' | 'annually' | null;
  is_recurring: boolean;
  allow_app_payment: boolean;
  created_at: string;
}

const PlansManage: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);

  // Query para buscar planos criados (simulado por enquanto)
  const { 
    data: plans = [], 
    isLoading: isLoadingPlans,
    error: plansError,
    refetch: refetchPlans
  } = useQuery<Plan[]>({
    queryKey: ['trainer-plans'],
    queryFn: async (): Promise<Plan[]> => {
      try {
        // TODO: Implementar busca real de planos no Supabase
        // Por enquanto, retornar dados simulados baseados na imagem 4
        return [
          {
            id: 1,
            name: 'teste',
            description: 'acompanhamento',
            value: 240.00,
            billing_frequency: 'monthly',
            is_recurring: true,
            allow_app_payment: true,
            created_at: new Date().toISOString()
          }
        ];
      } catch (error) {
        console.error('❌ Erro ao buscar planos:', error);
        throw error;
      }
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 3
  });

  // Função para formatar valor monetário (Regra 7: Separation of Logic)
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Função para formatar frequência de cobrança (Regra 7: Separation of Logic)
  const formatBillingFrequency = (frequency: string | null, isRecurring: boolean): string => {
    if (!isRecurring) return 'Pagamento Único';
    
    switch (frequency) {
      case 'monthly': return '1 mês';
      case 'quarterly': return '3 meses';
      case 'annually': return '12 meses';
      default: return 'Manual';
    }
  };

  // Função para voltar (Regra 7: Separation of Logic)
  const handleBack = () => {
    setLocation('/trainer/plans');
  };

  // Função para criar novo plano (Regra 7: Separation of Logic)
  const handleNewPlan = () => {
    setLocation('/trainer/plans/create');
  };

  // Função para abrir relatórios (placeholder)
  const handleReports = () => {
    console.log('Abrir relatórios');
  };

  // Função para adicionar plano a aluno (Regra 7: Separation of Logic)
  const handleAddToStudent = (plan: Plan) => {
    setSelectedPlan(plan);
    setShowAddStudentModal(true);
  };

  // Função para editar plano (Regra 7: Separation of Logic)
  const handleEditPlan = (plan: Plan) => {
    console.log('Editar plano:', plan.id);
    // TODO: Implementar navegação para edição
  };

  // Função para excluir plano (Regra 7: Separation of Logic)
  const handleDeletePlan = (plan: Plan) => {
    console.log('Excluir plano:', plan.id);
    // TODO: Implementar confirmação e exclusão
  };

  // Loading state
  if (isLoadingPlans) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Carregando planos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-700">
      {/* Header */}
      <div className="bg-slate-700 text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="p-2 text-white hover:bg-slate-600"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-xl font-medium">
              Gerenciador de Planos
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Botão Novo Plano */}
            <Button
              onClick={handleNewPlan}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Novo plano
            </Button>

            {/* Botão Relatórios */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleReports}
              className="text-white border-white hover:bg-slate-600"
            >
              Relatórios
            </Button>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-gray-100 min-h-screen">
        <div className="max-w-4xl mx-auto p-6 space-y-6">
          {/* Lista de Planos */}
          {plans.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum plano criado
              </h3>
              <p className="text-gray-600 mb-4">
                Você ainda não criou nenhum plano de cobrança.
              </p>
              <Button onClick={handleNewPlan}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Plano
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {plans.map((plan) => (
                <Card key={plan.id} className="bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Nome do Plano */}
                        <h3 className="text-lg font-semibold text-blue-600 mb-1">
                          {plan.name}
                        </h3>
                        
                        {/* Descrição */}
                        <p className="text-sm text-gray-600 mb-3">
                          {plan.description}
                        </p>
                        
                        {/* Detalhes do Plano */}
                        <div className="space-y-1 text-sm text-gray-700">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span>
                              <strong>Pagamento:</strong> {formatBillingFrequency(plan.billing_frequency, plan.is_recurring)}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-gray-400" />
                            <span>
                              <strong>Fatura a cada:</strong> {formatBillingFrequency(plan.billing_frequency, plan.is_recurring)}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-gray-400" />
                            <span>
                              <strong>Valor de cada fatura:</strong> {formatCurrency(plan.value)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Menu de Ações (Três Pontinhos) */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleAddToStudent(plan)}>
                            <Users className="h-4 w-4 mr-2" />
                            Adicionar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditPlan(plan)}>
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDeletePlan(plan)}
                            className="text-red-600"
                          >
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Adicionar a Aluno */}
      <AddPlanToStudentModal
        isOpen={showAddStudentModal}
        onClose={() => {
          setShowAddStudentModal(false);
          setSelectedPlan(null);
        }}
        plan={selectedPlan ? {
          id: selectedPlan.id,
          name: selectedPlan.name,
          value: selectedPlan.value
        } : { id: 0, name: '', value: 0 }}
      />
    </div>
  );
};

export default PlansManage;
