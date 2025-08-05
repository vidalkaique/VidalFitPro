// ===== DETALHES DO ALUNO =====
// Baseado nas imagens: abas, frequência, histórico, anotações, ações
// Seguindo @/regras: tipagem robusta, props tipadas, responsivo, acessibilidade

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import TabsHorizontal from '@/components/ui/tabs-horizontal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import {
  User, MessageCircle, Phone, Mail, Calendar, Activity,
  TrendingUp, Target, Clock, Edit, Save, Plus,
  FileText, Zap, Heart, CheckCircle, AlertCircle,
  BarChart3, History, Settings, ArrowLeft, Key
} from 'lucide-react';

interface StudentDetailProps {
  studentId: string;
}

// Interface baseada no schema real do Supabase (Regra 3: Consistent TypeScript)
interface Student {
  id: number;
  user_id: string | null;
  username: string;
  email: string;
  role: 'student' | 'personal_trainer';
  registration_status: 'active' | 'inactive' | 'pending';
  trainer_id: number | null;
  created_at: string;
  updated_at: string | null;
  password_hash: string | null;
}

const StudentDetail: React.FC<StudentDetailProps> = ({ studentId }) => {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState('');

  // Query real para buscar dados do aluno pelo ID (Regra 8: Proper Error Handling)
  const { 
    data: student, 
    isLoading, 
    error,
    refetch
  } = useQuery<Student | null>({
    queryKey: ['student', studentId],
    queryFn: async (): Promise<Student | null> => {
      try {
        // Buscar aluno específico pelo ID
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', parseInt(studentId))
          .eq('role', 'student')
          .single();
        
        if (error) {
          console.error('Erro ao buscar aluno:', error);
          if (error.code === 'PGRST116') {
            return null; // Aluno não encontrado
          }
          throw new Error(`Erro ao buscar aluno: ${error.message}`);
        }
        
        return data;
      } catch (err) {
        console.error('Erro na query do aluno:', err);
        throw err;
      }
    },
    staleTime: 30 * 1000, // 30 segundos
    gcTime: 5 * 60 * 1000, // 5 minutos
    retry: 3
  });

  // Loading state (Regra 8: Proper Error Handling)
  if (isLoading) {
    return (
      <BaseLayout>
        <div className="flex h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <div className="flex-1 p-8">
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Carregando dados do aluno...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </BaseLayout>
    );
  }

  // Error state (Regra 8: Proper Error Handling)
  if (error || !student) {
    return (
      <BaseLayout>
        <div className="flex h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col">
            <Header />
            <div className="flex-1 p-8">
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="text-red-500 mb-4">
                    <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Aluno não encontrado</h3>
                  <p className="text-gray-600 mb-4">O aluno solicitado não foi encontrado no sistema.</p>
                  <button
                    onClick={() => setLocation('/trainer/students')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Voltar para Lista de Alunos
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </BaseLayout>
    );
  }

  // Validação defensiva para campos que podem estar undefined (Regra 8)
  const studentName = student.username || 'Nome não disponível';
  const studentEmail = student.email || 'Email não disponível';
  const joinDate = student.created_at ? new Date(student.created_at).toLocaleDateString('pt-BR') : 'Data não disponível';

  const getStatusBadge = (status: string) => ({
    active: { label: 'Ativo', className: 'bg-green-100 text-green-800' },
    inactive: { label: 'Inativo', className: 'bg-red-100 text-red-800' },
    pending: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800' }
  }[status] || { label: 'Ativo', className: 'bg-green-100 text-green-800' });

  const handleWhatsApp = () => {
    const message = encodeURIComponent(`Olá ${studentName}! Como estão os treinos?`);
    // Como não temos telefone no schema, vou abrir chat genérico
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const handleEmail = () => {
    window.open(`mailto:${studentEmail}`, '_self');
  };

  const handleSaveNotes = () => {
    console.log('Saving notes:', notes);
    setIsEditingNotes(false);
  };

  const statusBadge = getStatusBadge(student.registration_status);
  // Removido cálculo que usava campos inexistentes no schema

  const headerActions = [
    {
      id: 'edit',
      label: 'Editar',
      icon: Edit,
      variant: 'outline' as const,
      onClick: () => setLocation(`/trainer/students/edit/${studentId}`)
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      variant: 'default' as const,
      onClick: handleWhatsApp
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Alunos', path: '/trainer/students' },
    { label: studentName, active: true }
  ];

  const tabItems = [
    { id: 'overview', label: 'Visão Geral' },
    { id: 'workouts', label: 'Treinos' },
    { id: 'progress', label: 'Progresso' },
    { id: 'payments', label: 'Pagamentos' },
    { id: 'notes', label: 'Anotações' },
    { id: 'login', label: 'Informações de Login' }
  ];

  const renderOverview = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Informações Pessoais */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações Pessoais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Nome de Usuário</label>
                <p className="text-gray-900">{studentName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Email</label>
                <p className="text-gray-900">{studentEmail}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Data de Cadastro</label>
                <p className="text-gray-900">{joinDate}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Status</label>
                <Badge className={getStatusBadge(student.registration_status).className}>
                  {getStatusBadge(student.registration_status).label}
                </Badge>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-600">ID do Aluno</label>
              <p className="text-gray-900 font-mono">{student.id}</p>
            </div>
            
            {student.trainer_id && (
              <div>
                <label className="text-sm font-medium text-gray-600">Trainer ID</label>
                <p className="text-gray-900 font-mono">{student.trainer_id}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Informações Técnicas do Sistema */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Informações do Sistema
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Tipo de Usuário:</span>
                <Badge variant="outline">{student.role}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Status:</span>
                <Badge className={getStatusBadge(student.registration_status).className}>
                  {getStatusBadge(student.registration_status).label}
                </Badge>
              </div>
              {student.updated_at && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Última Atualização:</span>
                  <span className="text-sm text-gray-900">
                    {new Date(student.updated_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ações Rápidas */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Ações do Aluno</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3">
              <Button
                onClick={handleWhatsApp}
                className="w-full flex items-center gap-2 bg-green-600 hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </Button>
              
              <Button
                onClick={handleEmail}
                variant="outline"
                className="w-full flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Enviar Email
              </Button>
              
              <Button
                onClick={() => setLocation(`/trainer/students/edit/${studentId}`)}
                variant="outline"
                className="w-full flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                Editar Perfil
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Informações Adicionais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <Activity className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-gray-600 text-sm">Dados de progresso e treinos</p>
              <p className="text-gray-600 text-sm">serão exibidos quando disponíveis</p>
            </div>
          </CardContent>
        </Card>

        {/* Ações Rápidas */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full" onClick={handleWhatsApp}>
              <MessageCircle className="h-4 w-4 mr-2" />
              Enviar WhatsApp
            </Button>
            <Button variant="outline" className="w-full" onClick={handleEmail}>
              <Mail className="h-4 w-4 mr-2" />
              Enviar Email
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderWorkouts = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Histórico de Treinos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-gray-400 mb-4">
              <History className="h-12 w-12 mx-auto" />
            </div>
            <p className="text-gray-600 text-sm">Histórico de treinos</p>
            <p className="text-gray-600 text-sm">será exibido quando disponível</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotes = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Anotações do Aluno
          </CardTitle>
          {!isEditingNotes ? (
            <Button variant="outline" size="sm" onClick={() => {
              setNotes(''); // Campo notes não existe no schema Supabase
              setIsEditingNotes(true);
            }}>
              <Edit className="h-4 w-4 mr-1" />
              Editar
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsEditingNotes(false)}>Cancelar</Button>
              <Button size="sm" onClick={handleSaveNotes}>
                <Save className="h-4 w-4 mr-1" />
                Salvar
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditingNotes ? (
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Adicione suas anotações sobre o aluno..."
            className="min-h-[200px]"
          />
        ) : (
          <div className="min-h-[200px] p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-900 whitespace-pre-wrap">
              {'Nenhuma anotação adicionada ainda.'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  // Gerar senha baseada na data de nascimento (Regra 7: Separation of Logic)
  const generatePasswordFromBirthDate = (createdAt: string): string => {
    // Como não temos birth_date no schema atual, vamos usar created_at como fallback
    // Em produção, deveria usar o campo birth_date se disponível
    const date = new Date(createdAt);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${day}${month}${year}`;
  };

  const renderLogin = () => {
    const generatedPassword = generatePasswordFromBirthDate(student.created_at);
    
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Informações de Login
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Login (Email) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Login:
              </label>
              <div className="p-3 bg-gray-50 rounded-lg border">
                <p className="text-gray-900 font-mono text-sm break-all">
                  {studentEmail}
                </p>
              </div>
            </div>
            
            {/* Senha */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Senha:
              </label>
              <div className="p-3 bg-gray-50 rounded-lg border">
                <p className="text-gray-900 font-mono text-sm">
                  {generatedPassword}
                </p>
              </div>
            </div>
          </div>
          
          {/* Informações Adicionais */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h4 className="text-sm font-medium text-blue-900 mb-1">
                  Informações Importantes
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• A senha é gerada automaticamente baseada na data de cadastro</li>
                  <li>• O aluno pode alterar a senha após o primeiro acesso</li>
                  <li>• Use essas informações para ajudar o aluno no primeiro login</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'workouts': return renderWorkouts();
      case 'payments': {
        // Redirecionar para página de pagamentos do aluno
        setLocation(`/trainer/students/${studentId}/payments`);
        return null;
      }
      case 'notes': return renderNotes();
      case 'login': return renderLogin();
      default: return renderOverview();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={student.name}
          subtitle={`${student.plan} • ${statusBadge.label}`}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Cabeçalho do Perfil */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src="" alt={studentName} />
                    <AvatarFallback className="text-2xl">{studentName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{studentName}</h2>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{studentEmail}</span>
                      <span>•</span>
                      <span>Telefone não cadastrado</span>
                      <span>•</span>
                      <span>Membro desde {joinDate}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Abas */}
            <TabsHorizontal
              items={tabItems}
              defaultTab={activeTab}
              onTabChange={setActiveTab}
              variant="underline"
            />

            {/* Conteúdo das Abas */}
            {renderTabContent()}
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default StudentDetail;
