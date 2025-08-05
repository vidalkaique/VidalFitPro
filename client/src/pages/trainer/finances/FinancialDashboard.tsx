// ===== DASHBOARD FINANCEIRO PARA PROFESSORES =====
// Baseado nas imagens: métricas, filtros, receitas, gráficos, transações
// Seguindo @/regras: tipagem robusta, componente focado, responsivo

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DollarSign, TrendingUp, TrendingDown, Users, Calendar,
  CreditCard, PiggyBank, Target, Clock, Download,
  Filter, MoreHorizontal, ArrowUp, ArrowDown
} from 'lucide-react';

interface FinancialMetrics {
  totalRevenue: number;
  monthlyGrowth: number;
  activeStudents: number;
  averageTicket: number;
  pendingPayments: number;
  completedPayments: number;
  monthlyTarget: number;
  targetProgress: number;
}

interface Transaction {
  id: string;
  studentName: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  date: string;
  plan: string;
  method: string;
}

const FinancialDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');
  const [selectedTab, setSelectedTab] = useState('overview');

  // Mock data - em produção virá da API
  const metrics: FinancialMetrics = {
    totalRevenue: 8750.00,
    monthlyGrowth: 12.5,
    activeStudents: 28,
    averageTicket: 312.50,
    pendingPayments: 1250.00,
    completedPayments: 7500.00,
    monthlyTarget: 10000.00,
    targetProgress: 87.5
  };

  const transactions: Transaction[] = [
    { id: '1', studentName: 'Maria Silva', amount: 250.00, status: 'paid', date: '2024-01-15', plan: 'Personal 3x', method: 'PIX' },
    { id: '2', studentName: 'João Santos', amount: 180.00, status: 'pending', date: '2024-01-14', plan: 'Grupal 2x', method: 'Cartão' },
    { id: '3', studentName: 'Ana Costa', amount: 300.00, status: 'paid', date: '2024-01-13', plan: 'Personal 4x', method: 'Dinheiro' },
    { id: '4', studentName: 'Pedro Lima', amount: 200.00, status: 'overdue', date: '2024-01-10', plan: 'Personal 2x', method: 'PIX' },
    { id: '5', studentName: 'Carla Souza', amount: 280.00, status: 'paid', date: '2024-01-12', plan: 'Personal 3x', method: 'Cartão' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago';
      case 'pending': return 'Pendente';
      case 'overdue': return 'Atrasado';
      default: return status;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const headerActions = [
    {
      id: 'export',
      label: 'Exportar',
      icon: Download,
      variant: 'outline' as const,
      onClick: () => console.log('Exporting financial data...')
    },
    {
      id: 'filter',
      label: 'Filtros',
      icon: Filter,
      variant: 'outline' as const,
      onClick: () => console.log('Opening filters...')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Financeiro', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Dashboard Financeiro"
          subtitle="Acompanhe suas receitas e pagamentos"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Filtros de Período */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current-month">Este Mês</SelectItem>
                    <SelectItem value="last-month">Mês Passado</SelectItem>
                    <SelectItem value="current-quarter">Este Trimestre</SelectItem>
                    <SelectItem value="current-year">Este Ano</SelectItem>
                    <SelectItem value="custom">Período Customizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="text-sm text-gray-600">
                Última atualização: há 5 minutos
              </div>
            </div>

            {/* Cards de Métricas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Receita Total</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalRevenue)}</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <DollarSign className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600 font-medium">+{metrics.monthlyGrowth}%</span>
                    <span className="text-sm text-gray-600 ml-2">vs mês anterior</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Alunos Ativos</p>
                      <p className="text-2xl font-bold text-gray-900">{metrics.activeStudents}</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <ArrowUp className="h-4 w-4 text-blue-500 mr-1" />
                    <span className="text-sm text-blue-600 font-medium">+3 alunos</span>
                    <span className="text-sm text-gray-600 ml-2">este mês</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.averageTicket)}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Target className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <ArrowUp className="h-4 w-4 text-purple-500 mr-1" />
                    <span className="text-sm text-purple-600 font-medium">+R$ 25</span>
                    <span className="text-sm text-gray-600 ml-2">vs mês anterior</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Meta Mensal</p>
                      <p className="text-2xl font-bold text-gray-900">{metrics.targetProgress}%</p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <TrendingUp className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-orange-500 h-2 rounded-full"
                        style={{ width: `${metrics.targetProgress}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {formatCurrency(metrics.totalRevenue)} de {formatCurrency(metrics.monthlyTarget)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs de Conteúdo */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3 lg:w-96">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="transactions">Transações</TabsTrigger>
                <TabsTrigger value="analytics">Análises</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Resumo de Pagamentos */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Resumo de Pagamentos</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-full">
                            <CreditCard className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-green-900">Pagamentos Recebidos</p>
                            <p className="text-sm text-green-700">15 transações</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-900">{formatCurrency(metrics.completedPayments)}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-yellow-100 rounded-full">
                            <Clock className="h-5 w-5 text-yellow-600" />
                          </div>
                          <div>
                            <p className="font-medium text-yellow-900">Pagamentos Pendentes</p>
                            <p className="text-sm text-yellow-700">5 transações</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-yellow-900">{formatCurrency(metrics.pendingPayments)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Métodos de Pagamento */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Métodos de Pagamento</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full" />
                            <span className="text-sm font-medium">PIX</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">45%</span>
                            <p className="text-xs text-gray-600">{formatCurrency(3937.50)}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full" />
                            <span className="text-sm font-medium">Cartão</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">35%</span>
                            <p className="text-xs text-gray-600">{formatCurrency(3062.50)}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-purple-500 rounded-full" />
                            <span className="text-sm font-medium">Dinheiro</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">20%</span>
                            <p className="text-xs text-gray-600">{formatCurrency(1750.00)}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="transactions" className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Transações Recentes</CardTitle>
                    <Button variant="outline" size="sm">Ver Todas</Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {transactions.map(transaction => (
                        <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-medium text-sm">
                                {transaction.studentName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{transaction.studentName}</p>
                              <p className="text-sm text-gray-600">{transaction.plan} • {transaction.method}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-medium">{formatCurrency(transaction.amount)}</p>
                              <p className="text-sm text-gray-600">{transaction.date}</p>
                            </div>
                            <Badge className={getStatusColor(transaction.status)}>
                              {getStatusLabel(transaction.status)}
                            </Badge>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Evolução da Receita</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                        <div className="text-center">
                          <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600">Gráfico de evolução da receita</p>
                          <p className="text-sm text-gray-500">Dados dos últimos 12 meses</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Performance por Plano</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Personal 3x</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div className="bg-blue-500 h-2 rounded-full" style={{ width: '75%' }} />
                            </div>
                            <span className="text-sm text-gray-600">75%</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Personal 4x</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div className="bg-green-500 h-2 rounded-full" style={{ width: '60%' }} />
                            </div>
                            <span className="text-sm text-gray-600">60%</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Grupal 2x</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div className="bg-purple-500 h-2 rounded-full" style={{ width: '45%' }} />
                            </div>
                            <span className="text-sm text-gray-600">45%</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default FinancialDashboard;
