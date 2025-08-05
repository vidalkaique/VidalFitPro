// ===== PAGAMENTOS DO ALUNO - LAYOUT MFITPERSONAL =====
// Seguindo @/regras: layout idêntico à imagem, tipagem robusta, tratamento de erro
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { invoicesService } from '@/services/supabase-api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Plus, 
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

// Interface para props do componente (Regra 3: Consistent TypeScript)
interface PaymentsStudentProps {
  studentId: string;
}

// Interface para dados do aluno (Regra 3: Consistent TypeScript)
interface Student {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

// Interface para faturas (Regra 3: Consistent TypeScript)
interface Invoice {
  id: number;
  student_id: number;
  amount: number;
  due_date: string;
  status: 'open' | 'paid' | 'overdue';
  description: string;
  created_at: string;
}

const PaymentsStudent: React.FC<PaymentsStudentProps> = ({ studentId }) => {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('open'); // 'open', 'paid', 'overdue', 'plans'
  const [dateFilter, setDateFilter] = useState({
    start: '2025-08-01',
    end: '2025-08-31'
  });

  // Query para buscar dados do aluno (Regra 8: Proper Error Handling)
  const { 
    data: student, 
    isLoading: isLoadingStudent,
    error: studentError
  } = useQuery<Student | null>({
    queryKey: ['student', studentId],
    queryFn: async (): Promise<Student | null> => {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('id, username, email, created_at')
          .eq('id', parseInt(studentId))
          .eq('role', 'student')
          .single();
        
        if (error) {
          console.error('Erro ao buscar aluno:', error);
          if (error.code === 'PGRST116') {
            return null;
          }
          throw new Error(`Erro ao buscar aluno: ${error.message}`);
        }
        
        return data;
      } catch (err) {
        console.error('Erro na query do aluno:', err);
        throw err;
      }
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 3
  });

  // Query para buscar faturas do aluno (integração real com Supabase)
  const { 
    data: invoices = [], 
    isLoading: isLoadingInvoices,
    error: invoicesError,
    refetch: refetchInvoices
  } = useQuery<Invoice[]>({
    queryKey: ['student-invoices', studentId, dateFilter],
    queryFn: async (): Promise<Invoice[]> => {
      try {
        const faturas = await invoicesService.getStudentInvoices(parseInt(studentId));
        console.log('📋 FATURAS CARREGADAS:', faturas);
        return faturas;
      } catch (error) {
        console.error('❌ Erro ao buscar faturas:', error);
        throw error;
      }
    },
    staleTime: 10 * 1000, // Refresh mais frequente para mostrar faturas criadas
    gcTime: 2 * 60 * 1000,
    retry: 3
  });

  // Cálculos financeiros baseados nas faturas (Regra 7: Separation of Logic)
  const calculateFinancialSummary = () => {
    const receivedInPeriod = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.amount, 0);
    
    const openInPeriod = invoices
      .filter(inv => inv.status === 'open')
      .reduce((sum, inv) => sum + inv.amount, 0);
    
    const receivedInYear = invoices
      .filter(inv => inv.status === 'paid' && new Date(inv.created_at).getFullYear() === 2025)
      .reduce((sum, inv) => sum + inv.amount, 0);

    return {
      receivedInPeriod,
      openInPeriod,
      receivedInYear
    };
  };

  const { receivedInPeriod, openInPeriod, receivedInYear } = calculateFinancialSummary();

  // Função para formatar valor monetário (Regra 7: Separation of Logic)
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Função para voltar ao perfil do aluno (Regra 7: Separation of Logic)
  const handleBack = () => {
    setLocation(`/trainer/students/${studentId}`);
  };

  // Função para criar nova fatura (Regra 8: Proper Error Handling)
  const handleCreateInvoice = () => {
    setLocation(`/trainer/students/${studentId}/payments/create`);
  };

