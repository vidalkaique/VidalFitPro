// ===== CADASTRO PROFESSOR =====
// Baseado na Imagem 4: Formulário completo com todos os campos
// Seguindo @/regras: tipagem robusta, acessibilidade, validação, tratamento de erro

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Dumbbell, Eye, EyeOff, Mail, Lock, User, Phone, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

interface SignupFormData {
  name: string;
  email: string;
  confirmEmail: string;
  password: string;
  phone: string;
  gender: string;
}

const SignupTrainer: React.FC = () => {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<SignupFormData>({
    name: '',
    email: '',
    confirmEmail: '',
    password: '',
    phone: '',
    gender: ''
  });

  const handleBack = () => {
    setLocation('/login/trainer');
  };

  const handleInputChange = (field: keyof SignupFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      toast.error('Nome completo é obrigatório');
      return false;
    }

    if (!formData.email.trim()) {
      toast.error('E-mail é obrigatório');
      return false;
    }

    if (formData.email !== formData.confirmEmail) {
      toast.error('E-mails não conferem');
      return false;
    }

    if (!formData.password || formData.password.length < 6) {
      toast.error('Senha deve ter pelo menos 6 caracteres');
      return false;
    }

    if (!formData.phone.trim()) {
      toast.error('Telefone é obrigatório');
      return false;
    }

    if (!formData.gender) {
      toast.error('Gênero é obrigatório');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          user_type: 'personal_trainer',
          phone: formData.phone.trim(),
          gender: formData.gender
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success('Cadastro realizado com sucesso!');
        setLocation('/login/trainer');
      } else {
        toast.error(result.error || 'Erro ao criar conta');
      }
    } catch (error) {
      console.error('❌ Erro no cadastro:', error);
      toast.error('Erro inesperado. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header com botão voltar e logo */}
      <div className="flex items-center justify-between p-4 bg-white shadow-sm">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          aria-label="Voltar para login"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>
        
        <div className="flex items-center gap-2">
          <Dumbbell className="w-6 h-6 text-blue-600" />
          <span className="text-xl font-bold">
            <span className="font-black">MFIT</span>PERSONAL
          </span>
        </div>
        
        <div className="w-16"></div> {/* Spacer para centralizar logo */}
      </div>

      {/* Conteúdo principal */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm">
          {/* Título */}
          <h1 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Professor
          </h1>

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nome Completo */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                Nome completo
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Digite seu nome completo"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* E-mail */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                E-mail
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Digite seu e-mail"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Confirmação de E-mail */}
            <div className="space-y-2">
              <Label htmlFor="confirmEmail" className="text-sm font-medium text-gray-700">
                Digite seu e-mail novamente
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="confirmEmail"
                  type="email"
                  value={formData.confirmEmail}
                  onChange={(e) => handleInputChange('confirmEmail', e.target.value)}
                  className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Confirme seu e-mail"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Senha */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Senha
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="pl-10 pr-12 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Digite sua senha"
                  disabled={isLoading}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 h-auto"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-400" />
                  )}
                </Button>
              </div>
            </div>

            {/* Telefone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                WhatsApp
              </Label>
              <div className="flex gap-2">
                <div className="flex items-center px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                  <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMTQiIHZpZXdCb3g9IjAgMCAyMCAxNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjIwIiBoZWlnaHQ9IjE0IiBmaWxsPSIjMDA5NzM5Ii8+CjxyZWN0IHk9IjQuNjY3IiB3aWR0aD0iMjAiIGhlaWdodD0iNC42NjciIGZpbGw9IiNGRUZGMDAiLz4KPHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMTQiIHZpZXdCb3g9IjAgMCAyMCAxNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjIwIiBoZWlnaHQ9IjE0IiBmaWxsPSIjMDAyNzc2Ii8+CjwvU3ZnPgo8L3N2Zz4K" alt="Brasil" className="w-5 h-3" />
                  <span className="ml-2 text-sm">+55</span>
                </div>
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="(00) 00000-0000"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Gênero */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Gênero
              </Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                  <UserCheck className="w-4 h-4 text-gray-400 mr-2" />
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="masculino">Masculino</SelectItem>
                  <SelectItem value="feminino">Feminino</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                  <SelectItem value="nao_informar">Prefiro não informar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Botão Cadastrar */}
            <div className="pt-4">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-blue-900 hover:bg-blue-800 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Cadastrando...' : 'Cadastrar'}
              </Button>
            </div>
          </form>
        </div>

        {/* Rodapé */}
        <div className="mt-8">
          <Button
            variant="link"
            className="text-sm text-gray-500 hover:text-gray-700 p-0 h-auto"
          >
            Termos de Uso
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SignupTrainer;
