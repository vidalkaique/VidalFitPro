import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  Users, 
  UserPlus, 
  Mail, 
  Check, 
  X, 
  Search,
  Filter,
  MoreVertical,
  MessageSquare,
  Calendar,
  TrendingUp,
  Clock
} from 'lucide-react';

interface Student {
  id: number;
  username: string;
  email: string;
  registrationStatus: 'pending' | 'active' | 'rejected';
  createdAt: string;
  lastActive?: string;
  progress?: {
    completedWorkouts: number;
    streak: number;
  };
}

interface InviteRequest {
  email: string;
  message?: string;
}

const StudentManagement: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [inviteData, setInviteData] = useState<InviteRequest>({ email: '', message: '' });

  // Carregar lista de alunos e solicitações pendentes
  useEffect(() => {
    loadStudentsData();
  }, [user]);

  const loadStudentsData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      console.log('📋 Carregando dados de alunos...');
      
      // Carregar alunos ativos
      const studentsResponse = await fetch(`/api/trainers/${user.id}/students`);
      if (studentsResponse.ok) {
        const studentsData = await studentsResponse.json();
        setStudents(studentsData.students || []);
      }

      // Carregar solicitações pendentes
      const pendingResponse = await fetch(`/api/trainers/${user.id}/pending-requests`);
      if (pendingResponse.ok) {
        const pendingData = await pendingResponse.json();
        setPendingRequests(pendingData.requests || []);
      }

      console.log('✅ Dados de alunos carregados');
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
      toast.error('Erro ao carregar lista de alunos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInviteStudent = async () => {
    if (!inviteData.email.trim()) {
      toast.error('Email é obrigatório');
      return;
    }

    try {
      console.log('📧 Enviando convite para:', inviteData.email);
      
      const response = await fetch('/api/trainers/invite-student', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainerId: user?.id,
          studentEmail: inviteData.email.trim(),
          message: inviteData.message.trim() || 'Convite para fazer parte do meu programa de treinamento!'
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao enviar convite');
      }

      const result = await response.json();
      console.log('✅ Convite enviado:', result);
      
      toast.success('Convite enviado com sucesso!');
      setIsInviteDialogOpen(false);
      setInviteData({ email: '', message: '' });
      
      // Recarregar dados
      loadStudentsData();
      
    } catch (error) {
      console.error('❌ Erro ao enviar convite:', error);
      toast.error('Erro ao enviar convite. Tente novamente.');
    }
  };

  const handleApproveRequest = async (studentId: number) => {
    try {
      console.log('✅ Aprovando solicitação do aluno:', studentId);
      
      const response = await fetch(`/api/trainers/approve-student/${studentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainerId: user?.id,
          status: 'active'
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao aprovar solicitação');
      }

      toast.success('Aluno aprovado com sucesso!');
      loadStudentsData();
      
    } catch (error) {
      console.error('❌ Erro ao aprovar aluno:', error);
      toast.error('Erro ao aprovar aluno');
    }
  };

  const handleRejectRequest = async (studentId: number) => {
    try {
      console.log('❌ Rejeitando solicitação do aluno:', studentId);
      
      const response = await fetch(`/api/trainers/reject-student/${studentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainerId: user?.id,
          status: 'rejected'
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao rejeitar solicitação');
      }

      toast.success('Solicitação rejeitada');
      loadStudentsData();
      
    } catch (error) {
      console.error('❌ Erro ao rejeitar solicitação:', error);
      toast.error('Erro ao processar solicitação');
    }
  };

  // Filtros
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || student.registrationStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">Ativo</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pendente</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejeitado</Badge>;
      default:
        return <Badge variant="outline">Desconhecido</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com ações */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestão de Alunos</h2>
          <p className="text-gray-600">
            {students.length} alunos ativos • {pendingRequests.length} solicitações pendentes
          </p>
        </div>
        
        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center">
              <UserPlus className="w-4 h-4 mr-2" />
              Convidar Aluno
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convidar Novo Aluno</DialogTitle>
              <DialogDescription>
                Envie um convite para que o aluno se conecte com você
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">Email do Aluno</label>
                <Input
                  id="email"
                  type="email"
                  placeholder="aluno@email.com"
                  value={inviteData.email}
                  onChange={(e) => setInviteData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium">Mensagem Personalizada (Opcional)</label>
                <Input
                  id="message"
                  placeholder="Gostaria de convidá-lo para fazer parte do meu programa..."
                  value={inviteData.message}
                  onChange={(e) => setInviteData(prev => ({ ...prev, message: e.target.value }))}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleInviteStudent}>
                  <Mail className="w-4 h-4 mr-2" />
                  Enviar Convite
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Solicitações Pendentes */}
      {pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Solicitações Pendentes ({pendingRequests.length})
            </CardTitle>
            <CardDescription>
              Alunos aguardando sua aprovação
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src="" />
                      <AvatarFallback>
                        {request.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{request.username}</p>
                      <p className="text-sm text-gray-500">{request.email}</p>
                      <p className="text-xs text-gray-400">
                        Solicitado em {formatDate(request.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleApproveRequest(request.id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Aprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRejectRequest(request.id)}
                    >
                      <X className="w-4 h-4 mr-1" />
                      Rejeitar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar alunos por nome ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="pending">Pendentes</SelectItem>
                <SelectItem value="rejected">Rejeitados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Alunos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Meus Alunos ({filteredStudents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'Nenhum aluno encontrado' : 'Nenhum aluno ainda'}
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm 
                  ? 'Tente ajustar os filtros de busca' 
                  : 'Comece convidando seus primeiros alunos'
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsInviteDialogOpen(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Convidar Primeiro Aluno
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage src="" />
                      <AvatarFallback>
                        {student.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{student.username}</p>
                        {getStatusBadge(student.registrationStatus)}
                      </div>
                      <p className="text-sm text-gray-500">{student.email}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <p className="text-xs text-gray-400">
                          Desde {formatDate(student.createdAt)}
                        </p>
                        {student.progress && (
                          <>
                            <span className="text-xs text-gray-300">•</span>
                            <p className="text-xs text-gray-500">
                              {student.progress.completedWorkouts} treinos • {student.progress.streak} dias seguidos
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline">
                      <MessageSquare className="w-4 h-4 mr-1" />
                      Chat
                    </Button>
                    <Button size="sm" variant="outline">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      Progresso
                    </Button>
                    <Button size="sm" variant="outline">
                      <Calendar className="w-4 h-4 mr-1" />
                      Treinos
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentManagement;