  // Função para alterar período (Regra 8: Proper Error Handling)
  const handlePeriodChange = (field: 'start' | 'end', value: string) => {
    setDateFilter(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Loading state
  if (isLoadingStudent) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Carregando dados do aluno...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (studentError || !student) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Erro ao Carregar
            </h2>
            <p className="text-gray-600 mb-4">
              Não foi possível carregar os dados do aluno.
            </p>
            <Button onClick={handleBack} variant="outline">
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Definir abas disponíveis (Regra 3: Consistent TypeScript)
  const tabs = [
    { id: 'open', label: 'Faturas Abertas', color: 'blue' },
    { id: 'paid', label: 'Faturas Pagas', color: 'gray' },
    { id: 'overdue', label: 'Faturas Vencidas', color: 'gray' },
    { id: 'plans', label: 'Planos', color: 'gray' }
  ];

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
              {student.username}
            </h1>
          </div>
          
          {/* Menu superior direito (simulado) */}
          <div className="flex items-center gap-4 text-sm">
            <span>Assinar</span>
            <span>Ajuda</span>
            <span>Menu</span>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-gray-100 min-h-screen">
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          {/* Cards de Resumo Financeiro */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card Recebido no Período */}
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">
                    RECEBIDO NO PERÍODO
                  </h3>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(receivedInPeriod)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Card Em Aberto no Período */}
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">
                    EM ABERTO NO PERÍODO
                  </h3>
                  <p className="text-3xl font-bold text-orange-600">
                    {formatCurrency(openInPeriod)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Card Recebido em 2025 */}
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="text-center space-y-2">
                  <h3 className="text-sm font-medium text-gray-600">
                    RECEBIDO EM 2025
                  </h3>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(receivedInYear)}
                  </p>
                  
                  {/* Filtro de Período */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">
                      Clique aqui para alterar o período
                    </p>
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <Input
                        type="date"
                        value={dateFilter.start}
                        onChange={(e) => handlePeriodChange('start', e.target.value)}
                        className="w-auto text-xs"
                      />
                      <span className="text-gray-500">-</span>
                      <Input
                        type="date"
                        value={dateFilter.end}
                        onChange={(e) => handlePeriodChange('end', e.target.value)}
                        className="w-auto text-xs"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs de Navegação */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {tabs.map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "default" : "outline"}
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    activeTab === tab.id 
                      ? "bg-blue-600 text-white" 
                      : "bg-white text-gray-700 border-gray-300"
                  }
                >
                  {tab.label}
                </Button>
              ))}
            </div>
            
            {/* Botão Criar Fatura */}
            <Button
              onClick={handleCreateInvoice}
              className="bg-slate-700 text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4 mr-1" />
              Fatura
            </Button>
          </div>

          {/* Conteúdo das Abas */}
          <Card className="bg-white">
            <CardContent className="p-6">
              {activeTab === 'open' && (
                <div>
                  {invoices.filter(inv => inv.status === 'open').length === 0 ? (
                    <div className="text-center py-12">
                      <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Nenhuma fatura em aberto
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Este aluno não possui faturas em aberto no momento.
                      </p>
                      <Button onClick={handleCreateInvoice}>
                        <Plus className="h-4 w-4 mr-2" />
                        Criar Nova Fatura
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {invoices
                        .filter(invoice => invoice.status === 'open')
                        .map((invoice) => (
                          <div key={invoice.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium text-gray-900">Valor:</span> {formatCurrency(invoice.amount)}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium text-gray-900">Vencimento:</span> {new Date(invoice.due_date).toLocaleDateString('pt-BR')}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium text-gray-900">Status:</span> 
                                    <Badge className="ml-2 bg-orange-100 text-orange-800 border-orange-200">
                                      Em aberto
                                    </Badge>
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium text-gray-900">Descrição:</span> {invoice.description}
                                  </p>
                                </div>
                              </div>
                              
                              {/* Botões de Ação */}
                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                                  onClick={() => console.log('Editar fatura:', invoice.id)}
                                >
                                  Editar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="bg-green-600 text-white border-green-600 hover:bg-green-700"
                                  onClick={() => console.log('Enviar fatura:', invoice.id)}
                                >
                                  Enviar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="bg-red-600 text-white border-red-600 hover:bg-red-700"
                                  onClick={() => console.log('Excluir fatura:', invoice.id)}
                                >
                                  Excluir
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
              
              {activeTab === 'paid' && (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhuma fatura paga
                  </h3>
                  <p className="text-gray-600">
                    Nenhuma fatura foi paga neste período.
                  </p>
                </div>
              )}
              
              {activeTab === 'overdue' && (
                <div className="text-center py-12">
                  <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhuma fatura vencida
                  </h3>
                  <p className="text-gray-600">
                    Nenhuma fatura vencida encontrada.
                  </p>
                </div>
              )}
              
              {activeTab === 'plans' && (
                <div className="text-center py-12">
                  <DollarSign className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhum plano ativo
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Este aluno não possui planos ativos no momento.
                  </p>
                  <Button 
                    onClick={() => setLocation('/trainer/plans')}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Planos
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PaymentsStudent;
