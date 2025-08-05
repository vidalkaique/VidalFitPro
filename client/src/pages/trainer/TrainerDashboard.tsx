// ===== TRAINER DASHBOARD =====
// Baseado nas imagens 7-20: greeting, cards, estatísticas, ações rápidas
// Seguindo @/regras: tipagem robusta, componente focado, responsivo, acessibilidade

import React from 'react';
import { useAuth } from '@/contexts/auth-context';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  TrendingUp,
  Calendar,
  DollarSign,
  Target,
  Activity,
  Plus,
  MessageSquare,
  Clock,
  Star,
  ArrowUpRight,
  BarChart3
} from 'lucide-react';

interface StatCard {
  id: string;
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ComponentType<{ className?: string }>;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

const TrainerDashboard: React.FC = () => {
  const { user } = useAuth();

  // Dados simulados baseados no padrão das imagens
  const stats: StatCard[] = [
    {
      id: 'students',
      title: 'Alunos Ativos',
      value: 24,
      change: '+12%',
      changeType: 'positive',
      icon: Users,
      color: 'blue'
    },
    {
      id: 'revenue',
      title: 'Receita Mensal',
      value: 'R$ 8.450',
      change: '+18%',
      changeType: 'positive',
      icon: DollarSign,
      color: 'green'
    },
    {
      id: 'workouts',
      title: 'Treinos Criados',
      value: 156,
      change: '+5',
      changeType: 'positive',
      icon: Activity,
      color: 'purple'
    },
    {
      id: 'satisfaction',
      title: 'Satisfação',
      value: '4.8',
      change: '+0.2',
      changeType: 'positive',
      icon: Star,
      color: 'orange'
    }
  ];

  const quickActions: QuickAction[] = [
    {
      id: 'add-student',
      label: 'Adicionar Aluno',
      description: 'Cadastrar novo aluno',
      icon: Plus,
      action: () => console.log('Adicionar aluno'),
      color: 'blue'
    },
    {
      id: 'create-workout',
      label: 'Criar Treino',
      description: 'Novo treino personalizado',
      icon: Activity,
      action: () => console.log('Criar treino'),
      color: 'green'
    },
    {
      id: 'schedule-appointment',
      label: 'Agendar Consulta',
      description: 'Nova avaliação ou consulta',
      icon: Calendar,
      action: () => console.log('Agendar'),
      color: 'purple'
    },
    {
      id: 'send-message',
      label: 'Enviar Mensagem',
      description: 'Comunicar com alunos',
      icon: MessageSquare,
      action: () => console.log('Enviar mensagem'),
      color: 'orange'
    }
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getStatColor = (color: string) => {
    const colors = {
      blue: 'text-blue-600 bg-blue-100',
      green: 'text-green-600 bg-green-100',
      purple: 'text-purple-600 bg-purple-100',
      orange: 'text-orange-600 bg-orange-100'
    };
    return colors[color as keyof typeof colors];
  };

  const getChangeColor = (type?: string) => {
    if (type === 'positive') return 'text-green-600';
    if (type === 'negative') return 'text-red-600';
    return 'text-gray-600';
  };

  const topBarActions = [
    {
      id: 'notifications',
      label: 'Notificações',
      icon: MessageSquare,
      variant: 'ghost' as const,
      onClick: () => console.log('Notificações'),
      badge: 3
    },
    {
      id: 'add-quick',
      label: 'Adicionar',
      icon: Plus,
      variant: 'default' as const,
      onClick: () => console.log('Adicionar'),
    }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TopBar */}
        <TopBar
          title="Dashboard"
          subtitle="Visão geral das suas atividades"
          actions={topBarActions}
          showNotifications={true}
          showUserMenu={true}
        />
        
        {/* Conteúdo */}
        <BaseLayout className="flex-1 overflow-auto">
          <div className="space-y-6">
            {/* Greeting */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold mb-2">
                    {getGreeting()}, {user?.name?.split(' ')[0] || 'Professor'}! 👋
                  </h1>
                  <p className="text-blue-100">
                    Hoje você tem 5 treinos agendados e 3 avaliações pendentes
                  </p>
                </div>
                <div className="hidden md:block">
                  <div className="text-right">
                    <p className="text-sm text-blue-100">Próximo compromisso</p>
                    <p className="font-semibold">João Silva - 14:30</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cards de Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {stat.title}
                          </p>
                          <p className="text-3xl font-bold text-gray-900 mt-2">
                            {stat.value}
                          </p>
                          {stat.change && (
                            <p className={`text-sm mt-1 flex items-center gap-1 ${getChangeColor(stat.changeType)}`}>
                              <TrendingUp className="h-3 w-3" />
                              {stat.change} vs mês anterior
                            </p>
                          )}
                        </div>
                        <div className={`p-3 rounded-lg ${getStatColor(stat.color)}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Ações Rápidas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Ações Rápidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Button
                        key={action.id}
                        variant="outline"
                        onClick={action.action}
                        className="h-auto p-4 flex flex-col items-start gap-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                      >
                        <div className={`p-2 rounded-lg ${getStatColor(action.color)}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{action.label}</p>
                          <p className="text-xs text-gray-500">{action.description}</p>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Seções de Resumo */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Alunos Recentes */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Alunos Recentes</CardTitle>
                  <Button variant="ghost" size="sm">
                    Ver todos
                    <ArrowUpRight className="h-4 w-4 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {['Maria Silva', 'João Santos', 'Ana Costa'].map((name, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-medium text-sm">
                              {name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{name}</p>
                            <p className="text-xs text-gray-500">Último treino: hoje</p>
                          </div>
                        </div>
                        <Badge variant="outline">Ativo</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Atividade Recente */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Atividade Recente</CardTitle>
                  <Button variant="ghost" size="sm">
                    Ver todas
                    <ArrowUpRight className="h-4 w-4 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { action: 'Treino criado', detail: 'Treino de Peito - João', time: '2h atrás' },
                      { action: 'Avaliação realizada', detail: 'Maria Silva', time: '1 dia atrás' },
                      { action: 'Novo aluno', detail: 'Ana Costa cadastrada', time: '2 dias atrás' }
                    ].map((activity, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{activity.action}</p>
                          <p className="text-sm text-gray-600">{activity.detail}</p>
                          <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default TrainerDashboard;
