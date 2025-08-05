import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService, conversationsService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { 
  MessageSquare, Send, Search, Plus, Paperclip, 
  Image, FileText, Calendar, Clock, Check,
  CheckCheck, MoreVertical, Phone, Video,
  Archive, Trash2, Star, Reply, Forward
} from 'lucide-react';

interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  senderType: 'trainer' | 'student';
  content: string;
  timestamp: string;
  read: boolean;
  messageType: 'text' | 'image' | 'file' | 'workout' | 'appointment';
  attachments?: {
    type: 'image' | 'file' | 'workout' | 'appointment';
    url?: string;
    name?: string;
    size?: number;
  }[];
}

interface Conversation {
  id: number;
  participantId: number;
  participantName: string;
  participantType: 'trainer' | 'student';
  participantAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: 'online' | 'offline' | 'away';
  isPinned: boolean;
}

interface MessagesChat {
  userType: 'trainer' | 'student';
  userId: number;
}

const MessagesChat: React.FC<MessagesChat> = ({ userType, userId }) => {
  const [activeConversation, setActiveConversation] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();





  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Query para carregar conversas
  const {
    data: conversations = [],
    isLoading: isLoadingConversations,
    error: conversationsError
  } = useQuery({
    queryKey: ['user-conversations', userId, userType],
    queryFn: async () => {
      console.log('💬 Carregando conversas do Supabase...');
      
      try {
        const response = await conversationsService.getUserConversations({
          userId,
          userType,
          limit: 50,
          orderBy: 'lastMessageTime:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar conversas');
        }
        
        console.log('✅ Conversas carregadas:', response.data?.length);
        
        // Auto-selecionar primeira conversa se houver
        if (response.data && response.data.length > 0 && !activeConversation) {
          setActiveConversation(response.data[0].id);
        }
        
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar conversas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3
  });

  // Query para carregar mensagens da conversa ativa
  const {
    data: messages = [],
    isLoading: isLoadingMessages,
    error: messagesError
  } = useQuery({
    queryKey: ['conversation-messages', activeConversation],
    queryFn: async () => {
      if (!activeConversation) return [];
      
      console.log('📝 Carregando mensagens do Supabase...');
      
      try {
        const response = await messagesService.getConversationMessages({
          conversationId: activeConversation,
          limit: 100,
          orderBy: 'timestamp:asc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar mensagens');
        }
        
        console.log('✅ Mensagens carregadas:', response.data?.length);
        
        // Auto-marcar mensagens como lidas
        if (response.data && response.data.length > 0) {
          markMessagesAsReadMutation.mutate(activeConversation);
        }
        
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar mensagens:', error);
        throw error;
      }
    },
    enabled: !!activeConversation,
    staleTime: 1000 * 30, // 30 segundos
    retry: 3
  });

  // Mutation para marcar mensagens como lidas
  const markMessagesAsReadMutation = useMutation({
    mutationFn: async (conversationId: number) => {
      console.log('👁️ Marcando mensagens como lidas:', conversationId);
      
      const response = await messagesService.markMessagesAsRead({
        conversationId,
        userId
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao marcar mensagens como lidas');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-conversations'] });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao marcar mensagens como lidas:', error);
    }
  });

  // Mutation para enviar mensagem
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { content: string; messageType?: 'text' | 'image' | 'file' | 'workout' | 'appointment' }) => {
      if (!activeConversation) {
        throw new Error('Nenhuma conversa ativa');
      }
      
      console.log('📤 Enviando mensagem via Supabase:', messageData.content);
      
      const response = await messagesService.sendMessage({
        conversationId: activeConversation,
        senderId: userId,
        senderType: userType,
        content: messageData.content.trim(),
        messageType: messageData.messageType || 'text',
        timestamp: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao enviar mensagem');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversation-messages', activeConversation] });
      queryClient.invalidateQueries({ queryKey: ['user-conversations'] });
      setNewMessage('');
      toast.success('Mensagem enviada!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao enviar mensagem:', error);
      toast.error(error.message || 'Erro ao enviar mensagem');
    }
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeConversation) return;
    
    sendMessageMutation.mutate({ 
      content: newMessage,
      messageType: 'text'
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else if (diffInHours < 48) {
      return 'Ontem';
    } else {
      return date.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit' 
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isLoading = isLoadingConversations || isLoadingMessages;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando sistema de mensagens..." />
      </div>
    );
  }

  if (conversationsError || messagesError) {
    toast.error('Erro ao carregar mensagens');
  }

  return (
    <div className="flex h-[700px] border rounded-lg overflow-hidden">
      {/* Sidebar - Lista de Conversas */}
      <div className="w-1/3 border-r flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Mensagens</h3>
            <Dialog open={isNewChatOpen} onOpenChange={setIsNewChatOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Conversa</DialogTitle>
                  <DialogDescription>
                    Iniciar uma nova conversa
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input placeholder="Buscar contato..." />
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Selecione um contato para iniciar</p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar conversas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Lista de Conversas */}
        <ScrollArea className="flex-1">
          <div className="space-y-1 p-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => setActiveConversation(conversation.id)}
                className={`p-3 rounded-lg cursor-pointer transition-colors relative ${
                  activeConversation === conversation.id 
                    ? 'bg-blue-50 border border-blue-200' 
                    : 'hover:bg-gray-50'
                }`}
              >
                {conversation.isPinned && (
                  <Star className="w-3 h-3 absolute top-2 right-2 text-yellow-500 fill-current" />
                )}
                
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={conversation.participantAvatar} />
                      <AvatarFallback>
                        {conversation.participantName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(conversation.status)}`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm truncate">
                        {conversation.participantName}
                      </p>
                      <span className="text-xs text-gray-500">
                        {formatTime(conversation.lastMessageTime)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {conversation.lastMessage}
                    </p>
                  </div>
                </div>
                
                {conversation.unreadCount > 0 && (
                  <Badge className="absolute top-2 right-8 px-2 py-0 text-xs">
                    {conversation.unreadCount}
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={conversations.find(c => c.id === activeConversation)?.participantAvatar} />
                      <AvatarFallback>
                        {conversations.find(c => c.id === activeConversation)?.participantName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(conversations.find(c => c.id === activeConversation)?.status || 'offline')}`} />
                  </div>
                  <div>
                    <p className="font-medium">
                      {conversations.find(c => c.id === activeConversation)?.participantName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {conversations.find(c => c.id === activeConversation)?.status === 'online' ? 'Online' : 
                       conversations.find(c => c.id === activeConversation)?.status === 'away' ? 'Ausente' : 'Offline'}
                    </p>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button size="sm" variant="ghost">
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Video className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.senderType === userType ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${message.senderType === userType ? 'order-2' : ''}`}>
                      <div className={`rounded-lg p-3 ${
                        message.senderType === userType 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        {message.messageType === 'text' && (
                          <p className="text-sm">{message.content}</p>
                        )}
                        
                        {message.messageType === 'image' && message.attachments && (
                          <div>
                            <p className="text-sm mb-2">{message.content}</p>
                            {message.attachments.map((attachment, index) => (
                              <div key={index} className="bg-white/10 rounded p-2">
                                <div className="flex items-center space-x-2">
                                  <Image className="w-4 h-4" />
                                  <span className="text-xs">{attachment.name}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className={`flex items-center space-x-1 mt-1 text-xs text-gray-500 ${
                        message.senderType === userType ? 'justify-end' : 'justify-start'
                      }`}>
                        <span>{formatTime(message.timestamp)}</span>
                        {message.senderType === userType && (
                          message.read ? 
                            <CheckCheck className="w-3 h-3 text-blue-500" /> : 
                            <Check className="w-3 h-3" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t">
              <div className="flex items-end space-x-2">
                <Button size="sm" variant="ghost">
                  <Paperclip className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Image className="w-4 h-4" />
                </Button>
                <div className="flex-1">
                  <Textarea
                    placeholder="Digite sua mensagem..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    rows={1}
                    className="min-h-[40px] max-h-[120px] resize-none"
                  />
                </div>
                <Button 
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  size="sm"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Selecione uma conversa para começar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesChat;
