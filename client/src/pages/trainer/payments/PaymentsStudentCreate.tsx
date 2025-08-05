// ===== CRIAÇÃO DE FATURA - LAYOUT MFITPERSONAL =====
// Seguindo @/regras: layout idêntico à imagem, tipagem robusta, tratamento de erro
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { invoicesService } from '@/services/supabase-api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Interface para props do componente (Regra 3: Consistent TypeScript)
interface PaymentsStudentCreateProps {
  studentId: string;
}

// Interface para dados do aluno (Regra 3: Consistent TypeScript)
interface Student {
  id: number;
  username: string;
  email: string;
}

// Interface para dados da fatura (Regra 3: Consistent TypeScript)
interface InvoiceFormData {
  valor: string;
  aluno: string;
  dataVencimento: string;
  descricao: string;
  status: 'Em aberto' | 'Marcar fatura como paga';
}

const PaymentsStudentCreate: React.FC<PaymentsStudentCreateProps> = ({ studentId }) => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Estados do formulário (Regra 6: Proper Use of React Hooks)
  const [formData, setFormData] = useState<InvoiceFormData>({
    valor: '',
    aluno: '',
    dataVencimento: '',
    descricao: '',
    status: 'Em aberto'
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Query para buscar dados do aluno (Regra 8: Proper Error Handling)
  const { 
    data: student, 
    isLoading: isLoadingStudent,
    error: studentError
  } = useQuery<Student | null>({
    queryKey: ['student', studentId],
    queryFn: async (): Promise<Student | null> => {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('id, username, email')
          .eq('id', parseInt(studentId))
          .eq('role', 'student')
          .single();
        
        if (error) {
          console.error('Erro ao buscar aluno:', error);
          if (error.code === 'PGRST116') {
            return null;
          }
          throw new Error(`Erro ao buscar aluno: ${error.message}`);
        }
        
        return data;
      } catch (err) {
        console.error('Erro na query do aluno:', err);
        throw err;
      }
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 3
  });

  // Preencher campo aluno quando dados carregarem
  React.useEffect(() => {
    if (student && !formData.aluno) {
      setFormData(prev => ({
        ...prev,
        aluno: student.username
      }));
    }
  }, [student, formData.aluno]);

  // Função para atualizar campos do formulário (Regra 6: Proper Use of React Hooks)
  const handleInputChange = (field: keyof InvoiceFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Função para formatar valor monetário (Regra 7: Separation of Logic)
  const handleValorChange = (value: string) => {
    // Remover caracteres não numéricos exceto vírgula e ponto
    const numericValue = value.replace(/[^\d.,]/g, '');
    handleInputChange('valor', numericValue);
  };

  // Função para formatar data (Regra 7: Separation of Logic)
  const handleDataChange = (value: string) => {
    // Aplicar máscara dd/mm/aaaa
    const cleanValue = value.replace(/\D/g, '');
    let maskedValue = cleanValue;
    
    if (cleanValue.length >= 2) {
      maskedValue = cleanValue.slice(0, 2) + '/' + cleanValue.slice(2);
    }
    if (cleanValue.length >= 4) {
      maskedValue = cleanValue.slice(0, 2) + '/' + cleanValue.slice(2, 4) + '/' + cleanValue.slice(4, 8);
    }
    
    handleInputChange('dataVencimento', maskedValue);
  };

  // Validar formulário (Regra 8: Proper Error Handling)
  const validateForm = (): string | null => {
    if (!formData.valor || formData.valor === '0') return 'Valor é obrigatório e deve ser maior que zero';
    if (!formData.aluno.trim()) return 'Aluno é obrigatório';
    if (!formData.dataVencimento.trim()) return 'Data de vencimento é obrigatória';
    if (!formData.descricao.trim()) return 'Descrição é obrigatória';
    
    return null;
  };

  // Função para voltar à página de pagamentos (Regra 7: Separation of Logic)
  const handleBack = () => {
    setLocation(`/trainer/students/${studentId}/payments`);
  };

  // Função para salvar fatura (Regra 8: Proper Error Handling)
  const handleSave = async () => {
    // Validar formulário
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      toast({
        title: "Erro de validação",
        description: validationError,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Converter valor para número
      const valorNumerico = parseFloat(formData.valor.replace(',', '.'));
      
      // Converter data DD/MM/AAAA para AAAA-MM-DD
      const [dia, mes, ano] = formData.dataVencimento.split('/');
      const dataFormatada = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;

      // Determinar status baseado na seleção
      const statusFatura = formData.status === 'Marcar fatura como paga' ? 'paid' : 'open';

      // Criar fatura no Supabase
      const result = await invoicesService.createInvoice({
        student_id: parseInt(studentId),
        amount: valorNumerico,
        due_date: dataFormatada,
        description: formData.descricao,
        status: statusFatura
      });

      console.log('✅ FATURA CRIADA COM SUCESSO:', result);

      toast({
        title: "Fatura criada!",
        description: `Fatura de ${formData.valor} criada com sucesso para ${formData.aluno}.`,
      });

      // Voltar para página de pagamentos
      handleBack();

    } catch (err) {
      console.error('Erro ao salvar fatura:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro interno do servidor';
      setError(errorMessage);
      toast({
        title: "Erro ao criar fatura",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Loading state
  if (isLoadingStudent) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Carregando dados do aluno...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (studentError || !student) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Erro ao Carregar
            </h2>
            <p className="text-gray-600 mb-4">
              Não foi possível carregar os dados do aluno.
            </p>
            <Button onClick={handleBack} variant="outline">
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-700">
      {/* Header */}
      <div className="bg-slate-700 text-white px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="p-2 text-white hover:bg-slate-600"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-medium">
            {student.username}
          </h1>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-slate-700 px-6 pb-6">
        <Card className="w-full max-w-md mx-auto bg-white border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-900">
              Fatura
            </CardTitle>
            <div className="text-sm text-blue-600">
              Quer receber pagamentos pelo app?{' '}
              <button className="underline hover:no-underline">
                Clique aqui
              </button>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Valor */}
            <div>
              <Label htmlFor="valor" className="text-gray-700 font-medium">
                Valor:
              </Label>
              <Input
                id="valor"
                type="text"
                value={formData.valor}
                onChange={(e) => handleValorChange(e.target.value)}
                className="mt-1 bg-gray-50 border-gray-200"
                placeholder="0"
                required
              />
            </div>

            {/* Aluno */}
            <div>
              <Label htmlFor="aluno" className="text-gray-700 font-medium">
                Aluno:
              </Label>
              <Select value={formData.aluno} onValueChange={(value) => handleInputChange('aluno', value)}>
                <SelectTrigger className="mt-1 bg-gray-50 border-gray-200">
                  <SelectValue placeholder="Selecione o aluno" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={student.username}>
                    {student.username}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Data de Vencimento */}
            <div>
              <Label htmlFor="dataVencimento" className="text-gray-700 font-medium">
                Data de Vencimento:
              </Label>
              <Input
                id="dataVencimento"
                type="text"
                value={formData.dataVencimento}
                onChange={(e) => handleDataChange(e.target.value)}
                className="mt-1 bg-gray-50 border-gray-200"
                placeholder="dd/mm/aaaa"
                maxLength={10}
                required
              />
            </div>

            {/* Descrição */}
            <div>
              <Label htmlFor="descricao" className="text-gray-700 font-medium">
                Descrição:
              </Label>
              <Textarea
                id="descricao"
                value={formData.descricao}
                onChange={(e) => handleInputChange('descricao', e.target.value)}
                className="mt-1 bg-gray-50 border-gray-200 min-h-[100px]"
                placeholder="Descreva o serviço ou produto..."
                required
              />
            </div>

            {/* Status */}
            <div>
              <Label className="text-gray-700 font-medium mb-3 block">
                Status:
              </Label>
              <RadioGroup
                value={formData.status}
                onValueChange={(value: string) => handleInputChange('status', value as InvoiceFormData['status'])}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Em aberto" id="em-aberto" />
                  <Label htmlFor="em-aberto" className="text-sm font-normal">
                    Em aberto
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Marcar fatura como paga" id="paga" />
                  <Label htmlFor="paga" className="text-sm font-normal">
                    Marcar fatura como paga
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Mensagem de Erro */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Botão Salvar */}
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="w-full bg-slate-700 hover:bg-slate-800 text-white py-3 mt-6"
            >
              {isLoading ? 'Salvando...' : 'Salvar'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentsStudentCreate;
