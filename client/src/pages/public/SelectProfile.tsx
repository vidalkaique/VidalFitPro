// ===== TELA INICIAL - SELEÇÃO DE PERFIL =====
// Baseado na Imagem 2: Logo + "O seu app" + 2 botões (azul claro/escuro)
// Seguindo @/regras: componente focado, tipagem robusta, acessibilidade

import React from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Dumbbell } from 'lucide-react';

const SelectProfile: React.FC = () => {
  const [, setLocation] = useLocation();

  const handleTrainerLogin = () => {
    setLocation('/login/trainer');
  };

  const handleStudentLogin = () => {
    setLocation('/login/student');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* Logo e Nome do App */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="relative">
            <Dumbbell className="w-12 h-12 text-blue-600" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-600 rounded-sm flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-sm"></div>
            </div>
          </div>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900">
          <span className="font-black">MFIT</span>PERSONAL
        </h1>
        
        <p className="text-lg text-gray-600 mt-2">
          O seu app
        </p>
      </div>

      {/* Botões de Seleção */}
      <div className="w-full max-w-sm space-y-4">
        <Button
          onClick={handleStudentLogin}
          className="w-full h-14 text-lg font-medium bg-blue-400 hover:bg-blue-500 text-white rounded-lg transition-colors"
          aria-label="Entrar como aluno"
        >
          Sou aluno
        </Button>
        
        <Button
          onClick={handleTrainerLogin}
          className="w-full h-14 text-lg font-medium bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition-colors"
          aria-label="Entrar como personal trainer"
        >
          Sou personal trainer
        </Button>
      </div>

      {/* Espaçamento inferior */}
      <div className="mt-16"></div>
    </div>
  );
};

export default SelectProfile;
