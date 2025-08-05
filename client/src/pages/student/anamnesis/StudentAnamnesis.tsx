// ===== ANAMNESES DO ALUNO =====
// Baseado nas imagens: lista, modal ações, formulário padrão, histórico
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
import { Progress } from '@/components/ui/progress';
import {
  FileText, Calendar, Clock, Eye, MoreHorizontal, Plus,
  CheckCircle, AlertCircle, Edit, Download, User, Heart,
  Activity, Target, Shield, Bell
} from 'lucide-react';

interface AnamnesisForm {
  id: string;
  title: string;
  description: string;
  category: 'health' | 'fitness' | 'nutrition' | 'lifestyle';
  status: 'pending' | 'completed' | 'in_progress';
  createdDate: string;
  completedDate?: string;
  dueDate?: string;
  trainer: string;
  questionsTotal: number;
  questionsAnswered: number;
  priority: 'high' | 'medium' | 'low';
  isRequired: boolean;
}

interface AnamnesisResponse {
  id: string;
  formId: string;
  responses: Record<string, any>;
  completedDate: string;
  trainer: string;
  notes?: string;
  recommendations?: string;
}

const StudentAnamnesis: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState('pending');

  // Mock data - em produção virá da API
  const anamnesisData: AnamnesisForm[] = [
    {
      id: '1',
      title: 'Anamnese Inicial de Saúde',
      description: 'Avaliação completa do seu estado de saúde atual, histórico médico e condições físicas.',
      category: 'health',
      status: 'pending',
      createdDate: '2024-01-15',
      dueDate: '2024-01-22',
      trainer: 'Carlos Silva',
      questionsTotal: 25,
      questionsAnswered: 0,
      priority: 'high',
      isRequired: true
    },
    {
      id: '2',
      title: 'Anamnese de Exercícios',
      description: 'Histórico de atividades físicas, experiências anteriores e preferências de treino.',
      category: 'fitness',
      status: 'in_progress',
      createdDate: '2024-01-14',
      trainer: 'Carlos Silva',
      questionsTotal: 18,
      questionsAnswered: 12,
      priority: 'medium',
      isRequired: true
    },
    {
      id: '3',
      title: 'Anamnese Nutricional',
      description: 'Hábitos alimentares, restrições, alergias e objetivos nutricionais.',
      category: 'nutrition',
      status: 'completed',
      createdDate: '2024-01-10',
      completedDate: '2024-01-12',
      trainer: 'Carlos Silva',
      questionsTotal: 20,
      questionsAnswered: 20,
      priority: 'medium',
      isRequired: false
    }
  ];

  const completedAnamnesis: AnamnesisResponse[] = [
    {
      id: '1',
      formId: '3',
      responses: {
        'dietary_restrictions': 'Lactose intolerant',
        'meal_frequency': '5 meals per day',
        'water_intake': '2-3 liters'
      },
      completedDate: '2024-01-12',
      trainer: 'Carlos Silva',
      notes: 'Cliente demonstra boa consciência nutricional.',
      recommendations: 'Continuar com dieta atual, aumentar ingestão de proteínas.'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Concluída';
      case 'in_progress': return 'Em Andamento';
      case 'pending': return 'Pendente';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'in_progress': return Clock;
      case 'pending': return AlertCircle;
      default: return FileText;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'health': return 'bg-red-100 text-red-800';
      case 'fitness': return 'bg-blue-100 text-blue-800';
      case 'nutrition': return 'bg-green-100 text-green-800';
      case 'lifestyle': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'health': return 'Saúde';
      case 'fitness': return 'Fitness';
      case 'nutrition': return 'Nutrição';
      case 'lifestyle': return 'Estilo de Vida';
      default: return category;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'health': return Heart;
      case 'fitness': return Activity;
      case 'nutrition': return Target;
      case 'lifestyle': return User;
      default: return FileText;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const getDaysUntilDue = (dueDate?: string) => {
    if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProgress = (answered: number, total: number) => {
    return Math.round((answered / total) * 100);
  };

  const startAnamnesis = (anamnesisId: string) => {
    setLocation(`/student/anamnesis/${anamnesisId}/form`);
  };

  const viewAnamnesis = (anamnesisId: string) => {
    setLocation(`/student/anamnesis/${anamnesisId}/view`);
  };

  const downloadAnamnesis = (anamnesisId: string) => {
    console.log('Downloading anamnesis:', anamnesisId);
  };

  const headerActions = [
    {
      id: 'help',
      label: 'Ajuda',
      icon: Shield,
      variant: 'outline' as const,
      onClick: () => setLocation('/student/anamnesis/help')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Anamneses', active: true }
  ];

  const filteredAnamnesis = anamnesisData.filter(anamnesis => {
    switch (selectedTab) {
      case 'pending': return anamnesis.status === 'pending' || anamnesis.status === 'in_progress';
      case 'completed': return anamnesis.status === 'completed';
      case 'all': return true;
      default: return true;
    }
  });

  const renderAnamnesisCard = (anamnesis: AnamnesisForm) => {
    const StatusIcon = getStatusIcon(anamnesis.status);
    const CategoryIcon = getCategoryIcon(anamnesis.category);
    const progress = getProgress(anamnesis.questionsAnswered, anamnesis.questionsTotal);
    const daysUntilDue = getDaysUntilDue(anamnesis.dueDate);
    
    return (
      <Card key={anamnesis.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <CategoryIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-lg">{anamnesis.title}</h3>
                  {anamnesis.isRequired && (
                    <Badge variant="destructive" className="text-xs">Obrigatória</Badge>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-3">{anamnesis.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {anamnesis.trainer}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Criada em {formatDate(anamnesis.createdDate)}
                  </span>
                  {anamnesis.dueDate && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Prazo: {formatDate(anamnesis.dueDate)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={getStatusColor(anamnesis.status)}>
                    {getStatusLabel(anamnesis.status)}
                  </Badge>
                  <Badge variant="outline" className={getCategoryColor(anamnesis.category)}>
                    {getCategoryLabel(anamnesis.category)}
                  </Badge>
                  <Badge variant="outline" className={getPriorityColor(anamnesis.priority)}>
                    {anamnesis.priority === 'high' ? 'Alta' : 
                     anamnesis.priority === 'medium' ? 'Média' : 'Baixa'} Prioridade
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              {daysUntilDue !== null && daysUntilDue <= 3 && anamnesis.status !== 'completed' && (
                <div className="mb-2">
                  <Badge variant="destructive" className="text-xs">
                    {daysUntilDue <= 0 ? 'Vencida' : `${daysUntilDue} dias restantes`}
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {anamnesis.status !== 'pending' && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>Progresso</span>
                <span className="font-medium">
                  {anamnesis.questionsAnswered}/{anamnesis.questionsTotal} questões
                </span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-gray-500 mt-1">{progress}% concluído</p>
            </div>
          )}

          <div className="flex gap-2">
            {anamnesis.status === 'pending' && (
              <Button onClick={() => startAnamnesis(anamnesis.id)}>
                <FileText className="h-4 w-4 mr-2" />
                Iniciar Anamnese
              </Button>
            )}
            
            {anamnesis.status === 'in_progress' && (
              <Button onClick={() => startAnamnesis(anamnesis.id)}>
                <Edit className="h-4 w-4 mr-2" />
                Continuar
              </Button>
            )}
            
            {anamnesis.status === 'completed' && (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => viewAnamnesis(anamnesis.id)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Respostas
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => downloadAnamnesis(anamnesis.id)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </>
            )}
            
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderCompletedResponse = (response: AnamnesisResponse) => {
    const relatedForm = anamnesisData.find(f => f.id === response.formId);
    
    return (
      <Card key={response.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">{relatedForm?.title}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {response.trainer}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Concluída em {formatDate(response.completedDate)}
                </span>
              </div>
              
              {response.notes && (
                <div className="mb-3 p-3 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-1">Observações do Trainer</h4>
                  <p className="text-sm text-blue-800">{response.notes}</p>
                </div>
              )}
              
              {response.recommendations && (
                <div className="mb-3 p-3 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-1">Recomendações</h4>
                  <p className="text-sm text-green-800">{response.recommendations}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => viewAnamnesis(response.formId)}
            >
              <Eye className="h-4 w-4 mr-2" />
              Ver Detalhes
            </Button>
            <Button 
              variant="outline" 
              onClick={() => downloadAnamnesis(response.formId)}
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Anamneses"
          subtitle="Complete seus formulários de avaliação"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{anamnesisData.length}</p>
                      <p className="text-sm text-gray-600">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-full">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {anamnesisData.filter(a => a.status === 'pending' || a.status === 'in_progress').length}
                      </p>
                      <p className="text-sm text-gray-600">Pendentes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {anamnesisData.filter(a => a.status === 'completed').length}
                      </p>
                      <p className="text-sm text-gray-600">Concluídas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-full">
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {anamnesisData.filter(a => a.isRequired && a.status !== 'completed').length}
                      </p>
                      <p className="text-sm text-gray-600">Obrigatórias</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Important Notice */}
            {anamnesisData.some(a => a.isRequired && a.status !== 'completed') && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-orange-600" />
                    <div>
                      <h3 className="font-medium text-orange-900">Anamneses Obrigatórias Pendentes</h3>
                      <p className="text-sm text-orange-700">
                        Você possui anamneses obrigatórias que precisam ser concluídas para dar continuidade ao seu programa.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tabs */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="pending">Pendentes</TabsTrigger>
                <TabsTrigger value="completed">Concluídas</TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-4">
                {filteredAnamnesis.filter(a => a.status !== 'completed').length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Todas as anamneses concluídas!
                      </h3>
                      <p className="text-gray-600">
                        Parabéns! Você completou todas as anamneses disponíveis.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {filteredAnamnesis.filter(a => a.status !== 'completed').map(renderAnamnesisCard)}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="completed" className="space-y-4">
                {completedAnamnesis.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Nenhuma anamnese concluída
                      </h3>
                      <p className="text-gray-600">
                        Suas anamneses concluídas aparecerão aqui.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {completedAnamnesis.map(renderCompletedResponse)}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default StudentAnamnesis;
