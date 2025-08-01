import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dumbbell, GraduationCap, Presentation } from 'lucide-react';
import { LoginModal } from '@/components/auth/login-modal';
import { Link } from 'wouter';

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);
  const [userType, setUserType] = useState<'student' | 'trainer'>('student');

  const handleUserTypeSelect = (type: 'student' | 'trainer') => {
    setUserType(type);
    setShowLogin(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* Background with overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center" 
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=1080')"
        }}
      />
      <div className="absolute inset-0 bg-black bg-opacity-50" />
      
      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-2xl mx-auto">
        <Card className="glass-effect rounded-3xl p-12 shadow-2xl backdrop-blur-sm bg-white/95 border border-white/20">
          <div className="mb-8">
            <Dumbbell className="w-16 h-16 text-primary mx-auto mb-4" />
            <h1 className="text-5xl font-bold text-gray-800 mb-4">MFITpersonal</h1>
            <p className="text-xl text-gray-600 mb-8">Sistema completo de gestão fitness para alunos e professores</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Button 
                onClick={() => handleUserTypeSelect('student')}
                className="w-full py-6 px-8 bg-gradient-to-r from-primary to-secondary text-white text-xl font-semibold rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
                size="lg"
              >
                <GraduationCap className="w-6 h-6 mr-3" />
                Entrar como Aluno
              </Button>
              <Link href="/register/student">
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-all duration-200">
                  Criar Conta de Aluno
                </Button>
              </Link>
            </div>
            
            <div className="space-y-3">
              <Button 
                onClick={() => handleUserTypeSelect('trainer')}
                variant="outline"
                className="w-full py-6 px-8 bg-secondary text-white text-xl font-semibold rounded-2xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 border-2 border-secondary hover:border-secondary"
                size="lg"
              >
                <Presentation className="w-6 h-6 mr-3" />
                Entrar como Professor
              </Button>
              <Link href="/register/trainer">
                <Button variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary hover:text-white transition-all duration-200">
                  Criar Conta de Professor
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <LoginModal 
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        userType={userType}
      />
    </div>
  );
}
