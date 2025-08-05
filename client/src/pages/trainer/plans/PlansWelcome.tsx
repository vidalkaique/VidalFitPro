// ===== PÁGINA DE BOAS-VINDAS DO GERENCIADOR DE PLANOS - LAYOUT MFITPERSONAL =====
// Seguindo @/regras: layout idêntico à segunda imagem, tipagem robusta, componente bem estruturado
// Regra 4: Well-Structured Components - componente focado e bem estruturado
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 7: Separation of Logic and Presentation - lógica separada da apresentação

import React from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Smartphone, Target, Laptop, DollarSign } from 'lucide-react';

const PlansWelcome: React.FC = () => {
  const [, setLocation] = useLocation();

  // Função para voltar (Regra 7: Separation of Logic)
  const handleBack = () => {
    setLocation('/trainer/dashboard');
  };

  // Função para ir para página de criação de plano (Regra 7: Separation of Logic)
  const handleCreatePlan = () => {
    setLocation('/trainer/plans/create');
  };

  // Função para abrir relatórios (placeholder)
  const handleReports = () => {
    console.log('Abrir relatórios');
  };

  return (
    <div className="min-h-screen bg-slate-700">
      {/* Header */}
      <div className="bg-slate-700 text-white px-6 py-4">
        <div className="flex items-center justify-between">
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
              Gerenciador de Planos
            </h1>
          </div>
          
          {/* Botão Relatórios */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleReports}
            className="text-white border-white hover:bg-slate-600"
          >
            Relatórios
          </Button>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-slate-700 px-6 pb-6">
        <Card className="w-full max-w-lg mx-auto bg-white border-0 shadow-lg">
          <CardContent className="p-8">
            {/* Título Principal */}
            <div className="text-center mb-8">
              <h2 className="text-xl font-medium text-gray-900 mb-2">
                Crie <span className="text-blue-600">planos de cobranças</span> para seus alunos!
              </h2>
            </div>

            {/* Grid de Vantagens */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              {/* Receba pelo app */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                  <Smartphone className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">
                  Receba pelo app
                </p>
              </div>

              {/* Mais praticidade */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-orange-100 rounded-full flex items-center justify-center">
                  <Target className="h-8 w-8 text-orange-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">
                  Mais praticidade
                </p>
              </div>

              {/* Vendas organizadas */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <Laptop className="h-8 w-8 text-gray-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">
                  Vendas organizadas
                </p>
              </div>

              {/* Pagamentos recorrentes */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-sm font-medium text-gray-900">
                  Pagamentos recorrentes
                </p>
              </div>
            </div>

            {/* Botão Criar Primeiro Plano */}
            <Button
              onClick={handleCreatePlan}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-base font-medium"
            >
              Criar meu Primeiro Plano!
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PlansWelcome;
