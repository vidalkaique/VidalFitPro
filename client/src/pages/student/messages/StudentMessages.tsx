// ===== CHAT/MENSAGENS DO ALUNO =====
// Baseado nas imagens: conversa com trainer, envio de mensagens, anexos
// Seguindo @/regras: tipagem robusta, componente focado, responsivo

import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/auth-context';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Send, Paperclip, Image, Smile, MoreHorizontal, Phone,
  Video, Info, Clock, CheckCheck, Check, Camera
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'student' | 'personal_trainer';
  content: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file';
  attachments?: {
    url: string;
    name: string;
    type: string;
    size: number;
  }[];
}

interface Conversation {
  id: string;
  trainerName: string;
  trainerAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline: boolean;
}

const StudentMessages: React.FC = () => {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string>('1');
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock data - em produção virá da API
  const conversations: Conversation[] = [
    {
      id: '1',
      trainerName: 'Carlos Silva',
      lastMessage: 'Ótimo treino hoje! Continue assim.',
      lastMessageTime: '2024-01-15T16:30:00',
      unreadCount: 2,
      isOnline: true
    }
  ];

  const messages: Message[] = [
    {
      id: '1',
      sender: 'trainer',
      content: 'Olá! Como está se sentindo após o treino de ontem?',
      timestamp: '2024-01-15T14:30:00',
      status: 'read',
      type: 'text'
    },
    {
      id: '2',
      sender: 'student',
      content: 'Oi Carlos! Estou me sentindo bem, apenas uma leve dor muscular nas pernas.',
      timestamp: '2024-01-15T14:35:00',
      status: 'read',
      type: 'text'
    },
    {
      id: '3',
      sender: 'trainer',
      content: 'Perfeito! Essa dor é normal após um treino intenso. Vou ajustar o próximo treino.',
      timestamp: '2024-01-15T14:40:00',
      status: 'read',
      type: 'text'
    },
    {
      id: '4',
      sender: 'student',
      content: 'Obrigado! Posso trocar o horário de amanhã para às 17h?',
      timestamp: '2024-01-15T15:00:00',
      status: 'read',
      type: 'text'
    },
    {
      id: '5',
      sender: 'trainer',
      content: 'Claro! Já alterei na agenda. Ótimo treino hoje! Continue assim.',
      timestamp: '2024-01-15T16:30:00',
      status: 'delivered',
      type: 'text'
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

  const formatLastMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);

    if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)}min`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h`;
    } else {
      return date.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit' 
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <Check className="h-3 w-3 text-gray-400" />;
      case 'delivered': return <CheckCheck className="h-3 w-3 text-gray-400" />;
      case 'read': return <CheckCheck className="h-3 w-3 text-blue-500" />;
      default: return null;
    }
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      console.log('Sending message:', newMessage);
      // Aqui seria a lógica para enviar a mensagem
      setNewMessage('');
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const selectedConv = conversations.find(c => c.id === selectedConversation);
  const trainerInitials = selectedConv?.trainerName.split(' ').map(n => n[0]).join('') || 'T';

  const headerActions = [
    {
      id: 'call',
      label: 'Ligar',
      icon: Phone,
      variant: 'outline' as const,
      onClick: () => console.log('Starting call...')
    },
    {
      id: 'video',
      label: 'Videochamada',
      icon: Video,
      variant: 'outline' as const,
      onClick: () => console.log('Starting video call...')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Mensagens', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Mensagens"
          subtitle={selectedConv ? `Conversa com ${selectedConv.trainerName}` : 'Suas conversas'}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-hidden" padding="none">
          <div className="flex h-full">
            {/* Conversations List */}
            <div className="w-80 border-r border-gray-200 bg-white">
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-lg">Conversas</h2>
              </div>
              
              <div className="overflow-y-auto">
                {conversations.map(conversation => (
                  <div
                    key={conversation.id}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedConversation === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => setSelectedConversation(conversation.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
                            {conversation.trainerName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {conversation.isOnline && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-medium text-gray-900 truncate">
                            {conversation.trainerName}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {formatLastMessageTime(conversation.lastMessageTime)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 truncate">
                            {conversation.lastMessage}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <Badge variant="destructive" className="text-xs px-1.5 py-0.5">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
              {selectedConv ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200 bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
                              {trainerInitials}
                            </AvatarFallback>
                          </Avatar>
                          {selectedConv.isOnline && (
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{selectedConv.trainerName}</h3>
                          <p className="text-sm text-green-600">
                            {selectedConv.isOnline ? 'Online' : 'Offline'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Video className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Info className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map(message => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'student' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md ${message.sender === 'student' ? 'order-2' : 'order-1'}`}>
                          <div
                            className={`px-4 py-2 rounded-lg ${
                              message.sender === 'student'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                          </div>
                          <div className={`flex items-center gap-1 mt-1 ${
                            message.sender === 'student' ? 'justify-end' : 'justify-start'
                          }`}>
                            <span className="text-xs text-gray-500">
                              {formatTime(message.timestamp)}
                            </span>
                            {message.sender === 'student' && getStatusIcon(message.status)}
                          </div>
                        </div>
                        
                        {message.sender === 'trainer' && (
                          <Avatar className="h-8 w-8 order-1 mr-2">
                            <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                              {trainerInitials}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    ))}
                    
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                              {trainerInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="bg-gray-100 rounded-lg px-4 py-2">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Button variant="ghost" size="sm" onClick={handleFileUpload}>
                            <Paperclip className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Camera className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Image className="h-4 w-4" />
                          </Button>
                        </div>
                        <Textarea
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Digite sua mensagem..."
                          className="min-h-[80px] resize-none"
                        />
                      </div>
                      <Button 
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="mb-2"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      multiple
                      onChange={(e) => console.log('Files selected:', e.target.files)}
                    />
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Send className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Selecione uma conversa
                    </h3>
                    <p className="text-gray-600">
                      Escolha uma conversa para começar a trocar mensagens
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default StudentMessages;
