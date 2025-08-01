import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
  Trash2
} from 'lucide-react';

export function CommunicationSection() {
  const [activeTab, setActiveTab] = useState('messages');
  const [selectedConversation, setSelectedConversation] = useState(1);

  const conversations = [
    {
      id: 1,
      student: 'João Silva',
      lastMessage: 'Oi professor, tenho dúvida sobre o exercício...',
      timestamp: '10:30',
      unread: 2,
      avatar: 'JS'
    },
    {
      id: 2,
      student: 'Ana Costa',
      lastMessage: 'Obrigada pelo plano personalizado!',
      timestamp: 'Ontem',
      unread: 0,
      avatar: 'AC'
    },
    {
      id: 3,
      student: 'Carlos Mendes',
      lastMessage: 'Posso trocar o horário da sessão?',
      timestamp: '2 dias',
      unread: 1,
      avatar: 'CM'
    }
  ];

  const messages = [
    {
      id: 1,
      sender: 'student',
      content: 'Oi professor, tenho dúvida sobre o exercício de supino. Como posso melhorar minha postura?',
      timestamp: '10:25',
      status: 'read'
    },
    {
      id: 2,
      sender: 'trainer',
      content: 'Oi João! Vou te explicar os pontos principais: mantenha os ombros retraídos, peito empinado e os pés bem apoiados no chão.',
      timestamp: '10:28',
      status: 'read'
    },
    {
      id: 3,
      sender: 'student',
      content: 'Entendi! E sobre a respiração?',
      timestamp: '10:30',
      status: 'unread'
    }
  ];

  const notifications = [
    {
      id: 1,
      type: 'workout_reminder',
      title: 'Lembrete de Treino',
      message: 'João Silva tem treino agendado para hoje às 14:00',
      timestamp: '08:00',
      status: 'unread'
    },
    {
      id: 2,
      type: 'new_student',
      title: 'Novo Aluno',
      message: 'Maria Santos se cadastrou e aguarda aprovação',
      timestamp: 'Ontem',
      status: 'read'
    },
    {
      id: 3,
      type: 'payment',
      title: 'Pagamento Recebido',
      message: 'Ana Costa pagou a mensalidade de janeiro',
      timestamp: '2 dias',
      status: 'read'
    }
  ];

  const tabs = [
    { id: 'messages', label: 'Mensagens', icon: MessageCircle },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'templates', label: 'Templates', icon: Mail }
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'workout_reminder':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'new_student':
        return <Users className="w-5 h-5 text-green-500" />;
      case 'payment':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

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