// ===== CADASTRO NEGADO ALUNO =====
// Baseado na Imagem 6: Tela informativa com texto explicativo e botão azul claro
// Seguindo @/regras: tipagem robusta, acessibilidade, UX clara

import React from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Dumbbell, Users, MessageCircle } from 'lucide-react';

const SignupDeniedStudent: React.FC = () => {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    setLocation('/login/student');
  };

  const handleContactTrainer = () => {
    // Redirecionar para uma página de contato ou abrir WhatsApp
    window.open('https://wa.me/5511999999999?text=Olá! Gostaria de me tornar aluno do MFitPersonal', '_blank');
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
          aria-label="Voltar para login do aluno"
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
        <div className="w-full max-w-md text-center">
          {/* Ícone */}
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-blue-100 rounded-full">
              <Users className="w-12 h-12 text-blue-400" />
            </div>
          </div>

          {/* Título */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Cadastro por Convite
          </h1>

          {/* Texto explicativo */}
          <div className="space-y-4 text-gray-600 mb-8">
            <p className="text-lg">
              O <span className="font-semibold text-blue-400">MFitPersonal</span> funciona através de convites de personal trainers.
            </p>
            
            <p>
              Para se tornar um aluno, você precisa ser convidado por um personal trainer que já utiliza a plataforma.
            </p>
            
            <p>
              Entre em contato com seu personal trainer ou encontre um profissional qualificado que utiliza o MFitPersonal.
            </p>
          </div>

          {/* Botões */}
          <div className="space-y-4">
            <Button
              onClick={handleContactTrainer}
              className="w-full h-12 bg-blue-400 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              aria-label="Entrar em contato com personal trainer"
            >
              <MessageCircle className="w-4 h-4" />
              Falar com Personal Trainer
            </Button>
            
            <Button
              variant="outline"
              onClick={handleBack}
              className="w-full h-12 border-blue-400 text-blue-400 hover:bg-blue-50 font-medium rounded-lg transition-colors"
            >
              Voltar ao Login
            </Button>
          </div>

          {/* Informação adicional */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">
              Você é um Personal Trainer?
            </h3>
            <p className="text-sm text-blue-700 mb-3">
              Cadastre-se gratuitamente e comece a gerenciar seus alunos de forma profissional.
            </p>
            <Button
              variant="link"
              onClick={() => setLocation('/signup/trainer')}
              className="text-blue-600 hover:text-blue-800 p-0 h-auto text-sm font-medium"
            >
              Cadastrar como Personal Trainer
            </Button>
          </div>
        </div>

        {/* Rodapé */}
        <div className="mt-12">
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

export default SignupDeniedStudent;
