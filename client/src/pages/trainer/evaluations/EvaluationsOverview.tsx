// ===== SISTEMA DE AVALIAÇÕES =====
// Baseado nas imagens: detalhes, tabs, dados, botões, gráficos, medidas
// Seguindo @/regras: tipagem robusta, componente focado, responsivo, acessibilidade

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import FilterChips from '@/components/ui/filter-chips';
import TabsHorizontal from '@/components/ui/tabs-horizontal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  FileText, Plus, Calendar, TrendingUp, BarChart3,
  Scale, Ruler, Target, Camera, Edit, Eye, Download,
  ChevronRight, Activity, Clock, Users, CheckCircle
} from 'lucide-react';

interface Evaluation {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  type: 'initial' | 'progress' | 'final';
  date: string;
  status: 'completed' | 'pending' | 'scheduled';
  measurements: {
    weight: number;
    height: number;
    bodyFat?: number;
    muscle?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    arm?: number;
    thigh?: number;
  };
  photos?: string[];
  notes: string;
  goals: string[];
  recommendations: string[];
  nextEvaluation?: string;
}

interface FilterOption {
  id: string;
  label: string;
  value: string;
  count?: number;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
}

const EvaluationsOverview: React.FC = () => {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Dados simulados de avaliações
  const evaluations: Evaluation[] = [
    {
      id: '1',
      studentId: '1',
      studentName: 'Maria Silva',
      studentAvatar: '/api/placeholder/40/40',
      type: 'progress',
      date: '2024-01-25',
      status: 'completed',
      measurements: {
        weight: 65,
        height: 165,
        bodyFat: 22,
        muscle: 45,
        chest: 90,
        waist: 70,
        hip: 95,
        arm: 28,
        thigh: 55
      },
      photos: ['/api/placeholder/200/300', '/api/placeholder/200/300'],
      notes: 'Ótimo progresso na redução de gordura corporal. Aumento significativo de massa muscular.',
      goals: ['Reduzir 3% de gordura', 'Aumentar massa muscular'],
      recommendations: ['Manter dieta atual', 'Aumentar cardio', 'Focar em exercícios compostos'],
      nextEvaluation: '2024-04-25'
    },
    {
      id: '2',
      studentId: '2',
      studentName: 'Carlos Santos',
      type: 'initial',
      date: '2024-01-20',
      status: 'completed',
      measurements: {
        weight: 78,
        height: 175,
        bodyFat: 18,
        muscle: 48,
        chest: 105,
        waist: 85,
        hip: 100,
        arm: 35,
        thigh: 62
      },
      notes: 'Avaliação inicial. Bom condicionamento físico base.',
      goals: ['Ganhar massa muscular', 'Aumentar força'],
      recommendations: ['Dieta hipercalórica', 'Treino de força', 'Suplementação proteica'],
      nextEvaluation: '2024-04-20'
    },
    {
      id: '3',
      studentId: '3',
      studentName: 'Ana Costa',
      type: 'progress',
      date: '2024-02-01',
      status: 'scheduled',
      measurements: {
        weight: 58,
        height: 160,
        bodyFat: 25,
        muscle: 40
      },
      notes: '',
      goals: ['Tonificação', 'Condicionamento'],
      recommendations: [],
      nextEvaluation: '2024-02-01'
    }
  ];

  const filterOptions: FilterOption[] = [
    { id: 'completed', label: 'Concluídas', value: 'completed', count: 2, color: 'green' },
    { id: 'pending', label: 'Pendentes', value: 'pending', count: 0, color: 'yellow' },
    { id: 'scheduled', label: 'Agendadas', value: 'scheduled', count: 1, color: 'blue' },
    { id: 'initial', label: 'Inicial', value: 'initial', count: 1, color: 'purple' },
    { id: 'progress', label: 'Progresso', value: 'progress', count: 2, color: 'blue' },
    { id: 'final', label: 'Final', value: 'final', count: 0, color: 'red' }
  ];

  const tabItems = [
    { id: 'all', label: 'Todas as Avaliações', badge: evaluations.length },
    { id: 'completed', label: 'Concluídas', badge: evaluations.filter(e => e.status === 'completed').length },
    { id: 'scheduled', label: 'Agendadas', badge: evaluations.filter(e => e.status === 'scheduled').length },
    { id: 'pending', label: 'Pendentes', badge: evaluations.filter(e => e.status === 'pending').length }
  ];

  const getStatusBadge = (status: string) => ({
    completed: { label: 'Concluída', className: 'bg-green-100 text-green-800' },
    pending: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800' },
    scheduled: { label: 'Agendada', className: 'bg-blue-100 text-blue-800' }
  }[status] || { label: 'Concluída', className: 'bg-green-100 text-green-800' });

  const getTypeBadge = (type: string) => ({
    initial: { label: 'Inicial', className: 'bg-purple-100 text-purple-800' },
    progress: { label: 'Progresso', className: 'bg-blue-100 text-blue-800' },
    final: { label: 'Final', className: 'bg-red-100 text-red-800' }
  }[type] || { label: 'Inicial', className: 'bg-purple-100 text-purple-800' });

  const handleCreateEvaluation = () => {
    setLocation('/trainer/evaluations/create');
  };

  const handleViewEvaluation = (evaluationId: string) => {
    setLocation(`/trainer/evaluations/${evaluationId}`);
  };

  const handleEditEvaluation = (evaluationId: string) => {
    setLocation(`/trainer/evaluations/edit/${evaluationId}`);
  };

  const headerActions = [
    {
      id: 'create',
      label: 'Nova Avaliação',
      icon: Plus,
      variant: 'default' as const,
      onClick: handleCreateEvaluation
    },
    {
      id: 'reports',
      label: 'Relatórios',
      icon: Download,
      variant: 'outline' as const,
      onClick: () => console.log('Generate reports')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Avaliações', active: true }
  ];

  const filteredEvaluations = evaluations.filter(evaluation => {
    const matchesSearch = evaluation.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         evaluation.notes.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === 'all' || evaluation.status === activeTab;
    
    return matchesSearch && matchesTab;
  });

  const completedEvaluations = evaluations.filter(e => e.status === 'completed');
  const pendingEvaluations = evaluations.filter(e => e.status === 'pending');
  const scheduledEvaluations = evaluations.filter(e => e.status === 'scheduled');
  const avgProgress = completedEvaluations.length > 0 ? 
    completedEvaluations.reduce((acc, e) => acc + (e.measurements.muscle || 0), 0) / completedEvaluations.length : 0;

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Sistema de Avaliações"
          subtitle={`${evaluations.length} avaliações registradas`}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={true}
          searchPlaceholder="Buscar avaliações..."
          onSearchChange={setSearchTerm}
          searchValue={searchTerm}
          badge={completedEvaluations.length.toString()}
          badgeVariant="default"
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Abas */}
            <TabsHorizontal
              items={tabItems}
              defaultTab={activeTab}
              onTabChange={setActiveTab}
              variant="underline"
            />

            {/* Filtros */}
            <FilterChips
              filters={filterOptions}
              activeFilters={activeFilters}
              onFilterAdd={(filter) => setActiveFilters([...activeFilters, filter])}
              onFilterRemove={(filterId) => setActiveFilters(activeFilters.filter(f => f.id !== filterId))}
              onClearAll={() => setActiveFilters([])}
              showSearch={false}
              variant="default"
            />

            {/* Cards de Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total</p>
                      <p className="text-2xl font-bold text-gray-900">{evaluations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Concluídas</p>
                      <p className="text-2xl font-bold text-gray-900">{completedEvaluations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Agendadas</p>
                      <p className="text-2xl font-bold text-gray-900">{scheduledEvaluations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Prog. Médio</p>
                      <p className="text-2xl font-bold text-gray-900">{avgProgress.toFixed(1)}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Grade de Avaliações */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvaluations.map((evaluation) => {
                const statusBadge = getStatusBadge(evaluation.status);
                const typeBadge = getTypeBadge(evaluation.type);
                
                return (
                  <Card key={evaluation.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={evaluation.studentAvatar} alt={evaluation.studentName} />
                            <AvatarFallback>{evaluation.studentName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-1">{evaluation.studentName}</CardTitle>
                            <div className="flex items-center gap-2">
                              <Badge className={statusBadge.className}>
                                {statusBadge.label}
                              </Badge>
                              <Badge className={typeBadge.className}>
                                {typeBadge.label}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        {/* Data */}
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(evaluation.date).toLocaleDateString('pt-BR')}</span>
                        </div>
                        
                        {/* Medidas Principais */}
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="flex items-center gap-2">
                            <Scale className="h-4 w-4 text-blue-500" />
                            <span>{evaluation.measurements.weight}kg</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Ruler className="h-4 w-4 text-green-500" />
                            <span>{evaluation.measurements.height}cm</span>
                          </div>
                          {evaluation.measurements.bodyFat && (
                            <div className="flex items-center gap-2">
                              <BarChart3 className="h-4 w-4 text-yellow-500" />
                              <span>{evaluation.measurements.bodyFat}% gordura</span>
                            </div>
                          )}
                          {evaluation.measurements.muscle && (
                            <div className="flex items-center gap-2">
                              <Activity className="h-4 w-4 text-purple-500" />
                              <span>{evaluation.measurements.muscle}% músculo</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Objetivos */}
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Objetivos:</p>
                          <div className="flex flex-wrap gap-1">
                            {evaluation.goals.slice(0, 2).map((goal, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {goal}
                              </Badge>
                            ))}
                            {evaluation.goals.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{evaluation.goals.length - 2}
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {/* Próxima Avaliação */}
                        {evaluation.nextEvaluation && (
                          <div className="text-xs text-gray-600">
                            Próxima: {new Date(evaluation.nextEvaluation).toLocaleDateString('pt-BR')}
                          </div>
                        )}
                        
                        {/* Ações */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewEvaluation(evaluation.id)}
                            className="flex-1"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Ver Detalhes
                          </Button>
                          
                          {evaluation.status === 'completed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEvaluation(evaluation.id)}
                              className="p-2"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Estado Vazio */}
            {filteredEvaluations.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhuma avaliação encontrada
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm 
                      ? `Não encontramos avaliações com "${searchTerm}"`
                      : 'Comece criando sua primeira avaliação'
                    }
                  </p>
                  <Button onClick={handleCreateEvaluation}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeira Avaliação
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default EvaluationsOverview;
