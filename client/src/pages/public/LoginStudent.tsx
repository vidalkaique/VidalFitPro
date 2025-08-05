// ===== LOGIN ALUNO APRIMORADO =====
// Design moderno, validação robusta, feedback melhorado
// Seguindo @/regras: tipagem robusta, acessibilidade, tratamento de erro

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Dumbbell, Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { toast } from 'sonner';

interface LoginFormData {
  email: string;
  password: string;
}

interface ValidationErrors {
  email?: string;
  password?: string;
  general?: string;
}

interface FormField {
  name: keyof LoginFormData;
  label: string;
  type: string;
  placeholder: string;
  icon: React.ComponentType<any>;
  validation: (value: string) => string | undefined;
}

const LoginStudent: React.FC = () => {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  });

  // Validação de campos
  const validateEmail = (email: string): string | undefined => {
    if (!email) return 'Email é obrigatório';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Email inválido';
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return 'Senha é obrigatória';
    if (password.length < 6) return 'Senha deve ter pelo menos 6 caracteres';
    return undefined;
  };

  // Configuração dos campos do formulário
  const formFields: FormField[] = [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'seu@email.com',
      icon: Mail,
      validation: validateEmail
    },
    {
      name: 'password',
      label: 'Senha',
      type: showPassword ? 'text' : 'password',
      placeholder: 'Sua senha',
      icon: Lock,
      validation: validatePassword
    }
  ];

  const handleBack = () => {
    setLocation('/');
  };

  const handleSignup = () => {
    setLocation('/signup/student');
  };

  const handleForgotPassword = () => {
    toast.info('Funcionalidade em desenvolvimento');
  };

  const handleInputChange = (field: keyof LoginFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Validar campo em tempo real se já foi tocado
    if (touched[field]) {
      const fieldConfig = formFields.find(f => f.name === field);
      const error = fieldConfig?.validation(value);
      setErrors(prev => ({
        ...prev,
        [field]: error,
        general: undefined // Limpar erro geral quando usuário edita
      }));
    }
  };

  const handleBlur = (field: keyof LoginFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const fieldConfig = formFields.find(f => f.name === field);
    const error = fieldConfig?.validation(formData[field]);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};
    
    formFields.forEach(field => {
      const error = field.validation(formData[field.name]);
      if (error) newErrors[field.name] = error;
    });

    setErrors(newErrors);
    setTouched({ email: true, password: true });
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar formulário
    if (!validateForm()) {
      toast.error('Corrija os erros do formulário');
      return;
    }

    setIsLoading(true);
    setErrors(prev => ({ ...prev, general: undefined }));
    
    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success && result.user) {
        if (result.user.user_type !== 'student') {
          const errorMessage = 'Esta conta não é de aluno. Use o login de professor.';
          setErrors(prev => ({ ...prev, general: errorMessage }));
          toast.error(
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          );
          return;
        }
        
        toast.success(
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span>Login realizado com sucesso!</span>
          </div>
        );
        setLocation('/student/dashboard');
      } else {
        const errorMessage = result.error || 'Credenciais inválidas';
        setErrors(prev => ({ ...prev, general: errorMessage }));
        toast.error(
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        );
      }
    } catch (error) {
      console.error('❌ Erro no login:', error);
      const errorMessage = 'Erro inesperado. Verifique sua conexão.';
      setErrors(prev => ({ ...prev, general: errorMessage }));
      toast.error(
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = Object.values(errors).every(error => !error) && 
                     formData.email && formData.password;

  const getFieldError = (fieldName: keyof LoginFormData): string | undefined => {
    return touched[fieldName] ? errors[fieldName] : undefined;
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
          aria-label="Voltar para seleção de perfil"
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
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <Card className="shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <User className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Aluno</CardTitle>
              <p className="text-gray-600 mt-2">Faça login para acessar seus treinos</p>
            </CardHeader>
            
            <CardContent className="pt-2">
              {/* Erro Geral */}
              {errors.general && (
                <Alert className="mb-6 border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-700">
                    {errors.general}
                  </AlertDescription>
                </Alert>
              )}

              {/* Aviso para Alunos */}
              <Alert className="mb-6 border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-700">
                  <strong>Atenção:</strong> O acesso de aluno é restrito. Você deve ser cadastrado por um personal trainer.
                </AlertDescription>
              </Alert>

              {/* Formulário */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {formFields.map((field) => {
                  const IconComponent = field.icon;
                  const fieldError = getFieldError(field.name);
                  
                  return (
                    <div key={field.name} className="space-y-2">
                      <Label 
                        htmlFor={field.name} 
                        className="text-sm font-medium text-gray-700"
                      >
                        {field.label}
                      </Label>
                      <div className="relative">
                        <IconComponent className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id={field.name}
                          type={field.type}
                          placeholder={field.placeholder}
                          value={formData[field.name]}
                          onChange={(e) => handleInputChange(field.name, e.target.value)}
                          onBlur={() => handleBlur(field.name)}
                          className={`pl-10 ${
                            field.name === 'password' ? 'pr-10' : ''
                          } ${
                            fieldError ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''
                          }`}
                          autoComplete={field.name === 'email' ? 'email' : 'current-password'}
                          aria-describedby={fieldError ? `${field.name}-error` : undefined}
                          aria-invalid={!!fieldError}
                        />
                        
                        {field.name === 'password' && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-2 top-1 h-8 w-8 p-0"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>
                      
                      {fieldError && (
                        <p 
                          id={`${field.name}-error`}
                          className="text-sm text-red-600 flex items-center gap-1"
                          role="alert"
                        >
                          <AlertCircle className="h-3 w-3" />
                          {fieldError}
                        </p>
                      )}
                    </div>
                  );
                })}

                {/* Link Esqueci Senha */}
                <div className="text-right">
                  <Button
                    type="button"
                    variant="link"
                    className="text-blue-600 hover:text-blue-700 p-0 h-auto font-normal text-sm"
                    onClick={handleForgotPassword}
                  >
                    Esqueci minha senha
                  </Button>
                </div>

                {/* Botão Login */}
                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 transition-colors disabled:opacity-50"
                  disabled={isLoading || !isFormValid}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Entrando...
                    </div>
                  ) : (
                    'Entrar'
                  )}
                </Button>
              </form>

              {/* Informações para Novos Alunos */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Não tem uma conta?</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Para ter acesso como aluno, você precisa ser cadastrado por um personal trainer.
                </p>
                <Button
                  variant="outline"
                  className="w-full text-blue-600 border-blue-200 hover:bg-blue-50"
                  onClick={() => setLocation('/find-trainer')}
                >
                  Encontrar um Personal Trainer
                </Button>
              </div>

              {/* Credenciais de Teste */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 text-center mb-2 font-medium">
                  Credenciais de teste:
                </p>
                <div className="text-xs text-gray-600 text-center space-y-1">
                  <p><strong>Email:</strong> joao@email.com</p>
                  <p><strong>Senha:</strong> 123456</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Rodapé */}
      <div className="mt-12 text-center">
        <Button
          variant="link"
          className="text-sm text-gray-500 hover:text-gray-700 p-0 h-auto"
        >
          Termos de Uso
        </Button>
      </div>
    </div>
  );
};

export default LoginStudent;
