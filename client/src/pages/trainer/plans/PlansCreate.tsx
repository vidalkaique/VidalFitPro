// ===== CRIAÇÃO DE PLANO - LAYOUT MFITPERSONAL =====
// Seguindo @/regras: layout idêntico à terceira imagem (sem textos vermelhos), tipagem robusta
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Interface para dados do plano (Regra 3: Consistent TypeScript)
interface PlanFormData {
  name: string;
  description: string;
  isRecurring: boolean;
  billingFrequency: 'monthly' | 'quarterly' | 'annually' | '';
  value: string;
  allowAppPayment: boolean;
}

const PlansCreate: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Estados do formulário (Regra 6: Proper Use of React Hooks)
  const [formData, setFormData] = useState<PlanFormData>({
    name: '',
    description: '',
    isRecurring: false,
    billingFrequency: '',
    value: '',
    allowAppPayment: false
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Função para atualizar campos do formulário (Regra 6: Proper Use of React Hooks)
  const handleInputChange = (field: keyof PlanFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Função para formatar valor monetário (Regra 7: Separation of Logic)
  const handleValueChange = (value: string) => {
    // Remover caracteres não numéricos exceto vírgula e ponto
    const numericValue = value.replace(/[^\d.,]/g, '');
    handleInputChange('value', numericValue);
  };

  // Validar formulário (Regra 8: Proper Error Handling)
  const validateForm = (): string | null => {
    if (!formData.name.trim()) return 'Nome do plano é obrigatório';
    if (!formData.description.trim()) return 'Descrição é obrigatória';
    if (formData.isRecurring && !formData.billingFrequency) return 'Frequência de cobrança é obrigatória para planos recorrentes';
    if (!formData.value || formData.value === '0') return 'Valor é obrigatório e deve ser maior que zero';
    
    return null;
  };

  // Função para voltar à página anterior (Regra 7: Separation of Logic)
  const handleBack = () => {
    setLocation('/trainer/plans');
  };

  // Função para salvar plano (Regra 8: Proper Error Handling)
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
      const valorNumerico = parseFloat(formData.value.replace(',', '.'));

      // TODO: Implementar criação real de plano no Supabase
      // Por enquanto, simular salvamento
      console.log('📝 CRIANDO PLANO:', {
        name: formData.name,
        description: formData.description,
        is_recurring: formData.isRecurring,
        billing_frequency: formData.billingFrequency || null,
        value: valorNumerico,
        allow_app_payment: formData.allowAppPayment,
        created_at: new Date().toISOString()
      });

      // Simular delay de salvamento
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Plano criado!",
        description: `Plano "${formData.name}" criado com sucesso.`,
      });

      // Ir para página de gerenciamento de planos
      setLocation('/trainer/plans/manage');

    } catch (err) {
      console.error('Erro ao salvar plano:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro interno do servidor';
      setError(errorMessage);
      toast({
        title: "Erro ao criar plano",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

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
            Criar novo plano
          </h1>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-slate-700 px-6 pb-6">
        <Card className="w-full max-w-md mx-auto bg-white border-0 shadow-lg">
          <CardContent className="p-6 space-y-4">
            {/* Nome do Plano */}
            <div>
              <Label htmlFor="name" className="text-gray-700 font-medium">
                Qual o nome do seu plano?
              </Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="mt-1 bg-gray-50 border-gray-200"
                placeholder="Ex: Plano Gold"
                required
              />
            </div>

            {/* Descrição */}
            <div>
              <Label htmlFor="description" className="text-gray-700 font-medium">
                Descreva brevemente o que você oferece em seu plano
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="mt-1 bg-gray-50 border-gray-200 min-h-[80px]"
                placeholder="Ex: Acompanhamento online com aulas presenciais"
                required
              />
            </div>

            {/* Assinatura Recorrente */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="recurring"
                  checked={formData.isRecurring}
                  onCheckedChange={(checked) => handleInputChange('isRecurring', checked as boolean)}
                />
                <Label htmlFor="recurring" className="text-sm font-normal">
                  Será uma assinatura recorrente?
                </Label>
              </div>
            </div>

            {/* Frequência de Cobrança (só aparece se recorrente) */}
            {formData.isRecurring && (
              <div>
                <Label className="text-gray-700 font-medium">
                  A cada quantos meses o seu aluno deverá receber uma nova fatura?
                </Label>
                <Select 
                  value={formData.billingFrequency} 
                  onValueChange={(value) => handleInputChange('billingFrequency', value)}
                >
                  <SelectTrigger className="mt-1 bg-gray-50 border-gray-200">
                    <SelectValue placeholder="Selecione a frequência" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">1 mês</SelectItem>
                    <SelectItem value="quarterly">3 meses</SelectItem>
                    <SelectItem value="annually">12 meses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Valor */}
            <div>
              <Label htmlFor="value" className="text-gray-700 font-medium">
                Qual será o valor de cada fatura?
              </Label>
              <Input
                id="value"
                type="text"
                value={formData.value}
                onChange={(e) => handleValueChange(e.target.value)}
                className="mt-1 bg-gray-50 border-gray-200"
                placeholder="100,00"
                required
              />
            </div>

            {/* Permitir Pagamento pelo App */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="appPayment"
                  checked={formData.allowAppPayment}
                  onCheckedChange={(checked) => handleInputChange('allowAppPayment', checked as boolean)}
                />
                <Label htmlFor="appPayment" className="text-sm font-normal">
                  Permitir que o aluno pague pelo app?
                </Label>
              </div>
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

export default PlansCreate;
