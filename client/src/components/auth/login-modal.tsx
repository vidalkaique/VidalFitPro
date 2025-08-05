import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { GraduationCap, Presentation, LogIn, X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  userType: 'student' | 'personal_trainer';
}

export function LoginModal({ isOpen, onClose, userType }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { success, error } = await login(email, password);
    
    if (success) {
      toast({
        title: "Login realizado com sucesso!",
        description: "Redirecionando para seu dashboard...",
      });
      onClose();
    } else {
      toast({
        variant: "destructive",
        title: "Erro no login",
        description: error || "Credenciais inválidas",
      });
    }
    
    setIsLoading(false);
  };

  const isStudent = userType === 'student';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="sr-only">
          {isStudent ? 'Login do Aluno' : 'Login do Professor'}
        </DialogTitle>
        <div className="flex justify-between items-center mb-6">
          <div className="text-center flex-1">
            {isStudent ? (
              <GraduationCap className="w-12 h-12 text-primary mx-auto mb-4" />
            ) : (
              <Presentation className="w-12 h-12 text-primary mx-auto mb-4" />
            )}
            <h2 className="text-3xl font-bold text-gray-800">
              {isStudent ? 'Login do Aluno' : 'Login do Professor'}
            </h2>
            <p className="text-gray-600 mt-2">
              {isStudent ? 'Acesse sua área de treinos' : 'Acesse o painel administrativo'}
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="password" className="text-sm font-medium text-gray-700">
              Senha
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>
          
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300"
          >
            <LogIn className="w-4 h-4 mr-2" />
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Button>
          
          <div className="text-center">
            <a href="#" className="text-primary hover:underline text-sm">
              Esqueceu sua senha?
            </a>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
