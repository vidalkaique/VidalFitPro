import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { 
  Calendar as CalendarIcon, Clock, Plus, Edit, Trash2, 
  CheckCircle, XCircle, AlertCircle, Users, MapPin,
  Bell, Video, MessageSquare, Filter
} from 'lucide-react';

interface Appointment {
  id: number;
  clientId: number;
  clientName: string;
  type: 'workout' | 'assessment' | 'consultation' | 'planning';
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  location: 'gym' | 'online' | 'outdoor' | 'home';
  notes?: string;
}

interface AppointmentSystemProps {
  userType: 'trainer' | 'student';
  userId: number;
}

const AppointmentSystem: React.FC<AppointmentSystemProps> = ({ userType, userId }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState('calendar');
  const [isNewAppointmentOpen, setIsNewAppointmentOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Form states
  const [newAppointment, setNewAppointment] = useState({
    clientId: '',
    type: 'workout',
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    duration: 60,
    location: 'gym',
    notes: ''
  });

  const queryClient = useQueryClient();

  // Query para carregar agendamentos
  const {
    data: appointments = [],
    isLoading,
    error,
    refetch: refetchAppointments
  } = useQuery({
    queryKey: ['appointments', userId, selectedDate, filterStatus],
    queryFn: async () => {
      console.log('📅 Carregando agendamentos do Supabase...');
      
      try {
        const response = await appointmentsService.getAppointments({
          userId,
          userType,
          date: selectedDate,
          status: filterStatus !== 'all' ? filterStatus : undefined,
          limit: 50,
          orderBy: 'date:asc,startTime:asc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar agendamentos');
        }
        
        console.log('✅ Agendamentos carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar agendamentos:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutos
    retry: 3,
    refetchInterval: 1000 * 60 // Auto-refresh a cada minuto
  });

  // Mutation para criar agendamento
  const createAppointmentMutation = useMutation({
    mutationFn: async (appointmentData: Omit<Appointment, 'id'>) => {
      console.log('🎆 Criando novo agendamento:', appointmentData.title);
      
      const response = await appointmentsService.createAppointment({
        ...appointmentData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao criar agendamento');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Agendamento criado com sucesso!');
      setIsNewAppointmentOpen(false);
      resetNewAppointmentForm();
    },
    onError: (error: any) => {
      console.error('❌ Erro ao criar agendamento:', error);
      toast.error(error.message || 'Erro ao criar agendamento');
    }
  });

  // Mutation para atualizar status do agendamento
  const updateAppointmentStatusMutation = useMutation({
    mutationFn: async ({ appointmentId, status }: { appointmentId: number; status: Appointment['status'] }) => {
      console.log('🔄 Atualizando status do agendamento:', appointmentId, status);
      
      const response = await appointmentsService.updateAppointmentStatus(appointmentId, status);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao atualizar status');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Status atualizado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao atualizar status:', error);
      toast.error(error.message || 'Erro ao atualizar status');
    }
  });

  // Mutation para cancelar agendamento
  const cancelAppointmentMutation = useMutation({
    mutationFn: async (appointmentId: number) => {
      console.log('❌ Cancelando agendamento:', appointmentId);
      
      const response = await appointmentsService.cancelAppointment(appointmentId);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao cancelar agendamento');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Agendamento cancelado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao cancelar agendamento:', error);
      toast.error(error.message || 'Erro ao cancelar agendamento');
    }
  });

  const handleCreateAppointment = () => {
    if (!newAppointment.clientName || !newAppointment.date || !newAppointment.startTime) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const appointmentData = {
      ...newAppointment,
      clientId: Date.now(), // Será substituído por seleção real de cliente
      endTime: calculateEndTime(newAppointment.startTime, newAppointment.duration),
      status: 'scheduled' as const
    };

    createAppointmentMutation.mutate(appointmentData);
  };

  const handleUpdateAppointmentStatus = (id: number, status: Appointment['status']) => {
    updateAppointmentStatusMutation.mutate({ appointmentId: id, status });
  };

  const calculateEndTime = (startTime: string, duration: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes + duration);
    return date.toTimeString().slice(0, 5);
  };

  const resetNewAppointmentForm = () => {
    setNewAppointment({
      clientId: '',
      type: 'workout',
      title: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      duration: 60,
      location: 'gym',
      notes: ''
    });
  };





  const createAppointment = async () => {
    if (!newAppointment.title || !newAppointment.clientId) {
      toast.error('Título e cliente são obrigatórios');
      return;
    }

    try {
      const appointment: Appointment = {
        id: Date.now(),
        clientId: parseInt(newAppointment.clientId),
        clientName: 'Cliente Teste',
        type: newAppointment.type as any,
        title: newAppointment.title,
        description: newAppointment.description,
        date: newAppointment.date,
        startTime: newAppointment.startTime,
        endTime: calculateEndTime(newAppointment.startTime, newAppointment.duration),
        duration: newAppointment.duration,
        status: 'scheduled',
        location: newAppointment.location as any,
        notes: newAppointment.notes
      };

      setAppointments(prev => [...prev, appointment]);
      setIsNewAppointmentOpen(false);
      resetNewAppointmentForm();
      toast.success('Agendamento criado com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao criar agendamento:', error);
      toast.error('Erro ao criar agendamento');
    }
  };

  const updateStatus = async (id: number, status: string) => {
    setAppointments(prev => prev.map(apt => 
      apt.id === id ? { ...apt, status: status as any } : apt
    ));
    toast.success('Status atualizado!');
  };

  const deleteAppointment = async (id: number) => {
    setAppointments(prev => prev.filter(apt => apt.id !== id));
    toast.success('Agendamento excluído!');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'workout': return <Users className="w-4 h-4 text-blue-600" />;
      case 'assessment': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'consultation': return <MessageSquare className="w-4 h-4 text-purple-600" />;
      default: return <CalendarIcon className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'workout': return <Badge className="bg-blue-100 text-blue-800">Treino</Badge>;
      case 'assessment': return <Badge className="bg-green-100 text-green-800">Avaliação</Badge>;
      case 'consultation': return <Badge className="bg-purple-100 text-purple-800">Consulta</Badge>;
      default: return <Badge variant="outline">Outro</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled': return <Badge variant="outline" className="text-blue-600">Agendado</Badge>;
      case 'confirmed': return <Badge className="bg-green-100 text-green-800">Confirmado</Badge>;
      case 'completed': return <Badge className="bg-gray-100 text-gray-800">Concluído</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-800">Cancelado</Badge>;
      default: return <Badge variant="outline">Desconhecido</Badge>;
    }
  };

  const getLocationIcon = (location: string) => {
    switch (location) {
      case 'online': return <Video className="w-4 h-4 text-green-600" />;
      default: return <MapPin className="w-4 h-4 text-blue-600" />;
    }
  };

  const filteredAppointments = appointments.filter(apt => 
    filterStatus === 'all' || apt.status === filterStatus
  );

  const todayAppointments = appointments.filter(apt => 
    apt.date === new Date().toISOString().split('T')[0]
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando sistema de agendamentos..." />
      </div>
    );
  }

  if (error) {
    toast.error('Erro ao carregar agendamentos');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sistema de Agendamentos</h2>
          <p className="text-gray-600">Gerencie consultas, treinos e avaliações</p>
        </div>
        <div className="flex space-x-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="scheduled">Agendados</SelectItem>
              <SelectItem value="confirmed">Confirmados</SelectItem>
              <SelectItem value="completed">Concluídos</SelectItem>
            </SelectContent>
          </Select>
          
          {userType === 'personal_trainer' && (
            <Dialog open={isNewAppointmentOpen} onOpenChange={setIsNewAppointmentOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Agendamento
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Novo Agendamento</DialogTitle>
                  <DialogDescription>Criar agendamento para cliente</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Cliente</Label>
                      <Select value={newAppointment.clientId} onValueChange={(value) => 
                        setNewAppointment(prev => ({ ...prev, clientId: value }))
                      }>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Maria Silva</SelectItem>
                          <SelectItem value="2">João Santos</SelectItem>
                          <SelectItem value="3">Ana Costa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tipo</Label>
                      <Select value={newAppointment.type} onValueChange={(value) => 
                        setNewAppointment(prev => ({ ...prev, type: value }))
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="workout">Treino</SelectItem>
                          <SelectItem value="assessment">Avaliação</SelectItem>
                          <SelectItem value="consultation">Consulta</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Título</Label>
                    <Input
                      placeholder="Ex: Treino de Força"
                      value={newAppointment.title}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Data</Label>
                      <Input
                        type="date"
                        value={newAppointment.date}
                        onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Horário</Label>
                      <Input
                        type="time"
                        value={newAppointment.startTime}
                        onChange={(e) => setNewAppointment(prev => ({ ...prev, startTime: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Duração</Label>
                      <Select value={newAppointment.duration.toString()} onValueChange={(value) => 
                        setNewAppointment(prev => ({ ...prev, duration: parseInt(value) }))
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">30 min</SelectItem>
                          <SelectItem value="60">60 min</SelectItem>
                          <SelectItem value="90">90 min</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Local</Label>
                    <Select value={newAppointment.location} onValueChange={(value) => 
                      setNewAppointment(prev => ({ ...prev, location: value }))
                    }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gym">Academia</SelectItem>
                        <SelectItem value="online">Online</SelectItem>
                        <SelectItem value="outdoor">Ao ar livre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsNewAppointmentOpen(false)}>
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleCreateAppointment}
                      disabled={createAppointmentMutation.isPending}
                    >
                      {createAppointmentMutation.isPending ? 'Criando...' : 'Criar Agendamento'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Hoje</p>
                <p className="text-2xl font-bold">{todayAppointments.length}</p>
              </div>
              <CalendarIcon className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-2xl font-bold">{appointments.length}</p>
              </div>
              <Clock className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Confirmados</p>
                <p className="text-2xl font-bold">
                  {appointments.filter(a => a.status === 'confirmed').length}
                </p>
              </div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pendentes</p>
                <p className="text-2xl font-bold">
                  {appointments.filter(a => a.status === 'scheduled').length}
                </p>
              </div>
              <AlertCircle className="w-5 h-5 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="calendar">Calendário</TabsTrigger>
          <TabsTrigger value="list">Lista</TabsTrigger>
        </TabsList>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Calendário</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle>
                    Agendamentos - {selectedDate.toLocaleDateString('pt-BR')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {appointments
                      .filter(apt => apt.date === selectedDate.toISOString().split('T')[0])
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))
                      .map((appointment) => (
                        <div key={appointment.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              {getTypeIcon(appointment.type)}
                              <div>
                                <h4 className="font-medium">{appointment.title}</h4>
                                <p className="text-sm text-gray-500">{appointment.clientName}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getTypeBadge(appointment.type)}
                              {getStatusBadge(appointment.status)}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{appointment.startTime} - {appointment.endTime}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              {getLocationIcon(appointment.location)}
                              <span className="capitalize">{appointment.location}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className="w-4 h-4" />
                              <span>{appointment.duration}min</span>
                            </div>
                          </div>

                          {appointment.description && (
                            <p className="text-sm text-gray-600 mt-3 pt-3 border-t">
                              {appointment.description}
                            </p>
                          )}

                          <div className="flex justify-end space-x-2 mt-4">
                            {userType === 'personal_trainer' && appointment.status === 'scheduled' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleUpdateAppointmentStatus(appointment.id, 'confirmed')}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                            )}
                            
                            <Button size="sm" variant="outline">
                              <Edit className="w-4 h-4 mr-1" />
                              Editar
                            </Button>
                            
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleUpdateAppointmentStatus(appointment.id, 'cancelled')}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                    {appointments.filter(apt => apt.date === selectedDate.toISOString().split('T')[0]).length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Nenhum agendamento para esta data</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* List Tab */}
        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>Todos os Agendamentos</CardTitle>
              <CardDescription>Lista completa de agendamentos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredAppointments.map((appointment) => (
                  <div key={appointment.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getTypeIcon(appointment.type)}
                        <div>
                          <h4 className="font-medium">{appointment.title}</h4>
                          <p className="text-sm text-gray-500">
                            {appointment.clientName} • {new Date(appointment.date).toLocaleDateString('pt-BR')} • {appointment.startTime}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getTypeBadge(appointment.type)}
                        {getStatusBadge(appointment.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AppointmentSystem;
