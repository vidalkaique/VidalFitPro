import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formsService, formResponsesService } from '@/services/supabase-api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { 
  FileText, Plus, Edit, Trash2, Eye, ClipboardList,
  Heart, Activity, AlertTriangle, Users, Download, Search
} from 'lucide-react';

interface FormField {
  id: string;
  type: 'text' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
}

interface Form {
  id: number;
  title: string;
  description: string;
  category: 'health' | 'fitness' | 'nutrition' | 'evaluation';
  fields: FormField[];
  isActive: boolean;
  responseCount: number;
}

interface FormResponse {
  id: number;
  formId: number;
  formTitle: string;
  studentName: string;
  responses: Record<string, any>;
  submittedAt: string;
  status: 'completed' | 'partial' | 'reviewed';
  notes?: string;
}

interface FormsAnamnesisProps {
  userId: number;
  userType: 'trainer' | 'student';
}

const FormsAnamnesis: React.FC<FormsAnamnesisProps> = ({ userId, userType }) => {
  const [forms, setForms] = useState<Form[]>([]);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [activeTab, setActiveTab] = useState('forms');
  const [isFormBuilderOpen, setIsFormBuilderOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formBuilder, setFormBuilder] = useState({
    title: '',
    description: '',
    category: 'health',
    fields: [] as FormField[]
  });

  const queryClient = useQueryClient();

  // Query para carregar formulários
  const {
    data: forms = [],
    isLoading: isLoadingForms,
    error: formsError,
    refetch: refetchForms
  } = useQuery({
    queryKey: ['forms', userId, userType],
    queryFn: async () => {
      console.log('📝 Carregando formulários do Supabase...');
      
      try {
        const response = await formsService.getForms({
          createdBy: userType === 'personal_trainer' ? userId : undefined,
          category: activeTab !== 'all' ? activeTab : undefined,
          status: 'active',
          limit: 50,
          orderBy: 'createdAt:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar formulários');
        }
        
        console.log('✅ Formulários carregados:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar formulários:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Query para carregar respostas
  const {
    data: responses = [],
    isLoading: isLoadingResponses,
    error: responsesError,
    refetch: refetchResponses
  } = useQuery({
    queryKey: ['form-responses', userId, userType],
    queryFn: async () => {
      console.log('📊 Carregando respostas do Supabase...');
      
      try {
        const response = await formResponsesService.getFormResponses({
          userId,
          userType,
          limit: 100,
          orderBy: 'submittedAt:desc'
        });
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar respostas');
        }
        
        console.log('✅ Respostas carregadas:', response.data?.length);
        return response.data || [];
      } catch (error) {
        console.error('❌ Erro ao carregar respostas:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    retry: 3
  });

  // Mutation para criar formulário
  const createFormMutation = useMutation({
    mutationFn: async (formData: Omit<Form, 'id' | 'responseCount'>) => {
      console.log('📝 Criando novo formulário:', formData.title);
      
      const response = await formsService.createForm({
        ...formData,
        createdBy: userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao criar formulário');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forms'] });
      toast.success('Formulário criado com sucesso!');
      setIsFormBuilderOpen(false);
      setFormBuilder({
        title: '',
        description: '',
        category: 'health',
        fields: []
      });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao criar formulário:', error);
      toast.error(error.message || 'Erro ao criar formulário');
    }
  });

  // Mutation para submeter resposta
  const submitResponseMutation = useMutation({
    mutationFn: async (responseData: Omit<FormResponse, 'id'>) => {
      console.log('📝 Enviando resposta do formulário:', responseData.formId);
      
      const response = await formResponsesService.createFormResponse({
        ...responseData,
        submittedAt: new Date().toISOString()
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao enviar resposta');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-responses'] });
      queryClient.invalidateQueries({ queryKey: ['forms'] });
      toast.success('Resposta enviada com sucesso!');
      setIsFormBuilderOpen(false);
      setFormBuilder({
        title: '',
        description: '',
        category: 'health',
        fields: []
      });
    },
    onError: (error: any) => {
      console.error('❌ Erro ao enviar resposta:', error);
      toast.error(error.message || 'Erro ao enviar resposta');
    }
  });

  // Mutation para atualizar status do formulário
  const toggleFormStatusMutation = useMutation({
    mutationFn: async ({ formId, isActive }: { formId: number; isActive: boolean }) => {
      console.log('🔄 Atualizando status do formulário:', formId, isActive);
      
      const response = await formsService.updateFormStatus(formId, isActive);
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao atualizar status');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forms'] });
      toast.success('Status atualizado!');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao atualizar status:', error);
      toast.error(error.message || 'Erro ao atualizar status');
    }
  });

  const handleCreateForm = () => {
    if (!formBuilder.title || formBuilder.fields.length === 0) {
      toast.error('Título e pelo menos um campo são obrigatórios');
      return;
    }

    createFormMutation.mutate(formBuilder);
  };

  const addField = () => {
    const newField: FormField = {
      id: `field_${Date.now()}`,
      type: 'text',
      label: '',
      required: false
    };
    
    setFormBuilder(prev => ({
      ...prev,
      fields: [...prev.fields, newField]
    }));
  };

  const updateField = (fieldId: string, updates: Partial<FormField>) => {
    setFormBuilder(prev => ({
      ...prev,
      fields: prev.fields.map(field =>
        field.id === fieldId ? { ...field, ...updates } : field
      )
    }));
  };

  const removeField = (fieldId: string) => {
    setFormBuilder(prev => ({
      ...prev,
      fields: prev.fields.filter(field => field.id !== fieldId)
    }));
  };

  const handleToggleFormStatus = (formId: number, isActive: boolean) => {
    toggleFormStatusMutation.mutate({ formId, isActive: !isActive });
  };

  const resetFormBuilder = () => {
    setFormBuilder({
      title: '',
      description: '',
      category: 'health',
      fields: []
    });
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'health':
        return <Badge className="bg-red-100 text-red-800"><Heart className="w-3 h-3 mr-1" />Saúde</Badge>;
      case 'fitness':
        return <Badge className="bg-blue-100 text-blue-800"><Activity className="w-3 h-3 mr-1" />Fitness</Badge>;
      case 'nutrition':
        return <Badge className="bg-green-100 text-green-800">🍎 Nutrição</Badge>;
      case 'evaluation':
        return <Badge className="bg-purple-100 text-purple-800">📊 Avaliação</Badge>;
      default:
        return <Badge variant="outline">{category}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completo</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800">Parcial</Badge>;
      case 'reviewed':
        return <Badge className="bg-blue-100 text-blue-800">Revisado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredForms = forms.filter(form =>
    form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    form.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredResponses = responses.filter(response =>
    response.formTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    response.studentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isLoading = isLoadingForms || isLoadingResponses;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSpinner text="Carregando sistema de formulários..." />
      </div>
    );
  }

  if (formsError || responsesError) {
    toast.error('Erro ao carregar dados dos formulários');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <ClipboardList className="w-6 h-6 mr-3 text-blue-500" />
              Formulários & Anamnese
            </h2>
            <p className="text-gray-600">Crie e gerencie formulários personalizados</p>
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            
            {userType === 'personal_trainer' && (
              <Dialog open={isFormBuilderOpen} onOpenChange={setIsFormBuilderOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Formulário
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Criar Novo Formulário</DialogTitle>
                    <DialogDescription>Configure um formulário personalizado</DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Título do Formulário</Label>
                        <Input
                          placeholder="Ex: Anamnese Inicial"
                          value={formBuilder.title}
                          onChange={(e) => setFormBuilder(prev => ({ ...prev, title: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Categoria</Label>
                        <Select value={formBuilder.category} onValueChange={(value) => 
                          setFormBuilder(prev => ({ ...prev, category: value }))
                        }>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="health">Saúde</SelectItem>
                            <SelectItem value="fitness">Fitness</SelectItem>
                            <SelectItem value="nutrition">Nutrição</SelectItem>
                            <SelectItem value="evaluation">Avaliação</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Textarea
                        placeholder="Descrição do formulário..."
                        value={formBuilder.description}
                        onChange={(e) => setFormBuilder(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <Label className="text-lg">Campos do Formulário</Label>
                        <Button variant="outline" size="sm" onClick={addField}>
                          <Plus className="w-4 h-4 mr-2" />
                          Adicionar Campo
                        </Button>
                      </div>

                      <ScrollArea className="h-64 border rounded-lg p-4">
                        <div className="space-y-4">
                          {formBuilder.fields.map((field, index) => (
                            <Card key={field.id} className="p-4">
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="font-medium">Campo {index + 1}</span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeField(field.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-2">
                                    <Label>Tipo</Label>
                                    <Select 
                                      value={field.type} 
                                      onValueChange={(value) => updateField(field.id, { type: value as any })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="text">Texto</SelectItem>
                                        <SelectItem value="textarea">Texto Longo</SelectItem>
                                        <SelectItem value="number">Número</SelectItem>
                                        <SelectItem value="select">Seleção</SelectItem>
                                        <SelectItem value="radio">Múltipla Escolha</SelectItem>
                                        <SelectItem value="checkbox">Checkbox</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label>Rótulo</Label>
                                    <Input
                                      placeholder="Ex: Nome completo"
                                      value={field.label}
                                      onChange={(e) => updateField(field.id, { label: e.target.value })}
                                    />
                                  </div>
                                </div>

                                {(field.type === 'select' || field.type === 'radio' || field.type === 'checkbox') && (
                                  <div className="space-y-2">
                                    <Label>Opções (uma por linha)</Label>
                                    <Textarea
                                      placeholder="Opção 1&#10;Opção 2&#10;Opção 3"
                                      value={field.options?.join('\n') || ''}
                                      onChange={(e) => updateField(field.id, { 
                                        options: e.target.value.split('\n').filter(opt => opt.trim() !== '')
                                      })}
                                    />
                                  </div>
                                )}

                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    checked={field.required}
                                    onCheckedChange={(checked) => updateField(field.id, { required: !!checked })}
                                  />
                                  <Label>Campo obrigatório</Label>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsFormBuilderOpen(false)}>
                        Cancelar
                      </Button>
                      <Button 
                        onClick={handleCreateForm}
                        disabled={createFormMutation.isPending}
                      >
                        {createFormMutation.isPending ? 'Criando...' : 'Criar Formulário'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar formulários ou respostas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500">Total Formulários</p>
                  <p className="text-xl font-bold">{forms.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">Ativos</p>
                  <p className="text-xl font-bold">{forms.filter(f => f.isActive).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-sm text-gray-500">Respostas</p>
                  <p className="text-xl font-bold">{responses.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-sm text-gray-500">Pendentes</p>
                  <p className="text-xl font-bold">{responses.filter(r => r.status !== 'reviewed').length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="forms">Formulários ({forms.length})</TabsTrigger>
          <TabsTrigger value="responses">Respostas ({responses.length})</TabsTrigger>
        </TabsList>

        {/* Forms Tab */}
        <TabsContent value="forms" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredForms.map((form) => (
              <Card key={form.id} className={!form.isActive ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="space-y-2">
                    <CardTitle className="text-lg">{form.title}</CardTitle>
                    <CardDescription>{form.description}</CardDescription>
                    <div className="flex items-center space-x-2">
                      {getCategoryBadge(form.category)}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Campos</p>
                        <p className="font-medium">{form.fields.length}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Respostas</p>
                        <p className="font-medium">{form.responseCount}</p>
                      </div>
                    </div>

                    {userType === 'personal_trainer' && (
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          Ver
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4 mr-1" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleFormStatus(form.id, form.isActive)}
                          disabled={toggleFormStatusMutation.isPending}
                        >
                          {form.isActive ? 'Desativar' : 'Ativar'}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Responses Tab */}
        <TabsContent value="responses" className="space-y-4">
          {filteredResponses.map((response) => (
            <Card key={response.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h3 className="font-semibold">{response.formTitle}</h3>
                    <p className="text-sm text-gray-600">Por: {response.studentName}</p>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(response.status)}
                      <span className="text-xs text-gray-500">
                        {new Date(response.submittedAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      Ver Respostas
                    </Button>
                  </div>
                </div>
                
                {response.notes && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Observações:</strong> {response.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FormsAnamnesis;
