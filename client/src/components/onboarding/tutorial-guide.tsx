import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ChevronRight, 
  ChevronLeft, 
  Play, 
  Check, 
  BookOpen,
  Users,
  Dumbbell,
  BarChart3,
  MessageSquare,
  Calendar,
  Star,
  X
} from 'lucide-react';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface TutorialGuideProps {
  userRole: 'student' | 'personal_trainer';
  onComplete: () => void;
  onClose: () => void;
}

const TutorialGuide: React.FC<TutorialGuideProps> = ({ userRole, onComplete, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [isVisible, setIsVisible] = useState(true);

  // Tutorial steps para alunos
  const studentSteps: TutorialStep[] = [
    {
      id: 'welcome',
      title: 'Bem-vindo ao MFITpersonal!',
      description: 'Sua jornada fitness começa aqui',
      icon: <Star className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>🎉 Parabéns por dar o primeiro passo rumo a uma vida mais saudável!</p>
          <p>Este tutorial rápido vai te mostrar como aproveitar ao máximo nossa plataforma.</p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 font-medium">💡 Dica:</p>
            <p className="text-blue-700">Você pode acessar este tutorial novamente a qualquer momento no menu de ajuda.</p>
          </div>
        </div>
      )
    },
    {
      id: 'dashboard',
      title: 'Seu Dashboard',
      description: 'Central de controle dos seus treinos',
      icon: <BarChart3 className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>📊 No seu dashboard você encontra:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Próximos treinos:</strong> Sua agenda de exercícios</li>
            <li><strong>Progresso recente:</strong> Evolução das suas metas</li>
            <li><strong>Mensagens:</strong> Comunicação com seu trainer</li>
            <li><strong>Estatísticas:</strong> Resumo do seu desempenho</li>
          </ul>
        </div>
      )
    },
    {
      id: 'workouts',
      title: 'Sistema de Treinos',
      description: 'Treinos personalizados pelo seu trainer',
      icon: <Dumbbell className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>💪 Seus treinos incluem:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Exercícios detalhados:</strong> Com vídeos e instruções</li>
            <li><strong>Séries e repetições:</strong> Programação específica</li>
            <li><strong>Registro de progresso:</strong> Anote seus resultados</li>
            <li><strong>Histórico completo:</strong> Acompanhe sua evolução</li>
          </ul>
        </div>
      )
    },
    {
      id: 'communication',
      title: 'Comunicação com Trainer',
      description: 'Tire dúvidas e receba orientações',
      icon: <MessageSquare className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>💬 Mantenha contato com seu trainer:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Chat direto:</strong> Mensagens em tempo real</li>
            <li><strong>Compartilhamento:</strong> Envie fotos do progresso</li>
            <li><strong>Agendamentos:</strong> Marque sessões presenciais</li>
            <li><strong>Feedback:</strong> Receba avaliações personalizadas</li>
          </ul>
        </div>
      )
    },
    {
      id: 'profile',
      title: 'Seu Perfil',
      description: 'Mantenha seus dados atualizados',
      icon: <Users className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>👤 No seu perfil você pode:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Atualizar dados:</strong> Peso, medidas, objetivos</li>
            <li><strong>Foto de perfil:</strong> Personalize sua conta</li>
            <li><strong>Configurações:</strong> Ajuste notificações</li>
            <li><strong>Histórico médico:</strong> Mantenha informações seguras</li>
          </ul>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">✨ Pronto para começar!</p>
            <p className="text-green-700">Agora você já sabe o essencial. Vamos treinar?</p>
          </div>
        </div>
      )
    }
  ];

  // Tutorial steps para trainers
  const trainerSteps: TutorialStep[] = [
    {
      id: 'welcome',
      title: 'Bem-vindo, Personal Trainer!',
      description: 'Gerencie seus alunos com facilidade',
      icon: <Star className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>🏆 Parabéns por escolher nossa plataforma para gerenciar seus alunos!</p>
          <p>Este tutorial vai mostrar como usar todas as ferramentas disponíveis.</p>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-purple-800 font-medium">🚀 Vamos começar!</p>
            <p className="text-purple-700">Você tem acesso a ferramentas profissionais completas.</p>
          </div>
        </div>
      )
    },
    {
      id: 'students',
      title: 'Gestão de Alunos',
      description: 'Acompanhe todos os seus estudantes',
      icon: <Users className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>👥 Gerencie seus alunos:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Lista completa:</strong> Visualize todos os alunos</li>
            <li><strong>Status individual:</strong> Acompanhe progresso</li>
            <li><strong>Convites:</strong> Adicione novos alunos</li>
            <li><strong>Aprovações:</strong> Aceite solicitações</li>
          </ul>
        </div>
      )
    },
    {
      id: 'workouts',
      title: 'Criação de Treinos',
      description: 'Monte treinos personalizados',
      icon: <Dumbbell className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>💪 Crie treinos eficazes:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Templates:</strong> Use modelos pré-definidos</li>
            <li><strong>Personalização:</strong> Adapte para cada aluno</li>
            <li><strong>Biblioteca:</strong> Acesso a +500 exercícios</li>
            <li><strong>Programação:</strong> Defina séries, reps e cargas</li>
          </ul>
        </div>
      )
    },
    {
      id: 'tracking',
      title: 'Acompanhamento',
      description: 'Monitore o progresso dos alunos',
      icon: <BarChart3 className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>📈 Ferramentas de acompanhamento:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Relatórios:</strong> Análises detalhadas</li>
            <li><strong>Gráficos:</strong> Visualização do progresso</li>
            <li><strong>Metas:</strong> Defina e acompanhe objetivos</li>
            <li><strong>Avaliações:</strong> Registre medidas e fotos</li>
          </ul>
        </div>
      )
    },
    {
      id: 'communication',
      title: 'Comunicação Eficaz',
      description: 'Mantenha contato direto com alunos',
      icon: <MessageSquare className="w-6 h-6" />,
      content: (
        <div className="space-y-4">
          <p>💬 Comunicação profissional:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Chat individual:</strong> Fale com cada aluno</li>
            <li><strong>Grupos:</strong> Mensagens para turmas</li>
            <li><strong>Agendamentos:</strong> Marque consultas</li>
            <li><strong>Notificações:</strong> Lembre sobre treinos</li>
          </ul>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">🎯 Pronto para atuar!</p>
            <p className="text-green-700">Agora você tem todas as ferramentas necessárias!</p>
          </div>
        </div>
      )
    }
  ];

  const steps = userRole === 'student' ? studentSteps : trainerSteps;
  const progress = ((currentStep + 1) / steps.length) * 100;

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setCompletedSteps(prev => new Set([...prev, steps[currentStep].id]));
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setCompletedSteps(prev => new Set([...prev, steps[currentStep].id]));
    onComplete();
  };

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="absolute right-2 top-2"
          >
            <X className="w-4 h-4" />
          </Button>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              {currentStepData.icon}
            </div>
            <CardTitle className="text-2xl">{currentStepData.title}</CardTitle>
            <CardDescription>{currentStepData.description}</CardDescription>
          </div>

          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">Progresso do Tutorial</span>
              <span className="text-sm font-medium">{currentStep + 1} de {steps.length}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step Content */}
          <div className="min-h-[200px]">
            {currentStepData.content}
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center space-x-2">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index <= currentStep
                    ? 'bg-primary'
                    : 'bg-gray-200'
                } ${completedSteps.has(step.id) ? 'bg-green-500' : ''}`}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center pt-4 border-t">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            <div className="flex space-x-2">
              <Button variant="ghost" onClick={handleClose}>
                Pular Tutorial
              </Button>
              
              {isLastStep ? (
                <Button
                  onClick={handleComplete}
                  className="flex items-center"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Concluir Tutorial
                </Button>
              ) : (
                <Button
                  onClick={nextStep}
                  className="flex items-center"
                >
                  Próximo
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TutorialGuide;
