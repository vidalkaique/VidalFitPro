import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  Bell, BellRing, Mail, MessageSquare, Calendar, 
  Trophy, Target, Activity, Clock, Settings,
  Check, Trash2, Search, AlertCircle, CheckCircle, Info
} from 'lucide-react';

interface Notification {
  id: number;
  type: 'workout_reminder' | 'appointment' | 'achievement' | 'message' | 'goal_progress' | 'system';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'unread' | 'read' | 'archived';
  actionRequired: boolean;
  createdAt: string;
  readAt?: string;
}

interface NotificationSystemProps {
  userId: number;
  userType: 'trainer' | 'student';
}

const NotificationSystem: React.FC<NotificationSystemProps> = ({ userId, userType }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [settings, setSettings] = useState({
    email: {
      workoutReminders: true,
      appointments: true,
      achievements: true,
      messages: true
    },
    push: {
      workoutReminders: true,
      appointments: true,
      achievements: true,
      messages: true
    },
    schedule: {
      quietHoursEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00'
    }
  });

  useEffect(() => {
    loadNotifications();
  }, []);

  const queryClient = useQueryClient();

  // Query para carregar notificações
  const {
    data: notifications = [],
    isLoading,
    error,
    refetch: refetchNotifications
  } = useQuery({
    queryKey: ['notifications', userId, filterType, filterPriority],
    queryFn: async () => {
      console.log('🔔 Carregando notificações do Supabase...');
      
      try {
        const response = await notificationService.getNotifications({
          userId,
          userType,
          type: filterType !== 'all' ? filterType : undefined,
          priority: filterPriority !== 'all' ? filterPriority : undefined,
          status: showArchived ? undefined : ['unread', 'read'],
          limit: 50,
          orderBy: 'createdAt:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar notificações');
        }
        
        console.log('✅ Notificações carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar notificações:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3,
    refetchInterval: 1000 * 30 // Auto-refresh a cada 30 segundos
  });

  // Mutation para marcar como lida
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      console.log('👁️ Marcando notificação como lida:', notificationId);
      
      const response = await notificationService.markAsRead(notificationId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao marcar como lida');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao marcar como lida:', error);
      toast.error(error.message || 'Erro ao marcar notificação como lida');
    }
  });

  // Mutation para arquivar notificação
  const archiveNotificationMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      console.log('🗄️ Arquivando notificação:', notificationId);
      
      const response = await notificationService.archiveNotification(notificationId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao arquivar notificação');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Notificação arquivada!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao arquivar notificação:', error);
      toast.error(error.message || 'Erro ao arquivar notificação');
    }
  });

  // Mutation para marcar todas como lidas
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      console.log('📧 Marcando todas as notificações como lidas...');
      
      const response = await notificationService.markAllAsRead(userId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao marcar todas como lidas');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Todas as notificações foram marcadas como lidas!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao marcar todas como lidas:', error);
      toast.error(error.message || 'Erro ao marcar todas como lidas');
    }
  });

  const handleMarkAsRead = async (notificationId: number) => {
    await markAsReadMutation.mutateAsync(notificationId);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsReadMutation.mutateAsync();
  };

  const handleArchiveNotification = async (notificationId: number) => {
    await archiveNotificationMutation.mutateAsync(notificationId);
  };

  const loadNotifications = async () => {
    try {
      const response = await notificationService.getNotifications({
        userId,
        userType,
        limit: 50,
        orderBy: 'createdAt:desc'
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao carregar notificações');
      }
      
      setNotifications(response.data || []);
    } catch (error) {
      console.error('❌ Erro ao carregar notificações:', error);
      toast.error('Erro ao carregar notificações');
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId: number) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === notificationId 
        ? { ...notif, status: 'read', readAt: new Date().toISOString() }
        : notif
    ));
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(notif => 
      notif.status === 'unread' 
        ? { ...notif, status: 'read', readAt: new Date().toISOString() }
        : notif
    ));
    toast.success('Todas marcadas como lidas');
  };

  const deleteNotification = async (notificationId: number) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
    toast.success('Notificação excluída');
  };

  const updateSettings = async () => {
    toast.success('Configurações atualizadas!');
    setIsSettingsOpen(false);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'workout_reminder': return <Activity className="w-5 h-5 text-blue-600" />;
      case 'appointment': return <Calendar className="w-5 h-5 text-green-600" />;
      case 'achievement': return <Trophy className="w-5 h-5 text-yellow-600" />;
      case 'message': return <MessageSquare className="w-5 h-5 text-purple-600" />;
      case 'goal_progress': return <Target className="w-5 h-5 text-orange-600" />;
      case 'system': return <Settings className="w-5 h-5 text-gray-600" />;
      default: return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500 bg-red-50';
      case 'high': return 'border-l-orange-500 bg-orange-50';
      case 'medium': return 'border-l-blue-500 bg-blue-50';
      case 'low': return 'border-l-gray-500 bg-gray-50';
      default: return 'border-l-gray-300';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent': return <Badge className="bg-red-100 text-red-800">Urgente</Badge>;
      case 'high': return <Badge className="bg-orange-100 text-orange-800">Alta</Badge>;
      case 'medium': return <Badge className="bg-blue-100 text-blue-800">Média</Badge>;
      case 'low': return <Badge className="bg-gray-100 text-gray-800">Baixa</Badge>;
      default: return <Badge variant="outline">-</Badge>;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return `${Math.floor(diffInHours * 60)}min atrás`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h atrás`;
    } else if (diffInHours < 48) {
      return 'Ontem';
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (activeTab !== 'all' && notif.status !== activeTab) return false;
    if (searchQuery && !notif.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !notif.message.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const unreadCount = notifications.filter(n => n.status === 'unread').length;
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && n.status === 'unread').length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando notificações..." />
      </div>
    );
  }

  if (error) {
    toast.error('Erro ao carregar notificações');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Bell className="w-6 h-6 mr-3" />
            Notificações
            {unreadCount > 0 && (
              <Badge className="ml-3 px-2 py-1">{unreadCount}</Badge>
            )}
          </h2>
          <p className="text-gray-600">Mantenha-se atualizado com suas atividades</p>
        </div>
        
        <div className="flex space-x-2">
          {unreadCount > 0 && (
            <Button 
              onClick={handleMarkAllAsRead}
              className="flex items-center"
              disabled={notifications.filter(n => n.status === 'unread').length === 0 || markAllAsReadMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              {markAllAsReadMutation.isPending ? 'Marcando...' : 'Marcar Todas como Lidas'}
            </Button>
          )}
          
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Configurações
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Configurações de Notificação</DialogTitle>
                <DialogDescription>
                  Personalize suas notificações
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Email Notifications */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Email
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Lembretes de Treino</Label>
                      <Switch
                        checked={settings.email.workoutReminders}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, workoutReminders: checked }
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Agendamentos</Label>
                      <Switch
                        checked={settings.email.appointments}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, appointments: checked }
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Conquistas</Label>
                      <Switch
                        checked={settings.email.achievements}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, achievements: checked }
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Push Notifications */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center">
                    <BellRing className="w-4 h-4 mr-2" />
                    Push
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Lembretes de Treino</Label>
                      <Switch
                        checked={settings.push.workoutReminders}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({
                            ...prev,
                            push: { ...prev.push, workoutReminders: checked }
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Mensagens</Label>
                      <Switch
                        checked={settings.push.messages}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({
                            ...prev,
                            push: { ...prev.push, messages: checked }
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Schedule */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    Horários
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Horário Silencioso</Label>
                      <Switch
                        checked={settings.schedule.quietHoursEnabled}
                        onCheckedChange={(checked) => 
                          setSettings(prev => ({
                            ...prev,
                            schedule: { ...prev.schedule, quietHoursEnabled: checked }
                          }))
                        }
                      />
                    </div>
                    
                    {settings.schedule.quietHoursEnabled && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Início</Label>
                          <input
                            type="time"
                            value={settings.schedule.quietHoursStart}
                            onChange={(e) => 
                              setSettings(prev => ({
                                ...prev,
                                schedule: { ...prev.schedule, quietHoursStart: e.target.value }
                              }))
                            }
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                          />
                        </div>
                        <div>
                          <Label>Fim</Label>
                          <input
                            type="time"
                            value={settings.schedule.quietHoursEnd}
                            onChange={(e) => 
                              setSettings(prev => ({
                                ...prev,
                                schedule: { ...prev.schedule, quietHoursEnd: e.target.value }
                              }))
                            }
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={updateSettings}>
                    Salvar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Priority Alerts */}
      {urgentCount > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-800 font-medium">
                {urgentCount} notificação{urgentCount > 1 ? 'ões' : ''} urgente{urgentCount > 1 ? 's' : ''}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar notificações..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">
            Todas ({notifications.length})
          </TabsTrigger>
          <TabsTrigger value="unread">
            Não Lidas ({unreadCount})
          </TabsTrigger>
          <TabsTrigger value="read">
            Lidas ({notifications.filter(n => n.status === 'read').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <ScrollArea className="h-[600px]">
            <div className="space-y-3">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notification) => (
                  <Card 
                    key={notification.id} 
                    className={`border-l-4 ${getPriorityColor(notification.priority)} ${
                      notification.status === 'unread' ? 'shadow-md' : ''
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <div className="mt-1">
                            {getTypeIcon(notification.type)}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className={`font-medium ${notification.status === 'unread' ? 'text-gray-900' : 'text-gray-700'}`}>
                                {notification.title}
                              </h4>
                              {getPriorityBadge(notification.priority)}
                              {notification.status === 'unread' && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                            </div>
                            
                            <p className="text-sm text-gray-600 mb-2">
                              {notification.message}
                            </p>
                            
                            <div className="text-xs text-gray-500">
                              {formatTime(notification.createdAt)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-1">
                          {notification.status === 'unread' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAsRead(notification.id)}
                              disabled={notification.status === 'read' || markAsReadMutation.isPending}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          )}
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleArchiveNotification(notification.id)}
                            disabled={archiveNotificationMutation.isPending}
                          >
                            <Archive className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Nenhuma notificação encontrada</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NotificationSystem;
