import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  UserPlus,
  Plus,
  CalendarPlus,
  FileText,
  BarChart3,
  Activity
} from 'lucide-react';

export function OverviewSection() {
  const stats = [
    {
      title: 'Total de Alunos',
      value: '247',
      change: '+12% este mês',
      icon: Users,
      color: 'bg-primary'
    },
    {
      title: 'Sessões Mensais',
      value: '1,843',
      change: '+8% este mês',
      icon: Calendar,
      color: 'bg-secondary'
    },
    {
      title: 'Receita Mensal',
      value: 'R$ 32.450',
      change: '+15% este mês',
      icon: DollarSign,
      color: 'bg-warning'
    },
    {
      title: 'Taxa de Retenção',
      value: '89%',
      change: '+3% este mês',
      icon: TrendingUp,
      color: 'bg-success'
    }
  ];

  const recentActivities = [
    {
      icon: UserPlus,
      title: 'Novo aluno cadastrado',
      description: 'Carlos Silva se registrou',
      time: '2h atrás',
      color: 'bg-primary'
    },
    {
      icon: Calendar,
      title: 'Agendamento realizado',
      description: 'Ana Costa agendou avaliação',
      time: '4h atrás',
      color: 'bg-secondary'
    },
    {
      icon: DollarSign,
      title: 'Pagamento recebido',
      description: 'João Silva - R$ 150,00',
      time: '6h atrás',
      color: 'bg-warning'
    }
  ];

  const quickActions = [
    {
      icon: UserPlus,
      label: 'Novo Aluno',
      color: 'bg-primary'
    },
    {
      icon: Plus,
      label: 'Novo Treino',
      color: 'bg-secondary'
    },
    {
      icon: CalendarPlus,
      label: 'Agendar',
      color: 'bg-warning'
    },
    {
      icon: FileText,
      label: 'Nova Fatura',
      color: 'bg-success'
    }
  ];

  return (
    <div>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className={`p-3 ${stat.color} bg-opacity-10 rounded-xl`}>
                    <Icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm text-gray-600">{stat.title}</div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-green-600">{stat.change}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Evolução da Receita</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                <div className="font-medium">Gráfico de Receita</div>
                <div className="text-sm">Integração com Chart.js</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Student Growth Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Crescimento de Alunos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-gradient-to-br from-green-50 to-green-100 rounded-xl flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-2" />
                <div className="font-medium">Gráfico de Crescimento</div>
                <div className="text-sm">Integração com Chart.js</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => {
                const Icon = activity.icon;
                return (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 ${activity.color} rounded-full flex items-center justify-center`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{activity.title}</div>
                      <div className="text-sm text-gray-600">{activity.description}</div>
                      <div className="text-xs text-gray-400">{activity.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className={`p-6 h-auto flex-col space-y-2 ${action.color} bg-opacity-10 hover:bg-opacity-20 border-0`}
                  >
                    <Icon className={`w-8 h-8 ${action.color.replace('bg-', 'text-')}`} />
                    <span className="text-sm font-medium">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
