import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import OnboardingWizard from '@/components/onboarding/onboarding-wizard';
import { toast } from 'sonner';

interface OnboardingData {
  age?: number;
  weight?: number;
  height?: number;
  primaryGoal?: string;
  fitnessLevel?: string;
  workoutFrequency?: string;
  preferredWorkoutTime?: string;
  injuries?: string;
  medications?: string;
}

const OnboardingPage: React.FC = () => {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  // Redirecionar se usuário não estiver logado
  useEffect(() => {
    if (!user) {
      setLocation('/');
    }
  }, [user, setLocation]);

  const handleOnboardingComplete = async (data: OnboardingData) => {
    setIsLoading(true);
    
    try {
      console.log('📝 Salvando dados de onboarding:', data);
      
      // Salvar dados via API backend
      const response = await fetch(`/api/users/${user?.id}/onboarding`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          completedAt: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao salvar dados de onboarding');
      }

      const result = await response.json();
      console.log('✅ Onboarding salvo:', result);

      toast.success('Configuração inicial concluída com sucesso!');
      
      // Redirecionar para dashboard apropriado
      if (user?.role === 'student') {
        setLocation('/dashboard/student');
      } else {
        setLocation('/dashboard/admin');
      }
      
    } catch (error) {
      console.error('❌ Erro ao salvar onboarding:', error);
      toast.error('Erro ao salvar configurações. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipOnboarding = () => {
    toast.info('Você pode configurar seu perfil a qualquer momento!');
    
    // Redirecionar para dashboard apropriado
    if (user?.role === 'student') {
      setLocation('/dashboard/student');
    } else {
      setLocation('/dashboard/admin');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <OnboardingWizard
      onComplete={handleOnboardingComplete}
      onSkip={handleSkipOnboarding}
    />
  );
};

export default OnboardingPage;
