import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

export function ProgressCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-lg">
          <TrendingUp className="w-5 h-5 text-secondary mr-2" />
          Progresso
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Peso Atual</span>
              <span className="font-medium">75.2 kg</span>
            </div>
            <div className="text-xs text-green-600">-2.1 kg este mês</div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>% Gordura</span>
              <span className="font-medium">18.5%</span>
            </div>
            <div className="text-xs text-green-600">-1.2% este mês</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
