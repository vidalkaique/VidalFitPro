// ===== CENTRO DE NOTIFICAÇÕES PARA PROFESSORES =====
// Baseado nas imagens: abas, badges, feedbacks, atualizações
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
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Bell, MessageCircle, Calendar, DollarSign, Users, Trophy,
  Settings, Check, X, Eye, MoreHorizontal, Clock, AlertCircle,
  CheckCircle, Info, Star, Heart, Zap, Target
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'payment' | 'message' | 'appointment' | 'achievement' | 'system' | 'feedback';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  isImportant: boolean;
  studentName?: string;
  actionRequired?: boolean;
  amount?: number;
  rating?: number;
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  paymentAlerts: boolean;
  appointmentReminders: boolean;
  newMessages: boolean;
  systemUpdates: boolean;
  feedbackNotifications: boolean;
}

const NotificationCenter: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState('all');
  const [settings, setSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    paymentAlerts: true,
    appointmentReminders: true,
    newMessages: true,
    systemUpdates: true,
    feedbackNotifications: true
  });

  // Mock data - em produção virá da API
  const notifications: Notification[] = [
    {
      id: '1',
      type: 'payment',
      title: 'Pagamento Recebido',
      message: 'Maria Silva efetuou o pagamento de R$ 250,00 via PIX',
      timestamp: '2024-01-15T10:30:00',
      isRead: false,
      isImportant: false,
      studentName: 'Maria Silva',
      amount: 250.00
    },
    {
      id: '2',
      type: 'feedback',
      title: 'Nova Avaliação',
      message: 'João Santos avaliou seu treino com 5 estrelas',
      timestamp: '2024-01-15T09:15:00',
      isRead: false,
      isImportant: true,
      studentName: 'João Santos',
      rating: 5
    },
    {
      id: '3',
      type: 'appointment',
      title: 'Agendamento Cancelado',
      message: 'Ana Costa cancelou o treino de hoje às 14h',
      timestamp: '2024-01-15T08:45:00',
      isRead: true,
      isImportant: true,
      studentName: 'Ana Costa',
      actionRequired: true
    },
    {
      id: '4',
      type: 'message',
      title: 'Nova Mensagem',
      message: 'Pedro Lima: "Professor, posso trocar o horário de amanhã?"',
      timestamp: '2024-01-14T16:20:00',
      isRead: false,
      isImportant: false,
      studentName: 'Pedro Lima'
    },
    {
      id: '5',
      type: 'achievement',
      title: 'Meta Alcançada',
      message: 'Carla Souza atingiu sua meta de 50kg no supino!',
      timestamp: '2024-01-14T15:10:00',
      isRead: true,
      isImportant: false,
      studentName: 'Carla Souza'
    },
    {
      id: '6',
      type: 'system',
      title: 'Atualização do Sistema',
      message: 'Nova versão disponível com melhorias de performance',
      timestamp: '2024-01-14T12:00:00',
      isRead: true,
      isImportant: false
    }
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'payment': return <DollarSign className="h-5 w-5 text-green-600" />;
      case 'message': return <MessageCircle className="h-5 w-5 text-blue-600" />;
      case 'appointment': return <Calendar className="h-5 w-5 text-purple-600" />;
      case 'achievement': return <Trophy className="h-5 w-5 text-yellow-600" />;
      case 'feedback': return <Star className="h-5 w-5 text-orange-600" />;
      case 'system': return <Settings className="h-5 w-5 text-gray-600" />;
      default: return <Bell className="h-5 w-5 text-blue-600" />;
    }
  };

  const getNotificationBgColor = (type: string) => {
    switch (type) {
      case 'payment': return 'bg-green-100';
      case 'message': return 'bg-blue-100';
      case 'appointment': return 'bg-purple-100';
      case 'achievement': return 'bg-yellow-100';
      case 'feedback': return 'bg-orange-100';
      case 'system': return 'bg-gray-100';
      default: return 'bg-blue-100';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return `há ${diffInMinutes} min`;
    } else if (diffInHours < 24) {
      return `há ${Math.floor(diffInHours)}h`;
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  const markAsRead = (notificationId: string) => {
    console.log('Marking notification as read:', notificationId);
  };

  const markAllAsRead = () => {
    console.log('Marking all notifications as read');
  };

  const deleteNotification = (notificationId: string) => {
    console.log('Deleting notification:', notificationId);
  };

  const getTabCount = (type: string) => {
    switch (type) {
      case 'all': return notifications.length;
      case 'unread': return notifications.filter(n => !n.isRead).length;
      case 'important': return notifications.filter(n => n.isImportant).length;
      case 'payments': return notifications.filter(n => n.type === 'payment').length;
      case 'messages': return notifications.filter(n => n.type === 'message').length;
      default: return 0;
    }
  };

  const getFilteredNotifications = () => {
    switch (selectedTab) {
      case 'unread': return notifications.filter(n => !n.isRead);
      case 'important': return notifications.filter(n => n.isImportant);
      case 'payments': return notifications.filter(n => n.type === 'payment');
      case 'messages': return notifications.filter(n => n.type === 'message');
      default: return notifications;
    }
  };

  const headerActions = [
    {
      id: 'mark-all-read',
      label: 'Marcar Todas Lidas',
      icon: CheckCircle,
      variant: 'outline' as const,
      onClick: markAllAsRead
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: Settings,
      variant: 'outline' as const,
      onClick: () => console.log('Opening notification settings...')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Notificações', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Centro de Notificações"
          subtitle="Acompanhe todas as atualizações importantes"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Resumo de Notificações */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <Bell className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{notifications.length}</p>
                      <p className="text-sm text-gray-600">Total</p>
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
                      <p className="text-2xl font-bold">{notifications.filter(n => !n.isRead).length}</p>
                      <p className="text-sm text-gray-600">Não Lidas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-full">
                      <Star className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{notifications.filter(n => n.isImportant).length}</p>
                      <p className="text-sm text-gray-600">Importantes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-full">
                      <Clock className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{notifications.filter(n => n.actionRequired).length}</p>
                      <p className="text-sm text-gray-600">Ação Necessária</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs de Filtros */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all" className="flex items-center gap-2">
                  Todas
                  {getTabCount('all') > 0 && (
                    <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
                      {getTabCount('all')}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="unread" className="flex items-center gap-2">
                  Não Lidas
                  {getTabCount('unread') > 0 && (
                    <Badge variant="destructive" className="ml-1 px-1.5 py-0.5 text-xs">
                      {getTabCount('unread')}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="important" className="flex items-center gap-2">
                  Importantes
                  {getTabCount('important') > 0 && (
                    <Badge variant="outline" className="ml-1 px-1.5 py-0.5 text-xs">
                      {getTabCount('important')}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="payments" className="flex items-center gap-2">
                  Pagamentos
                  {getTabCount('payments') > 0 && (
                    <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
                      {getTabCount('payments')}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="messages" className="flex items-center gap-2">
                  Mensagens
                  {getTabCount('messages') > 0 && (
                    <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
                      {getTabCount('messages')}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value={selectedTab} className="space-y-4">
                {getFilteredNotifications().length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma notificação</h3>
                      <p className="text-gray-600">Não há notificações para exibir nesta categoria.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {getFilteredNotifications().map(notification => (
                      <Card key={notification.id} className={`border transition-all hover:shadow-md ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className={`p-2 rounded-full ${getNotificationBgColor(notification.type)}`}>
                              {getNotificationIcon(notification.type)}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium text-gray-900">{notification.title}</h4>
                                  {notification.isImportant && (
                                    <Badge variant="destructive" className="text-xs">Importante</Badge>
                                  )}
                                  {notification.actionRequired && (
                                    <Badge variant="outline" className="text-xs">Ação Necessária</Badge>
                                  )}
                                  {!notification.isRead && (
                                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                                  )}
                                </div>
                                <span className="text-xs text-gray-500 flex-shrink-0">
                                  {formatTimestamp(notification.timestamp)}
                                </span>
                              </div>
                              
                              <p className="text-gray-700 mb-3">{notification.message}</p>
                              
                              {notification.studentName && (
                                <div className="flex items-center gap-2 mb-3">
                                  <Users className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm text-gray-600">{notification.studentName}</span>
                                </div>
                              )}
                              
                              {notification.amount && (
                                <div className="flex items-center gap-2 mb-3">
                                  <DollarSign className="h-4 w-4 text-green-600" />
                                  <span className="text-sm font-medium text-green-700">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(notification.amount)}
                                  </span>
                                </div>
                              )}
                              
                              {notification.rating && (
                                <div className="flex items-center gap-1 mb-3">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${i < notification.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                    />
                                  ))}
                                  <span className="text-sm text-gray-600 ml-1">({notification.rating}/5)</span>
                                </div>
                              )}
                              
                              <div className="flex items-center gap-2">
                                {!notification.isRead && (
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => markAsRead(notification.id)}
                                  >
                                    <Check className="h-4 w-4 mr-1" />
                                    Marcar como Lida
                                  </Button>
                                )}
                                
                                {notification.type === 'message' && (
                                  <Button variant="outline" size="sm">
                                    <MessageCircle className="h-4 w-4 mr-1" />
                                    Responder
                                  </Button>
                                )}
                                
                                {notification.type === 'appointment' && notification.actionRequired && (
                                  <Button variant="outline" size="sm">
                                    <Calendar className="h-4 w-4 mr-1" />
                                    Reagendar
                                  </Button>
                                )}
                                
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => deleteNotification(notification.id)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Configurações de Notificação */}
            <Card>
              <CardHeader>
                <CardTitle>Configurações de Notificação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Canais de Notificação</h4>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Notificações por Email</Label>
                        <p className="text-sm text-gray-600">Receba notificações no seu email</p>
                      </div>
                      <Switch
                        checked={settings.emailNotifications}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, emailNotifications: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Notificações Push</Label>
                        <p className="text-sm text-gray-600">Receba notificações no navegador</p>
                      </div>
                      <Switch
                        checked={settings.pushNotifications}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, pushNotifications: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Notificações por SMS</Label>
                        <p className="text-sm text-gray-600">Receba notificações por mensagem</p>
                      </div>
                      <Switch
                        checked={settings.smsNotifications}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, smsNotifications: checked }))}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">Tipos de Notificação</h4>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Alertas de Pagamento</Label>
                        <p className="text-sm text-gray-600">Pagamentos recebidos e pendentes</p>
                      </div>
                      <Switch
                        checked={settings.paymentAlerts}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, paymentAlerts: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Lembretes de Agendamento</Label>
                        <p className="text-sm text-gray-600">Treinos agendados e cancelamentos</p>
                      </div>
                      <Switch
                        checked={settings.appointmentReminders}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, appointmentReminders: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Novas Mensagens</Label>
                        <p className="text-sm text-gray-600">Mensagens dos alunos</p>
                      </div>
                      <Switch
                        checked={settings.newMessages}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, newMessages: checked }))}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Feedbacks e Avaliações</Label>
                        <p className="text-sm text-gray-600">Avaliações de treinos</p>
                      </div>
                      <Switch
                        checked={settings.feedbackNotifications}
                        onCheckedChange={(checked) => setSettings(prev => ({ ...prev, feedbackNotifications: checked }))}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default NotificationCenter;
