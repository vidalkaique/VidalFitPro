// ===== CADASTRO PÚBLICO PELO LINK DO PERSONAL =====
// Seguindo @/regras: página pública, tipagem robusta, tratamento de erro
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState, useEffect } from 'react';
import { useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

// Interface para dados do formulário (Regra 3: Consistent TypeScript)
interface SignupFormData {
  fullName: string;
  email: string;
  whatsapp: string;
  birthDate: string;
  gender: string;
}

// Interface para dados do personal trainer (Regra 3: Consistent TypeScript)
interface PersonalTrainer {
  id: number;
  username: string;
  email: string;
}

const PublicSignup: React.FC = () => {
  const [, params] = useRoute('/signup/:trainerId');
  const { toast } = useToast();
  
  // Estados do componente (Regra 6: Proper Use of React Hooks)
  const [formData, setFormData] = useState<SignupFormData>({
    fullName: '',
    email: '',
    whatsapp: '',
    birthDate: '',
    gender: ''
  });
  
  const [trainer, setTrainer] = useState<PersonalTrainer | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTrainer, setIsLoadingTrainer] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar dados do personal trainer (Regra 8: Proper Error Handling)
  useEffect(() => {
    const loadTrainer = async () => {
      if (!params?.trainerId) {
        setError('Link inválido');
        setIsLoadingTrainer(false);
        return;
      }

      try {
        // Buscar personal trainer pelo ID
        const { data, error } = await supabase
          .from('users')
          .select('id, username, email')
          .eq('id', params.trainerId)
          .eq('role', 'personal_trainer')
          .single();

        if (error || !data) {
          setError('Personal trainer não encontrado');
          return;
        }

        setTrainer(data);
      } catch (err) {
        console.error('Erro ao carregar personal trainer:', err);
        setError('Erro ao carregar informações do personal trainer');
      } finally {
        setIsLoadingTrainer(false);
      }
    };

    loadTrainer();
  }, [params?.trainerId]);

  // Atualizar campos do formulário (Regra 6: Proper Use of React Hooks)
  const handleInputChange = (field: keyof SignupFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Validar formulário (Regra 8: Proper Error Handling)
  const validateForm = (): string | null => {
    if (!formData.fullName.trim()) return 'Nome completo é obrigatório';
    if (!formData.email.trim()) return 'Email é obrigatório';
    if (!formData.whatsapp.trim()) return 'WhatsApp é obrigatório';
    if (!formData.birthDate) return 'Data de nascimento é obrigatória';
    if (!formData.gender) return 'Gênero é obrigatório';
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) return 'Email inválido';
    
    // Validar WhatsApp (apenas números)
    const phoneRegex = /^\d{10,11}$/;
    if (!phoneRegex.test(formData.whatsapp.replace(/\D/g, ''))) {
      return 'WhatsApp deve conter 10 ou 11 dígitos';
    }

    return null;
  };

  // Submeter formulário (Regra 8: Proper Error Handling)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!trainer) {
      toast({
        title: "Erro",
        description: "Personal trainer não encontrado",
        variant: "destructive"
      });
      return;
    }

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
    setError(null);

    try {
      // Gerar senha baseada na data de nascimento (ddmmaaaa)
      const [day, month, year] = formData.birthDate.split('-').reverse();
      const password = `${day.padStart(2, '0')}${month.padStart(2, '0')}${year}`;

      // Cadastrar novo aluno via API backend
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.fullName,
          email: formData.email,
          password: password,
          role: 'student',
          whatsapp: formData.whatsapp,
          birth_date: formData.birthDate,
          gender: formData.gender,
          trainer_id: trainer.id,
          registration_status: 'active'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao cadastrar aluno');
      }

      const result = await response.json();
      
      setIsSuccess(true);
      toast({
        title: "Cadastro realizado!",
        description: `Bem-vindo(a) ${formData.fullName}! Seu cadastro foi realizado com sucesso.`,
      });

      // Limpar formulário
      setFormData({
        fullName: '',
        email: '',
        whatsapp: '',
        birthDate: '',
        gender: ''
      });

    } catch (err) {
      console.error('Erro ao cadastrar aluno:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro interno do servidor';
      setError(errorMessage);
      toast({
        title: "Erro no cadastro",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Loading state para carregar trainer
  if (isLoadingTrainer) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center">
        <div className="text-center text-white">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !trainer) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Link Inválido
            </h2>
            <p className="text-gray-600 mb-4">
              {error}
            </p>
            <p className="text-sm text-gray-500">
              Verifique o link e tente novamente.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-slate-700 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Cadastro Realizado!
            </h2>
            <p className="text-gray-600 mb-4">
              Seu cadastro foi realizado com sucesso. Em breve {trainer?.username} entrará em contato.
            </p>
            <Button
              onClick={() => setIsSuccess(false)}
              className="w-full"
            >
              Fazer Novo Cadastro
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-700">
      {/* Header com nome do Personal */}
      <div className="bg-slate-700 text-white px-6 py-6">
        <div className="max-w-md mx-auto text-center">
          <Avatar className="h-16 w-16 mx-auto mb-3 bg-slate-600">
            <AvatarFallback className="text-white text-lg font-medium">
              {trainer?.username.split(' ').map(n => n[0]).join('').toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-medium">
            {trainer?.username}
          </h1>
        </div>
      </div>

      {/* Formulário de Cadastro */}
      <div className="bg-slate-700 px-6 pb-6">
        <Card className="w-full max-w-md mx-auto bg-white border-0 shadow-lg">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nome Completo */}
              <div>
                <Label htmlFor="fullName" className="text-gray-700 font-medium">
                  Nome completo
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="mt-1 bg-gray-50 border-gray-200"
                  placeholder="Digite seu nome completo"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="text-gray-700 font-medium">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="mt-1 bg-gray-50 border-gray-200"
                  placeholder="seu@email.com"
                  required
                />
              </div>

              {/* WhatsApp */}
              <div>
                <Label htmlFor="whatsapp" className="text-gray-700 font-medium">
                  WhatsApp
                </Label>
                <div className="flex mt-1">
                  <div className="flex items-center px-3 bg-gray-50 border border-r-0 border-gray-200 rounded-l-md">
                    <span className="text-green-600 mr-1">🇧🇷</span>
                    <span className="text-sm text-gray-600">+55</span>
                  </div>
                  <Input
                    id="whatsapp"
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => handleInputChange('whatsapp', e.target.value.replace(/\D/g, ''))}
                    className="bg-gray-50 border-gray-200 rounded-l-none"
                    placeholder="11999999999"
                    maxLength={11}
                    required
                  />
                </div>
              </div>

              {/* Data de Nascimento */}
              <div>
                <Label htmlFor="birthDate" className="text-gray-700 font-medium">
                  Data de nascimento
                </Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  className="mt-1 bg-gray-50 border-gray-200"
                  required
                />
              </div>

              {/* Gênero */}
              <div>
                <Label htmlFor="gender" className="text-gray-700 font-medium">
                  Gênero
                </Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => handleInputChange('gender', value)}
                  required
                >
                  <SelectTrigger className="mt-1 bg-gray-50 border-gray-200">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="masculino">Masculino</SelectItem>
                    <SelectItem value="feminino">Feminino</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                    <SelectItem value="prefiro_nao_informar">Prefiro não informar</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Mensagem de Erro */}
              {error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              {/* Botão Enviar */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 mt-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  'Enviar'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PublicSignup;
