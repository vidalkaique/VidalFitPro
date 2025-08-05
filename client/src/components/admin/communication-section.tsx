import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messageService, notificationService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { 
  Plus, 
  Search, 
  Send, 
  MessageCircle, 
  Bell, 
  Mail,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Trash2,
  RefreshCw,
  MoreVertical
} from 'lucide-react';

export function CommunicationSection() {
  const [activeTab, setActiveTab] = useState('messages');
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  // Query para lista de conversas
  const {
    data: conversations = [],
    isLoading: conversationsLoading,
    error: conversationsError,
    refetch: refetchConversations
  } = useQuery({
    queryKey: ['conversations', searchTerm],
    queryFn: async () => {
      console.log('💬 Carregando conversas do Supabase...');
      
      try {
        const response = await messageService.getConversations({
          search: searchTerm || undefined,
          limit: 50
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar conversas');
        }
        
        console.log('✅ Conversas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar conversas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3,
    enabled: activeTab === 'messages'
  });

  // Query para mensagens da conversa selecionada
  const {
    data: messages = [],
    isLoading: messagesLoading,
    error: messagesError,
    refetch: refetchMessages
  } = useQuery({
    queryKey: ['messages', selectedConversation],
    queryFn: async () => {
      if (!selectedConversation) return [];
      
      console.log('📬 Carregando mensagens da conversa:', selectedConversation);
      
      try {
        const response = await messageService.getMessages(selectedConversation, {
          limit: 100,
          orderBy: 'createdAt:asc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar mensagens');
        }
        
        console.log('✅ Mensagens carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar mensagens:', error);
        throw error;
      }
    },
    staleTime: 1000 * 30, // 30 segundos (mensagens precisam estar atualizadas)
    retry: 3,
    enabled: !!selectedConversation && activeTab === 'messages'
  });

  // Query para notificações
  const {
    data: notifications = [],
    isLoading: notificationsLoading,
    error: notificationsError,
    refetch: refetchNotifications
  } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      console.log('🔔 Carregando notificações do Supabase...');
      
      try {
        const response = await notificationService.getNotifications({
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
    staleTime: 1000 * 60 * 1, // 1 minuto
    retry: 3,
    enabled: activeTab === 'notifications'
  });

  // Mutation para enviar mensagem
  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: number; content: string }) => {
      console.log('📤 Enviando mensagem...');
      
      const response = await messageService.sendMessage(conversationId, {
        content: content.trim(),
        type: 'text'
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao enviar mensagem');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setMessageText('');
      toast.success('Mensagem enviada!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao enviar mensagem:', error);
      toast.error(error.message || 'Erro ao enviar mensagem');
    }
  });

  // Mutation para marcar notificação como lida
  const markNotificationReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      const response = await notificationService.markAsRead(notificationId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao marcar notificação como lida');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao marcar notificação:', error);
      toast.error(error.message || 'Erro ao atualizar notificação');
    }
  });

  // Auto-selecionar primeira conversa se nenhuma estiver selecionada
  useEffect(() => {
    if (conversations.length > 0 && !selectedConversation) {
      setSelectedConversation(conversations[0].id);
    }
  }, [conversations, selectedConversation]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'workout_reminder':
        return <Clock className="w-4 h-4" />;
      case 'payment_due':
        return <AlertCircle className="w-4 h-4" />;
      case 'new_message':
        return <MessageCircle className="w-4 h-4" />;
      case 'goal_achieved':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Ontem';
    } else {
      return `${Math.floor(diffInHours / 24)} dias`;
    }
  };

  const filteredConversations = conversations.filter(conv => 
    !searchTerm || 
    conv.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if ((conversationsLoading && activeTab === 'messages') || 
      (notificationsLoading && activeTab === 'notifications')) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text={`Carregando ${activeTab === 'messages' ? 'mensagens' : 'notificações'}...`} />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Sistema de Comunicação</h3>
            <p className="text-gray-600">Chat em tempo real, notificações e templates de mensagem</p>
          </div>
          <Button className="bg-gradient-to-r from-primary to-secondary text-white hover:shadow-lg">
            <Plus className="w-4 h-4 mr-2" />
            Nova Mensagem
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                  {tab.id === 'notifications' && (
                    <Badge className="ml-2 bg-red-500 text-white">3</Badge>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                Conversas
              </CardTitle>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input placeholder="Buscar conversas..." className="pl-10" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                      selectedConversation === conversation.id ? 'bg-blue-50 border-l-4 border-l-primary' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                        {conversation.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {conversation.student}
                          </h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">{conversation.timestamp}</span>
                            {conversation.unread > 0 && (
                              <Badge className="bg-red-500 text-white text-xs">
                                {conversation.unread}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 truncate mt-1">
                          {conversation.lastMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2">
            <CardHeader className="border-b">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                  JS
                </div>
                <div>
                  <CardTitle className="text-lg">João Silva</CardTitle>
                  <p className="text-sm text-gray-500">Online agora</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Messages */}
              <div className="h-96 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'trainer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.sender === 'trainer'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-xs mt-1 ${
                        message.sender === 'trainer' ? 'text-blue-100' : 'text-gray-500'
                      }`}>
                        {message.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex items-end space-x-2">
                  <Textarea
                    placeholder="Digite sua mensagem..."
                    className="flex-1 resize-none"
                    rows={2}
                  />
                  <Button className="bg-primary text-white">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Notificações Recentes
                </span>
                <Button variant="outline" size="sm">
                  Marcar todas como lidas
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 rounded-lg border ${
                      notification.status === 'unread' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {notification.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          {notification.timestamp}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="w-5 h-5 mr-2" />
                Configurações de Notificação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Lembrete de Treinos</h4>
                    <p className="text-sm text-gray-600">Notificar sobre sessões agendadas</p>
                  </div>
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Novos Alunos</h4>
                    <p className="text-sm text-gray-600">Notificar sobre novos cadastros</p>
                  </div>
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Pagamentos</h4>
                    <p className="text-sm text-gray-600">Notificar sobre pagamentos recebidos</p>
                  </div>
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium">Mensagens</h4>
                    <p className="text-sm text-gray-600">Notificar sobre novas mensagens</p>
                  </div>
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'templates' && (
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Mail className="w-5 h-5 mr-2" />
                  Templates de Mensagem
                </span>
                <Button className="bg-primary text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Template
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Boas-vindas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Olá [NOME], seja bem-vindo(a) ao MFITpersonal! Estou muito animado para começar esta jornada fitness com você...
                    </p>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">Editar</Button>
                      <Button size="sm" variant="outline">Usar</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Lembrete de Treino</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Oi [NOME]! Não esqueça do seu treino hoje às [HORÁRIO]. Lembre-se de trazer sua toalha e garrafa d'água...
                    </p>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">Editar</Button>
                      <Button size="sm" variant="outline">Usar</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Parabéns por Meta</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Parabéns [NOME]! Você atingiu sua meta de [META]. Isso é resultado do seu empenho e dedicação...
                    </p>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">Editar</Button>
                      <Button size="sm" variant="outline">Usar</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Cobrança Pendente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Oi [NOME], sua mensalidade de [MÊS] vence em [DIAS] dias. Para manter seus treinos em dia...
                    </p>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">Editar</Button>
                      <Button size="sm" variant="outline">Usar</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}