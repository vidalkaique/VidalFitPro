// ===== GESTÃO DE ALUNOS - INTEGRAÇÃO REAL SUPABASE =====
// Seguindo @/regras: dados reais do Supabase, tipagem robusta, tratamento de erro
// Regra 7: Separation of Logic and Presentation - dados separados da apresentação
// Regra 8: Proper Error Handling - tratamento robusto de erros de API

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import FilterChips from '@/components/ui/filter-chips';
import TabsHorizontal from '@/components/ui/tabs-horizontal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  Users,
  Plus,
  Search,
  Filter,
  Download,
  MessageSquare,
  Phone,
  Mail,
  Calendar,
  TrendingUp,
  Clock,
  MoreHorizontal,
  UserPlus,
  Settings,
  Eye,
  Edit,
  Trash2,
  Link2,
  Check,
  X
} from 'lucide-react';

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

interface FilterOption {
  id: string;
  label: string;
  value: string;
  count?: number;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
}

const StudentsList: React.FC = () => {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('all');

  // React Query para buscar alunos reais do Supabase (Regra 5: Efficient State Management)
  const { 
    data: students = [], 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['students'],
    queryFn: async (): Promise<Student[]> => {
      try {
        // Buscar estudantes da tabela users onde role = 'student'
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('role', 'student')
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error('Erro ao buscar alunos:', error);
          throw new Error(`Erro ao buscar alunos: ${error.message}`);
        }
        
        return data || [];
      } catch (err) {
        console.error('Erro na query de alunos:', err);
        throw err;
      }
    },
    staleTime: 30 * 1000, // 30 segundos
    gcTime: 5 * 60 * 1000, // 5 minutos
    retry: 3
  });

  // Cálculos baseados em dados reais do Supabase (Regra 7: Separation of Logic)
  const activeCount = students.filter(s => s.registration_status === 'active').length;
  const inactiveCount = students.filter(s => s.registration_status === 'inactive').length;
  const pendingCount = students.filter(s => s.registration_status === 'pending').length;
  
  const filterOptions: FilterOption[] = [
    { id: 'active', label: 'Ativos', value: 'active', count: activeCount, color: 'green' },
    { id: 'inactive', label: 'Inativos', value: 'inactive', count: inactiveCount, color: 'red' },
    { id: 'pending', label: 'Pendentes', value: 'pending', count: pendingCount, color: 'yellow' }
  ];

  const tabItems = [
    { id: 'all', label: 'Todos os Alunos', badge: students.length },
    { id: 'active', label: 'Ativos', badge: activeCount },
    { id: 'pending', label: 'Pendentes', badge: pendingCount },
    { id: 'reports', label: 'Relatórios' }
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      active: { label: 'Ativo', variant: 'default' as const, className: 'bg-green-100 text-green-800' },
      inactive: { label: 'Inativo', variant: 'secondary' as const, className: 'bg-red-100 text-red-800' },
      pending: { label: 'Pendente', variant: 'outline' as const, className: 'bg-yellow-100 text-yellow-800' }
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getInitials = (username: string) => {
    return username.split('_').map(n => n[0]).join('').toUpperCase();
  };

  // Loading state (Regra 8: Proper Error Handling)
  if (isLoading) {
    return (
      <BaseLayout>
        <Sidebar />
        <div className="flex-1">
          <Header 
            title="Alunos" 
            breadcrumb={[
              { label: 'Início', href: '/trainer/dashboard' },
              { label: 'Alunos', href: '/trainer/students' }
            ]}
          />
          <div className="p-6">
            <div className="flex items-center justify-center min-h-96">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
                <p className="text-gray-600">Carregando alunos...</p>
              </div>
            </div>
          </div>
        </div>
      </BaseLayout>
    );
  }

  // Error state (Regra 8: Proper Error Handling)
  if (error) {
    return (
      <BaseLayout>
        <Sidebar />
        <div className="flex-1">
          <Header 
            title="Alunos" 
            breadcrumb={[
              { label: 'Início', href: '/trainer/dashboard' },
              { label: 'Alunos', href: '/trainer/students' }
            ]}
          />
          <div className="p-6">
            <Alert className="border-red-200 bg-red-50 max-w-2xl mx-auto">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                Erro ao carregar lista de alunos: {error.message}
                <br />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => refetch()}
                  className="mt-2 text-red-600 border-red-200 hover:bg-red-100"
                >
                  Tentar novamente
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </BaseLayout>
    );
  }

  const handleAddStudent = () => {
    setLocation('/trainer/students/add');
  };

  const handleSignupLink = () => {
    setLocation('/trainer/signup-link');
  };

  const handleViewStudent = (studentId: string) => {
    setLocation(`/trainer/students/${studentId}`);
  };

  const handleWhatsApp = (email: string, username: string) => {
    const message = encodeURIComponent(`Olá ${username}! Como estão os treinos?`);
    // Como não temos telefone no schema, vou abrir chat genérico
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const handleEmail = (email: string) => {
    window.open(`mailto:${email}`, '_self');
  };

  // Aprovar aluno pendente (Regra 8: Proper Error Handling)
  const handleApproveStudent = async (studentId: number, studentName: string) => {
    try {
      // Atualizar status do aluno para 'active'
      const { error } = await supabase
        .from('users')
        .update({ registration_status: 'active' })
        .eq('id', studentId);
      
      if (error) {
        console.error('Erro ao aprovar aluno:', error);
        throw new Error(`Erro ao aprovar aluno: ${error.message}`);
      }
      
      // Atualizar lista após aprovação
      refetch();
      
      // Feedback ao usuário
      console.log(`✅ Aluno ${studentName} aprovado com sucesso`);
    } catch (err) {
      console.error('Erro ao aprovar aluno:', err);
      alert('Erro ao aprovar aluno. Tente novamente.');
    }
  };

  // Excluir pedido de aluno pendente (Regra 8: Proper Error Handling)
  const handleRejectStudent = async (studentId: number, studentName: string) => {
    console.log('🔍 INICIANDO EXCLUSÃO:', { studentId, studentName, tipo: typeof studentId });
    
    if (!confirm(`Tem certeza que deseja excluir o pedido de ${studentName}?`)) {
      console.log('❌ Exclusão cancelada pelo usuário');
      return;
    }
    
    try {
      console.log('🗑️ Executando DELETE no Supabase...');
      
      // Remover aluno da base de dados
      const { data, error, count } = await supabase
        .from('users')
        .delete()
        .eq('id', studentId)
        .select(); // Adicionar select para ver o que foi deletado
      
      console.log('📊 RESULTADO DO DELETE:', { data, error, count });
      
      if (error) {
        console.error('❌ Erro do Supabase ao excluir pedido:', error);
        throw new Error(`Erro ao excluir pedido: ${error.message}`);
      }
      
      // Verificar se realmente deletou algo
      if (!data || data.length === 0) {
        console.warn('⚠️ ATENÇÃO: DELETE executou sem erro, mas nenhum registro foi afetado!');
        console.log('🔍 Possíveis causas: RLS, registro não existe, ou filtro não encontrou match');
        alert('Aviso: O pedido pode não ter sido excluído. Verifique se ainda aparece na lista.');
      } else {
        console.log('✅ Registro deletado com sucesso:', data);
      }
      
      console.log('🔄 Atualizando lista com refetch()...');
      // Atualizar lista após exclusão
      await refetch();
      
      // Feedback ao usuário
      console.log(`❌ Pedido de ${studentName} excluído com sucesso`);
    } catch (err) {
      console.error('💥 ERRO CAPTURADO na exclusão:', err);
      alert('Erro ao excluir pedido. Tente novamente.');
    }
  };

  const headerActions = [
    {
      id: 'add-student',
      label: 'Adicionar Aluno',
      icon: UserPlus,
      variant: 'default' as const,
      onClick: handleAddStudent
    },
    {
      id: 'signup-link',
      label: 'Link de Cadastro',
      icon: Link2,
      variant: 'outline' as const,
      onClick: handleSignupLink
    },
    {
      id: 'export',
      label: 'Exportar',
      icon: Download,
      variant: 'outline' as const,
      onClick: () => console.log('Export')
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: Settings,
      variant: 'ghost' as const,
      onClick: () => console.log('Settings')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Alunos', active: true }
  ];

  // Filtros e busca com validação defensiva (Regra 8: Proper Error Handling)
  const filteredStudents = students.filter(student => {
    // Validação defensiva para evitar crash em campos undefined
    const username = student.username || '';
    const email = student.email || '';
    const status = student.registration_status || 'pending';
    
    const matchesSearch = username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'active' && status === 'active') ||
                      (activeTab === 'pending' && status === 'pending') ||
                      (activeTab === 'inactive' && status === 'inactive');
    
    return matchesSearch && matchesTab;
  });

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          title="Gestão de Alunos"
          subtitle={`${students.length} alunos cadastrados`}
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={true}
          searchPlaceholder="Buscar alunos..."
          onSearchChange={setSearchTerm}
          searchValue={searchTerm}
          badge={students.filter(s => s.status === 'active').length.toString()}
          badgeVariant="success"
        />
        
        {/* Conteúdo */}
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

            {/* Cards de Estatísticas Rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total de Alunos</p>
                      <p className="text-2xl font-bold text-gray-900">{students.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Ativos</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {activeCount}
                      </p>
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
                      <p className="text-sm text-gray-600">Pendentes</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {pendingCount}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Calendar className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Inativos</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {inactiveCount}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lista de Alunos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Lista de Alunos ({filteredStudents.length})</span>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Ordenar
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-200">
                  {filteredStudents.map((student) => {
                    const statusBadge = getStatusBadge(student.registration_status);
                    const joinDate = new Date(student.created_at).toLocaleDateString('pt-BR');
                    
                    return (
                      <div key={student.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          {/* Info do Aluno */}
                          <div className="flex items-center gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
                                {getInitials(student.username)}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900">{student.username}</h3>
                                <Badge className={statusBadge.className}>
                                  {statusBadge.label}
                                </Badge>
                              </div>
                              
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span>{student.email}</span>
                                <span>•</span>
                                <span>Cadastrado em {joinDate}</span>
                              </div>
                              
                              <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                                <span>ID: {student.id}</span>
                                {student.trainer_id && (
                                  <>
                                    <span>•</span>
                                    <span>Trainer ID: {student.trainer_id}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Ações */}
                          <div className="flex items-center gap-2">
                            {/* Botões específicos para alunos PENDENTES */}
                            {student.registration_status === 'pending' ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleApproveStudent(student.id, student.username)}
                                  className="text-green-600 border-green-300 hover:bg-green-50 hover:border-green-400"
                                  aria-label={`Aceitar aluno ${student.username}`}
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Aceitar Aluno
                                </Button>
                                
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRejectStudent(student.id, student.username)}
                                  className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
                                  aria-label={`Excluir pedido de ${student.username}`}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Excluir Pedido
                                </Button>
                              </>
                            ) : (
                              /* Botões padrão para alunos ATIVOS/INATIVOS */
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleWhatsApp(student.email, student.username)}
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                  aria-label={`WhatsApp para ${student.username}`}
                                >
                                  <MessageSquare className="h-4 w-4" />
                                </Button>
                                
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEmail(student.email)}
                                  className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                                  aria-label={`Email para ${student.username}`}
                                >
                                  <Mail className="h-4 w-4" />
                                </Button>
                                
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewStudent(student.id.toString())}
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                  aria-label={`Ver perfil de ${student.username}`}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-gray-600 hover:text-gray-700 hover:bg-gray-50"
                                  aria-label={`Mais opções para ${student.username}`}
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Estado Vazio */}
            {filteredStudents.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhum aluno encontrado
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm 
                      ? `Não encontramos alunos com "${searchTerm}"`
                      : 'Comece adicionando seu primeiro aluno'
                    }
                  </p>
                  <Button onClick={handleAddStudent}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Adicionar Primeiro Aluno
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

export default StudentsList;
