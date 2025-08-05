// ===== FATURAS E FINANCEIRO DO ALUNO =====
// Baseado nas imagens: indicadores, filtros, tabs, histórico de pagamentos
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
  DollarSign, Calendar, Download, CreditCard, Clock, CheckCircle,
  AlertTriangle, Receipt, FileText, ExternalLink, Filter,
  TrendingUp, BarChart3, PieChart
} from 'lucide-react';

interface Invoice {
  id: string;
  number: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'paid' | 'pending' | 'overdue' | 'cancelled';
  plan: string;
  period: string;
  paymentMethod?: string;
  description: string;
  downloadUrl?: string;
}

interface PaymentMethod {
  id: string;
  type: 'credit_card' | 'debit_card' | 'pix' | 'bank_transfer';
  name: string;
  details: string;
  isDefault: boolean;
  isActive: boolean;
}

interface FinancialSummary {
  monthlyValue: number;
  nextPayment: {
    amount: number;
    dueDate: string;
  };
  pendingAmount: number;
  paidThisYear: number;
  pendingInvoices: number;
  activePlan: string;
}

const StudentFinancial: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('current-year');
  const [statusFilter, setStatusFilter] = useState('all');

  // Mock data - em produção virá da API
  const financialSummary: FinancialSummary = {
    monthlyValue: 250.00,
    nextPayment: {
      amount: 250.00,
      dueDate: '2024-02-01'
    },
    pendingAmount: 250.00,
    paidThisYear: 1500.00,
    pendingInvoices: 1,
    activePlan: 'Personal Trainer 3x semana'
  };

  const invoices: Invoice[] = [
    {
      id: '1',
      number: 'INV-2024-001',
      amount: 250.00,
      dueDate: '2024-02-01',
      status: 'pending',
      plan: 'Personal Trainer 3x',
      period: 'Fevereiro 2024',
      description: 'Mensalidade Personal Trainer - 3x por semana'
    },
    {
      id: '2',
      number: 'INV-2024-002',
      amount: 250.00,
      dueDate: '2024-01-01',
      paidDate: '2024-01-03',
      status: 'paid',
      plan: 'Personal Trainer 3x',
      period: 'Janeiro 2024',
      paymentMethod: 'PIX',
      description: 'Mensalidade Personal Trainer - 3x por semana',
      downloadUrl: '/invoice-001.pdf'
    },
    {
      id: '3',
      number: 'INV-2023-012',
      amount: 250.00,
      dueDate: '2023-12-01',
      paidDate: '2023-12-05',
      status: 'paid',
      plan: 'Personal Trainer 3x',
      period: 'Dezembro 2023',
      paymentMethod: 'Cartão de Crédito',
      description: 'Mensalidade Personal Trainer - 3x por semana',
      downloadUrl: '/invoice-002.pdf'
    }
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: '1',
      type: 'credit_card',
      name: 'Cartão de Crédito',
      details: '**** **** **** 1234',
      isDefault: true,
      isActive: true
    },
    {
      id: '2',
      type: 'pix',
      name: 'PIX',
      details: 'usuario@email.com',
      isDefault: false,
      isActive: true
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago';
      case 'pending': return 'Pendente';
      case 'overdue': return 'Vencido';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return CheckCircle;
      case 'pending': return Clock;
      case 'overdue': return AlertTriangle;
      case 'cancelled': return Clock;
      default: return Clock;
    }
  };

  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'credit_card':
      case 'debit_card':
        return CreditCard;
      case 'pix':
        return DollarSign;
      case 'bank_transfer':
        return Receipt;
      default:
        return DollarSign;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredInvoices = invoices.filter(invoice => {
    if (statusFilter === 'all') return true;
    return invoice.status === statusFilter;
  });

  const payInvoice = (invoiceId: string) => {
    console.log('Paying invoice:', invoiceId);
    // Aqui seria redirecionado para gateway de pagamento
  };

  const downloadInvoice = (invoiceId: string) => {
    console.log('Downloading invoice:', invoiceId);
  };

  const headerActions = [
    {
      id: 'add-payment-method',
      label: 'Adicionar Cartão',
      icon: CreditCard,
      variant: 'default' as const,
      onClick: () => setLocation('/student/financial/payment-methods/add')
    },
    {
      id: 'export',
      label: 'Exportar',
      icon: Download,
      variant: 'outline' as const,
      onClick: () => console.log('Exporting financial data...')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Financeiro', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Financeiro"
          subtitle="Gerencie seus pagamentos e faturas"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Financial Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Plano Ativo</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(financialSummary.monthlyValue)}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">por mês</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <DollarSign className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Próximo Pagamento</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(financialSummary.nextPayment.amount)}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Vence em {getDaysUntilDue(financialSummary.nextPayment.dueDate)} dias
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                      <Calendar className="h-6 w-6 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Valor Pendente</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(financialSummary.pendingAmount)}
                      </p>
                      <p className="text-sm text-red-600 mt-1">
                        {financialSummary.pendingInvoices} fatura(s) pendente(s)
                      </p>
                    </div>
                    <div className="p-3 bg-red-100 rounded-full">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pago Este Ano</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(financialSummary.paidThisYear)}
                      </p>
                      <p className="text-sm text-green-600 mt-1">6 faturas pagas</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-year">Este Ano</SelectItem>
                  <SelectItem value="last-year">Ano Passado</SelectItem>
                  <SelectItem value="all-time">Todos os Períodos</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="pending">Pendentes</SelectItem>
                  <SelectItem value="paid">Pagos</SelectItem>
                  <SelectItem value="overdue">Vencidos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tabs */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="invoices">Faturas</TabsTrigger>
                <TabsTrigger value="payment-methods">Formas de Pagamento</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Next Payment */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-600" />
                        Próxima Fatura
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-yellow-900">
                              {financialSummary.activePlan}
                            </h3>
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                              Vence em {getDaysUntilDue(financialSummary.nextPayment.dueDate)} dias
                            </Badge>
                          </div>
                          <p className="text-sm text-yellow-700 mb-3">
                            Vencimento: {formatDate(financialSummary.nextPayment.dueDate)}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold text-yellow-900">
                              {formatCurrency(financialSummary.nextPayment.amount)}
                            </span>
                            <Button onClick={() => payInvoice('next')}>
                              Pagar Agora
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Payment History Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-green-600" />
                        Histórico de Pagamentos
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                        <div className="text-center">
                          <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600">Gráfico de pagamentos</p>
                          <p className="text-sm text-gray-500">Últimos 12 meses</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="invoices" className="space-y-4">
                <div className="space-y-4">
                  {filteredInvoices.map(invoice => {
                    const StatusIcon = getStatusIcon(invoice.status);
                    const daysUntilDue = getDaysUntilDue(invoice.dueDate);
                    
                    return (
                      <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-4">
                              <div className="p-3 bg-blue-100 rounded-full">
                                <Receipt className="h-6 w-6 text-blue-600" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-lg">{invoice.number}</h3>
                                  <Badge className={getStatusColor(invoice.status)}>
                                    {getStatusLabel(invoice.status)}
                                  </Badge>
                                </div>
                                <p className="text-gray-600 text-sm mb-2">{invoice.description}</p>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    {invoice.period}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    Venc: {formatDate(invoice.dueDate)}
                                  </span>
                                  {invoice.paymentMethod && (
                                    <span className="flex items-center gap-1">
                                      <CreditCard className="h-4 w-4" />
                                      {invoice.paymentMethod}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-2xl font-bold text-gray-900">
                                {formatCurrency(invoice.amount)}
                              </p>
                              {invoice.status === 'pending' && daysUntilDue <= 5 && (
                                <p className="text-sm text-red-600 mt-1">
                                  {daysUntilDue <= 0 ? 'Vencido' : `Vence em ${daysUntilDue} dias`}
                                </p>
                              )}
                              {invoice.paidDate && (
                                <p className="text-sm text-green-600 mt-1">
                                  Pago em {formatDate(invoice.paidDate)}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {invoice.status === 'pending' && (
                              <Button onClick={() => payInvoice(invoice.id)}>
                                <DollarSign className="h-4 w-4 mr-2" />
                                Pagar Agora
                              </Button>
                            )}
                            
                            {invoice.downloadUrl && (
                              <Button 
                                variant="outline" 
                                onClick={() => downloadInvoice(invoice.id)}
                              >
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            )}
                            
                            <Button variant="outline">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Ver Detalhes
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>

              <TabsContent value="payment-methods" className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Formas de Pagamento</h3>
                  <Button onClick={() => setLocation('/student/financial/payment-methods/add')}>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Adicionar Cartão
                  </Button>
                </div>

                <div className="space-y-4">
                  {paymentMethods.map(method => {
                    const PaymentIcon = getPaymentMethodIcon(method.type);
                    
                    return (
                      <Card key={method.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="p-3 bg-gray-100 rounded-full">
                                <PaymentIcon className="h-6 w-6 text-gray-600" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-lg flex items-center gap-2">
                                  {method.name}
                                  {method.isDefault && (
                                    <Badge variant="outline" className="text-xs">Padrão</Badge>
                                  )}
                                </h3>
                                <p className="text-gray-600 text-sm">{method.details}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {method.isActive ? (
                                <Badge className="bg-green-100 text-green-800">Ativo</Badge>
                              ) : (
                                <Badge variant="outline">Inativo</Badge>
                              )}
                              <Button variant="outline" size="sm">
                                Editar
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {paymentMethods.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Nenhuma forma de pagamento cadastrada
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Adicione um cartão ou configure o PIX para facilitar seus pagamentos.
                      </p>
                      <Button onClick={() => setLocation('/student/financial/payment-methods/add')}>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Adicionar Primeira Forma de Pagamento
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default StudentFinancial;
