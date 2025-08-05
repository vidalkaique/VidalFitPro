import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dumbbell, GraduationCap, Presentation } from 'lucide-react';
import { Link } from 'wouter';

export default function Landing() {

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
              <Link href="/login/student">
                <Button className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 transition-all duration-200">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Entrar como Aluno
                </Button>
              </Link>
              <Link href="/register/student">
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-all duration-200">
                  Criar Conta de Aluno
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Presentation className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Personal Trainer</h3>
            <p className="text-gray-600 mb-6">Gerencie alunos, treinos e acompanhe resultados</p>
            <div className="space-y-3">
              <Link href="/login/trainer">
                <Button className="w-full bg-secondary hover:bg-secondary/90 text-white font-semibold py-3 transition-all duration-200">
                  <Presentation className="w-5 h-5 mr-2" />
                  Entrar como Professor
                </Button>
              </Link>
              <Link href="/register/trainer">
                <Button variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary hover:text-white transition-all duration-200">
                  Criar Conta de Professor
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
