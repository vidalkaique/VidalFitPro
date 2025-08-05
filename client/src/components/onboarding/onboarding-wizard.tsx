import React, { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { 
  ChevronRight, 
  ChevronLeft, 
  User, 
  Target, 
  Dumbbell, 
  Calendar,
  Check,
  Star
} from 'lucide-react';

interface OnboardingData {
  // Dados pessoais
  age?: number;
  weight?: number;
  height?: number;
  
  // Objetivos
  primaryGoal?: string;
  fitnessLevel?: string;
  
  // Preferências
  workoutFrequency?: string;
  preferredWorkoutTime?: string;
  
  // Histórico de saúde
  injuries?: string;
  medications?: string;
}

interface OnboardingWizardProps {
  onComplete: (data: OnboardingData) => void;
  onSkip: () => void;
}

const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete, onSkip }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({});
  const [isLoading, setIsLoading] = useState(false);

  const totalSteps = user?.role === 'student' ? 4 : 3;
  const progress = (currentStep / totalSteps) * 100;

  const updateData = (field: keyof OnboardingData, value: any) => {
    setOnboardingData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simular API
      onComplete(onboardingData);
      toast.success('Configuração inicial concluída com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar configurações');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Dados Pessoais</CardTitle>
              <CardDescription>
                Vamos coletar algumas informações básicas para personalizar sua experiência
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Idade</Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="25"
                    value={onboardingData.age || ''}
                    onChange={(e) => updateData('age', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Peso (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    placeholder="70"
                    value={onboardingData.weight || ''}
                    onChange={(e) => updateData('weight', parseInt(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Altura (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    placeholder="175"
                    value={onboardingData.height || ''}
                    onChange={(e) => updateData('height', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Seus Objetivos</CardTitle>
              <CardDescription>
                Qual é seu principal objetivo com o treinamento?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Objetivo Principal</Label>
                <Select 
                  value={onboardingData.primaryGoal || ''} 
                  onValueChange={(value) => updateData('primaryGoal', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione seu objetivo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="perder-peso">Perder Peso</SelectItem>
                    <SelectItem value="ganhar-massa">Ganhar Massa Muscular</SelectItem>
                    <SelectItem value="manter-forma">Manter Forma Física</SelectItem>
                    <SelectItem value="melhorar-forca">Melhorar Força</SelectItem>
                    <SelectItem value="melhorar-resistencia">Melhorar Resistência</SelectItem>
                    <SelectItem value="reabilitacao">Reabilitação</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Nível de Experiência</Label>
                <Select 
                  value={onboardingData.fitnessLevel || ''} 
                  onValueChange={(value) => updateData('fitnessLevel', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione seu nível" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="iniciante">Iniciante</SelectItem>
                    <SelectItem value="intermediario">Intermediário</SelectItem>
                    <SelectItem value="avancado">Avançado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        );

      case 3:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Preferências de Treino</CardTitle>
              <CardDescription>
                Vamos configurar sua rotina ideal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Frequência Semanal</Label>
                <Select 
                  value={onboardingData.workoutFrequency || ''} 
                  onValueChange={(value) => updateData('workoutFrequency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Quantas vezes por semana?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2x">2x por semana</SelectItem>
                    <SelectItem value="3x">3x por semana</SelectItem>
                    <SelectItem value="4x">4x por semana</SelectItem>
                    <SelectItem value="5x">5x por semana</SelectItem>
                    <SelectItem value="6x">6x por semana</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Horário Preferido</Label>
                <Select 
                  value={onboardingData.preferredWorkoutTime || ''} 
                  onValueChange={(value) => updateData('preferredWorkoutTime', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Quando prefere treinar?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manha">Manhã (6h-12h)</SelectItem>
                    <SelectItem value="tarde">Tarde (12h-18h)</SelectItem>
                    <SelectItem value="noite">Noite (18h-22h)</SelectItem>
                    <SelectItem value="flexivel">Flexível</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        );

      case 4:
        return user?.role === 'student' ? (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Dumbbell className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Histórico de Saúde</CardTitle>
              <CardDescription>
                Informações importantes para sua segurança
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="injuries">Lesões ou Limitações</Label>
                <Textarea
                  id="injuries"
                  placeholder="Descreva lesões anteriores, limitações físicas ou áreas que requerem cuidado especial..."
                  value={onboardingData.injuries || ''}
                  onChange={(e) => updateData('injuries', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="medications">Medicamentos</Label>
                <Textarea
                  id="medications"
                  placeholder="Liste medicamentos em uso ou condições médicas relevantes..."
                  value={onboardingData.medications || ''}
                  onChange={(e) => updateData('medications', e.target.value)}
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Importante:</strong> Sempre consulte um médico antes de iniciar qualquer programa de exercícios, especialmente se você tem condições médicas pré-existentes.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null;

      default:
        return null;
    }
  };

  const renderSuccessStep = () => (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <CardTitle className="text-2xl text-green-700">Configuração Concluída!</CardTitle>
        <CardDescription>
          Sua conta foi configurada com sucesso. Você já pode começar a usar o sistema!
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="flex items-center justify-center space-x-1 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
        <Button onClick={() => onComplete(onboardingData)} size="lg" className="min-w-[200px]">
          Começar a Usar o Sistema
        </Button>
      </CardContent>
    </Card>
  );

  if (currentStep > totalSteps) {
    return renderSuccessStep();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Progress Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bem-vindo ao MFITpersonal! 👋
          </h1>
          <p className="text-gray-600 mb-4">
            Vamos configurar sua conta em alguns passos simples
          </p>
          <div className="max-w-md mx-auto mb-2">
            <Progress value={progress} className="h-2" />
          </div>
          <p className="text-sm text-gray-500">
            Passo {currentStep} de {totalSteps}
          </p>
        </div>

        {/* Step Content */}
        <div className="mb-8">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center max-w-2xl mx-auto">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Anterior
          </Button>

          <div className="flex space-x-2">
            <Button variant="ghost" onClick={onSkip}>
              Pular Configuração
            </Button>
            
            {currentStep === totalSteps ? (
              <Button
                onClick={handleComplete}
                disabled={isLoading}
                className="flex items-center min-w-[120px]"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Concluir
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
      </div>
    </div>
  );
};

export default OnboardingWizard;
