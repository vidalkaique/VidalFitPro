// ===== ADD STUDENT PAGE - IMPLEMENTAÇÃO COMPLETA =====
// Seguindo @/regras: tipagem robusta, componente focado, estrutura clara
// Regra 4: Well-Structured Components - formulário modular com validação
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Save, Phone, Mail, Calendar, Users, User, Copy, MessageCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

// Tipos TypeScript para o formulário (Regra 3)
interface AddStudentFormData {
  fullName: string;
  email: string;
  group: string;
  birthDate: string;
  whatsapp: string;
  gender: string;
  sendAccessInfo: boolean;
  sendAnamnesis: boolean;
  blockDefaulters: boolean;
}

// Interface para informações de acesso do aluno (Regra 3: Consistent TypeScript)
interface AccessInfo {
  email: string;
  password: string;
}

// Opções para os selects
const groupOptions = [
  { value: 'online', label: 'Online' },
  { value: 'presencial', label: 'Presencial' },
];

const genderOptions = [
  { value: 'masculino', label: 'Masculino' },
  { value: 'feminino', label: 'Feminino' },
  { value: 'outro', label: 'Outro' },
  { value: 'nao-informar', label: 'Prefiro não informar' }
];

const AddStudent: React.FC = () => {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [accessInfo, setAccessInfo] = useState<AccessInfo | null>(null);
  const { toast } = useToast();
  
  // Funções auxiliares para modal de acesso (Regra 7: Separation of Logic and Presentation)
  const handleCopyAccessInfo = async () => {
    if (!accessInfo) return;
    
    const accessText = `Suas informações de acesso ao MFIT Personal:\n\nLogin: ${accessInfo.email}\nSenha: ${accessInfo.password}`;
    
    try {
      await navigator.clipboard.writeText(accessText);
      toast({
        title: "Informações copiadas!",
        description: "As informações de acesso foram copiadas para a área de transferência.",
      });
    } catch (error) {
      console.error('Erro ao copiar:', error);
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar as informações.",
        variant: "destructive"
      });
    }
  };
  
  const handleSendWhatsApp = () => {
    if (!accessInfo) return;
    
    const message = `Olá! Suas informações de acesso ao MFIT Personal:\n\nLogin: ${accessInfo.email}\nSenha: ${accessInfo.password}\n\nVocê pode alterar sua senha após o primeiro acesso.`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
  };
  
  const handleCloseAccessModal = () => {
    setShowAccessModal(false);
    setAccessInfo(null);
    
    // Redirecionar para lista de alunos após fechar modal
    toast({
      title: "Aluno adicionado com sucesso!",
      description: `${formData.fullName} foi adicionado à sua lista de alunos`,
    });
    setLocation('/trainer/students');
  };
  
  // Estado do formulário (Regra 5: Efficient State Management)
  const [formData, setFormData] = useState<AddStudentFormData>({
    fullName: '',
    email: '',
    group: '',
    birthDate: '',
    whatsapp: '',
    gender: '',
    sendAccessInfo: true,
    sendAnamnesis: true,
    blockDefaulters: false
  });

  // Função para voltar à lista de alunos
  const handleGoBack = () => {
    setLocation('/trainer/students');
  };

  // Função para atualizar campos do formulário
  const handleInputChange = (field: keyof AddStudentFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Validação do formulário (Regra 8: Proper Error Handling)
  const validateForm = (): boolean => {
    if (!formData.fullName.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Nome completo é obrigatório",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.email.trim()) {
      toast({
        title: "Campo obrigatório", 
        description: "E-mail é obrigatório",
        variant: "destructive"
      });
      return false;
    }

    // Validação básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "E-mail inválido",
        description: "Por favor, insira um e-mail válido",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.group) {
      toast({
        title: "Campo obrigatório",
        description: "Selecione um grupo",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.birthDate) {
      toast({
        title: "Campo obrigatório",
        description: "Data de nascimento é obrigatória",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.whatsapp.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "WhatsApp é obrigatório",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.gender) {
      toast({
        title: "Campo obrigatório",
        description: "Selecione o gênero",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  // Função para salvar aluno (Regra 8: Proper Error Handling)
  const handleSaveStudent = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Implementação real com Supabase seguindo @/regras
      console.log('Criando aluno no Supabase:', formData);
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.fullName.toLowerCase().replace(/\s+/g, '_'), // Username simples (pode repetir)
          email: formData.email,
          role: 'student',
          birthDate: formData.birthDate, // Enviar data de nascimento para gerar senha
          whatsapp: formData.whatsapp // Enviar WhatsApp
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao criar aluno');
      }

      const result = await response.json();
      console.log('Aluno criado com sucesso:', result);
      
      // Se recebeu informações de acesso, exibir modal
      if (result.accessInfo) {
        setAccessInfo(result.accessInfo);
        setShowAccessModal(true);
      } else {
        // Se não há modal de acesso, redirecionar normalmente
        toast({
          title: "Aluno adicionado com sucesso!",
          description: `${formData.fullName} foi adicionado à sua lista de alunos`,
        });
        setLocation('/trainer/students');
      }
      
    } catch (error) {
      console.error('Erro ao adicionar aluno:', error);
      toast({
        title: "Erro ao adicionar aluno",
        description: error instanceof Error ? error.message : "Ocorreu um erro inesperado. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleGoBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            Adicionar novo aluno
          </h1>
        </div>

        {/* Formulário */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Dados do Aluno
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Nome completo */}
            <div className="space-y-2">
              <Label htmlFor="fullName">Nome completo</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Digite o nome completo"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                className="w-full"
              />
            </div>

            {/* E-mail */}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Digite o e-mail"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Selecione um grupo */}
            <div className="space-y-2">
              <Label>Selecione um grupo</Label>
              <Select
                value={formData.group}
                onValueChange={(value) => handleInputChange('group', value)}
              >
                <SelectTrigger className="w-full">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    <SelectValue placeholder="Selecione" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {groupOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Data de nascimento */}
            <div className="space-y-2">
              <Label htmlFor="birthDate">Data de nascimento</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* WhatsApp */}
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                  <span className="w-6 h-4 bg-green-500 rounded-sm flex items-center justify-center text-xs text-white font-bold">
                    🇧🇷
                  </span>
                  <span className="text-sm text-gray-600">+55</span>
                </div>
                <Input
                  id="whatsapp"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={formData.whatsapp}
                  onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                  className="pl-20"
                />
              </div>
            </div>

            {/* Gênero */}
            <div className="space-y-2">
              <Label>Gênero</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => handleInputChange('gender', value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {genderOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Switches */}
            <div className="space-y-4 pt-4 border-t">
              {/* Enviar informações de acesso */}
              <div className="flex items-center justify-between">
                <Label htmlFor="sendAccessInfo" className="text-sm font-medium">
                  Enviar informações de acesso ao cliente
                </Label>
                <Switch
                  id="sendAccessInfo"
                  checked={formData.sendAccessInfo}
                  onCheckedChange={(checked) => handleInputChange('sendAccessInfo', checked)}
                />
              </div>

              {/* Enviar anamnese */}
              <div className="flex items-center justify-between">
                <Label htmlFor="sendAnamnesis" className="text-sm font-medium">
                  Enviar anamnese
                </Label>
                <Switch
                  id="sendAnamnesis"
                  checked={formData.sendAnamnesis}
                  onCheckedChange={(checked) => handleInputChange('sendAnamnesis', checked)}
                />
              </div>

              {/* Bloquear acesso de inadimplentes */}
              <div className="flex items-center justify-between">
                <Label htmlFor="blockDefaulters" className="text-sm font-medium">
                  Bloquear acesso de inadimplentes
                </Label>
                <Switch
                  id="blockDefaulters"
                  checked={formData.blockDefaulters}
                  onCheckedChange={(checked) => handleInputChange('blockDefaulters', checked)}
                />
              </div>
            </div>

            {/* Botão Salvar */}
            <div className="pt-6">
              <Button
                onClick={handleSaveStudent}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Salvando...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Salvar
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Modal de Informações de Acesso (Regra 4: Well-Structured Components) */}
      <Dialog open={showAccessModal} onOpenChange={setShowAccessModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <Send className="h-6 w-6 text-blue-600" />
            </div>
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Envie essas informações para o seu aluno
            </DialogTitle>
          </DialogHeader>
          
          {accessInfo && (
            <div className="space-y-4">
              {/* Informações de Acesso */}
              <div className="rounded-lg bg-gray-50 p-4 space-y-2">
                <div className="text-sm">
                  <span className="font-medium text-gray-700">Login:</span>
                  <span className="ml-2 text-gray-900">{accessInfo.email}</span>
                </div>
                <div className="text-sm">
                  <span className="font-medium text-gray-700">Senha:</span>
                  <span className="ml-2 text-gray-900 font-mono">{accessInfo.password}</span>
                </div>
                
                {/* Botão Copiar */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyAccessInfo}
                  className="mt-2 w-full justify-center text-blue-600 hover:bg-blue-50"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copiar
                </Button>
              </div>
              
              {/* Botões de Ação */}
              <div className="space-y-2">
                {/* Botão WhatsApp */}
                <Button
                  onClick={handleSendWhatsApp}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Enviar via WhatsApp
                </Button>
                
                {/* Botão Fechar */}
                <Button
                  variant="outline"
                  onClick={handleCloseAccessModal}
                  className="w-full py-3"
                >
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddStudent;
