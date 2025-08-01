import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Play } from 'lucide-react';

export function WorkoutCard() {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <Calendar className="w-6 h-6 text-primary mr-2" />
          Treino de Hoje
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-6 text-white mb-4">
          <h3 className="text-2xl font-bold mb-2">Treino de Peito e Tríceps</h3>
          <p className="opacity-90">Foco em hipertrofia com exercícios compostos</p>
          <div className="flex items-center mt-4 space-x-2">
            <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">45 min</span>
            <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">8 exercícios</span>
          </div>
        </div>
        
        {/* Exercise List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-semibold mr-4">
                1
              </div>
              <div>
                <h4 className="font-medium">Supino Reto</h4>
                <p className="text-sm text-gray-600">4x8-12</p>
              </div>
            </div>
            <Button size="sm" className="text-primary hover:text-primary/80 bg-transparent hover:bg-primary/10">
              <Play className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-semibold mr-4">
                2
              </div>
              <div>
                <h4 className="font-medium">Inclinado com Halteres</h4>
                <p className="text-sm text-gray-600">3x10-15</p>
              </div>
            </div>
            <Button size="sm" className="text-primary hover:text-primary/80 bg-transparent hover:bg-primary/10">
              <Play className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center text-white font-semibold mr-4">
                3
              </div>
              <div>
                <h4 className="font-medium">Crucifixo</h4>
                <p className="text-sm text-gray-600">3x12-15</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" className="text-gray-400">
              <Play className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
