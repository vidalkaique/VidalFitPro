import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkoutCard } from '@/components/student/workout-card';
import { ProgressCard } from '@/components/student/progress-card';
import { 
  Dumbbell, 
  LogOut, 
  Calendar, 
  TrendingUp, 
  Clock, 
  MessageCircle,
  Play,
  User
} from 'lucide-react';
import { Link } from 'wouter';

export default function StudentDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Dumbbell className="w-8 h-8 text-primary mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">MFITpersonal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">{user?.username}</span>
              <Link href="/profile">
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="text-gray-500 hover:text-gray-700"
                  title="Meu Perfil"
                >
                  <User className="w-5 h-5" />
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={logout}
                className="text-gray-500 hover:text-gray-700"
                title="Sair"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2">
            <WorkoutCard />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <ProgressCard />

            {/* Next Session */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Clock className="w-5 h-5 text-warning mr-2" />
                  Próxima Sessão
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="text-sm text-gray-600 mb-1">Amanhã, 14:00</div>
                  <div className="font-medium">Prof. Maria Santos</div>
                  <div className="text-sm text-gray-600 mt-2">Avaliação Física</div>
                  <Button 
                    variant="outline" 
                    className="w-full mt-3 border-primary text-primary hover:bg-primary hover:text-white"
                  >
                    Ver Detalhes
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Messages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <MessageCircle className="w-5 h-5 text-primary mr-2" />
                  Mensagens
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">M</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Prof. Maria</div>
                      <div className="text-sm text-gray-600">Lembre-se de manter a hidratação durante o treino!</div>
                      <div className="text-xs text-gray-400 mt-1">2h atrás</div>
                    </div>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full mt-4 border-primary text-primary hover:bg-primary hover:text-white"
                >
                  Ver Todas
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
