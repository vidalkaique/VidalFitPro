// ===== MODAL ADICIONAR PLANO A ALUNO - LAYOUT MFITPERSONAL =====
// Seguindo @/regras: layout idêntico às imagens 6 e 7, tipagem robusta, componente bem estruturado
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Interface para props do componente (Regra 3: Consistent TypeScript)
interface AddPlanToStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    id: number;
    name: string;
    value: number;
  };
}

// Interface para dados do aluno (Regra 3: Consistent TypeScript)
interface Student {
  id: number;
  username: string;
  email: string;
}

const AddPlanToStudentModal: React.FC<AddPlanToStudentModalProps> = ({ 
  isOpen, 
  onClose, 
  plan 
}) => {
  const { toast } = useToast();
  const [selectedStudents, setSelectedStudents] = useState<string>('');
  const [firstInvoiceDate, setFirstInvoiceDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Query para buscar alunos do trainer
  const { 
    data: students = [], 
    isLoading: isLoadingStudents 
  } = useQuery<Student[]>({
    queryKey: ['trainer-students'],
    queryFn: async (): Promise<Student[]> => {
      try {
        // TODO: Buscar alunos reais do Supabase
        // Por enquanto, retornar dados simulados
        return [
          { id: 1, username: 'Maria Silva', email: 'maria@email.com' },
          { id: 2, username: 'João Santos', email: 'joao@email.com' },
          { id: 3, username: 'Ana Costa', email: 'ana@email.com' }
        ];
      } catch (error) {
        console.error('❌ Erro ao buscar alunos:', error);
        throw error;
      }
    },
    enabled: isOpen,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 3
  });

  // Função para formatar data padrão (7 dias a partir de hoje)
  React.useEffect(() => {
    if (isOpen && !firstInvoiceDate) {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      setFirstInvoiceDate(nextWeek.toISOString().split('T')[0]);
    }
  }, [isOpen, firstInvoiceDate]);

  // Função para formatar valor monetário (Regra 7: Separation of Logic)
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Validar formulário (Regra 8: Proper Error Handling)
  const validateForm = (): string | null => {
    if (!selectedStudents) return 'Selecione pelo menos um aluno';
    if (!firstInvoiceDate) return 'Data da primeira fatura é obrigatória';
    
    return null;
  };

  // Função para adicionar plano ao(s) aluno(s) (Regra 8: Proper Error Handling)
  const handleAddPlan = async () => {
    // Validar formulário
    const validationError = validateForm();
    if (validationError) {
      toast({
        title: "Erro de validação",
        description: validationError,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Implementar adição real no Supabase
      console.log('📝 ADICIONANDO PLANO AO ALUNO:', {
        planId: plan.id,
        studentSelection: selectedStudents,
        firstInvoiceDate,
        planValue: plan.value
      });

      // Simular delay de processamento
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Plano adicionado!",
        description: `Plano "${plan.name}" adicionado com sucesso.`,
      });

      // Fechar modal e limpar formulário
      handleClose();

    } catch (err) {
      console.error('Erro ao adicionar plano:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro interno do servidor';
      toast({
        title: "Erro ao adicionar plano",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Função para fechar modal e limpar estado (Regra 7: Separation of Logic)
  const handleClose = () => {
    setSelectedStudents('');
    setFirstInvoiceDate('');
    onClose();
  };

  // Não renderizar se modal não estiver aberto
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-white">
        <CardHeader className="bg-blue-600 text-white">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              Pagamento Manual
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="p-1 text-white hover:bg-blue-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 space-y-4">
          {/* Informação sobre pagamento manual */}
          <div className="text-center text-sm text-gray-600 mb-4">
            <p>
              Recebimento pelo app não habilitado, você deverá controlar os pagamentos dos seus alunos manualmente.
            </p>
            <p className="mt-2">
              Ative o recebimento pelo app{' '}
              <button className="text-blue-600 underline hover:no-underline">
                clicando aqui
              </button>
              {' '}para criar sua Carteira MFIT
            </p>
          </div>

          {/* Seleção de Alunos */}
          <div>
            <Label htmlFor="students" className="text-sm font-medium text-gray-700">
              Clonar para:
            </Label>
            <Select 
              value={selectedStudents} 
              onValueChange={setSelectedStudents}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Um ou mais alunos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple">Um ou mais alunos</SelectItem>
                <SelectItem value="all">Todos os alunos</SelectItem>
                {students.map((student) => (
                  <SelectItem key={student.id} value={student.id.toString()}>
                    {student.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Campo de busca/seleção de alunos (quando "multiple" ou "all" selecionado) */}
          {(selectedStudents === 'multiple' || selectedStudents === 'all') && (
            <div>
              <Label className="text-sm font-medium text-gray-700">
                Selecione um ou mais alunos:
              </Label>
              <div className="mt-1 p-3 border border-gray-200 rounded-md bg-gray-50 min-h-[80px]">
                {/* TODO: Implementar seleção múltipla de alunos */}
                <p className="text-sm text-gray-500">
                  {selectedStudents === 'all' ? 'Todos os alunos serão selecionados' : 'Clique para selecionar alunos'}
                </p>
              </div>
            </div>
          )}

          {/* Data da Primeira Fatura */}
          <div>
            <Label htmlFor="firstInvoiceDate" className="text-sm font-medium text-gray-700">
              Escolha a data da primeira fatura
            </Label>
            <Input
              id="firstInvoiceDate"
              type="date"
              value={firstInvoiceDate}
              onChange={(e) => setFirstInvoiceDate(e.target.value)}
              className="mt-1"
              required
            />
            <p className="text-xs text-red-600 mt-1">
              Essa será a data de vencimento da primeira fatura, a próxima fatura será cobrada 1 mês após a data selecionada.
            </p>
          </div>

          {/* Informações do Plano */}
          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm text-gray-700">
              <strong>Plano:</strong> {plan.name}
            </p>
            <p className="text-sm text-gray-700">
              <strong>Valor:</strong> {formatCurrency(plan.value)}
            </p>
          </div>

          {/* Botão Adicionar */}
          <Button
            onClick={handleAddPlan}
            disabled={isLoading || isLoadingStudents}
            className="w-full bg-slate-700 hover:bg-slate-800 text-white py-3"
          >
            {isLoading ? 'Adicionando...' : 'Adicionar'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddPlanToStudentModal;
