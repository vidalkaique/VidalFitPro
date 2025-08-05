import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  Play, Pause, Square, Clock, CheckCircle, SkipForward,
  Dumbbell, Timer, Target, TrendingUp, Edit3, Save,
  Volume2, VolumeX, RotateCcw, Plus, Minus
} from 'lucide-react';
import { workoutService } from '@/services/supabase-api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Exercise {
  id: number;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number;
  restTime: number;
  notes?: string;
  instructions?: string[];
  tips?: string[];
}

interface WorkoutExecution {
  id: number;
  workoutId: number;
  workoutTitle: string;
  exercises: Exercise[];
  studentId: number;
  startedAt?: string;
  completedAt?: string;
  totalDuration?: number;
  status: 'not_started' | 'in_progress' | 'paused' | 'completed';
}

interface ExerciseLog {
  exerciseId: number;
  setNumber: number;
  reps: number;
  weight?: number;
  duration?: number;
  completed: boolean;
  notes?: string;
}

interface WorkoutExecutionProps {
  workoutId: number;
  userId: number;
  onComplete?: (execution: WorkoutExecution) => void;
  onCancel?: () => void;
}

const WorkoutExecution: React.FC<WorkoutExecutionProps> = ({ 
  workoutId, 
  userId, 
  onComplete, 
  onCancel 
}) => {
  const [execution, setExecution] = useState<WorkoutExecution | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [isRestMode, setIsRestMode] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [workoutTimer, setWorkoutTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentSetData, setCurrentSetData] = useState({ reps: 0, weight: 0, duration: 0 });
  const [exerciseNotes, setExerciseNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const restTimerRef = useRef<NodeJS.Timeout>();
  const workoutTimerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    loadWorkoutExecution();
  }, [workoutId]);

  useEffect(() => {
    if (isTimerRunning) {
      workoutTimerRef.current = setInterval(() => {
        setWorkoutTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (workoutTimerRef.current) {
        clearInterval(workoutTimerRef.current);
      }
    }

    return () => {
      if (workoutTimerRef.current) {
        clearInterval(workoutTimerRef.current);
      }
    };
  }, [isTimerRunning]);

  useEffect(() => {
    if (isRestMode && restTimer > 0) {
      restTimerRef.current = setTimeout(() => {
        setRestTimer(prev => {
          if (prev === 1) {
            setIsRestMode(false);
            if (soundEnabled) {
              playNotificationSound();
            }
            toast.success('Descanso finalizado! Próxima série.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (restTimerRef.current) {
        clearTimeout(restTimerRef.current);
      }
    };
  }, [isRestMode, restTimer, soundEnabled]);

  const queryClient = useQueryClient();

  // Query para carregar treino
  const {
    data: execution,
    isLoading,
    error
  } = useQuery({
    queryKey: ['workout-execution', workoutId],
    queryFn: async () => {
      console.log('💪 Carregando treino do Supabase:', workoutId);
      
      try {
        const response = await workoutService.getWorkoutById(workoutId);
        
        if (!response.success) {
          throw new Error(response.error || 'Erro ao carregar treino');
        }
        
        const workoutData = response.data;
        if (!workoutData) {
          throw new Error('Treino não encontrado');
        }
        
        // Converter para formato de execução
        const executionData: WorkoutExecution = {
          id: workoutData.id,
          workoutId: workoutData.id,
          workoutTitle: workoutData.title,
          exercises: workoutData.exercises || [],
          studentId: userId,
          status: 'not_started'
        };
        
        console.log('✅ Treino carregado do Supabase:', executionData);
        return executionData;
      } catch (error) {
        console.error('❌ Erro ao carregar treino:', error);
        throw error;
      }
    },
    enabled: !!workoutId,
    staleTime: 1000 * 60 * 10 // 10 minutos
  });

  // Mutation para salvar progresso de execução
  const saveExecutionMutation = useMutation({
    mutationFn: async (executionData: any) => {
      console.log('💾 Salvando progresso de execução:', executionData);
      
      const response = await workoutService.saveWorkoutExecution({
        workoutId,
        studentId: userId,
        exerciseLogs,
        status: execution?.status,
        startedAt: execution?.startedAt,
        completedAt: executionData.completedAt,
        totalDuration: workoutTimer
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Erro ao salvar progresso');
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-execution'] });
      console.log('✅ Progresso salvo com sucesso');
    },
    onError: (error: any) => {
      console.error('❌ Erro ao salvar progresso:', error);
      toast.error('Erro ao salvar progresso do treino');
    }
  });

  // Inicializar logs quando treino for carregado
  useEffect(() => {
    if (execution?.exercises) {
      const initialLogs: ExerciseLog[] = [];
      execution.exercises.forEach(exercise => {
        for (let set = 1; set <= exercise.sets; set++) {
          initialLogs.push({
            exerciseId: exercise.id,
            setNumber: set,
            reps: exercise.reps,
            weight: exercise.weight,
            duration: exercise.duration,
            completed: false
          });
        }
      });
      setExerciseLogs(initialLogs);

      // Inicializar dados da série atual
      if (execution.exercises.length > 0) {
        const firstExercise = execution.exercises[0];
        setCurrentSetData({
          reps: firstExercise.reps,
          weight: firstExercise.weight || 0,
          duration: firstExercise.duration || 0
        });
      }
    }
  }, [execution]);

  const startWorkout = () => {
    if (!execution) return;

    const updatedExecution = {
      ...execution,
      status: 'in_progress' as const,
      startedAt: new Date().toISOString()
    };
    
    setIsTimerRunning(true);
    toast.success('Treino iniciado! Boa sorte!');
    
    // Salvar início do treino
    saveExecutionMutation.mutate({ 
      status: 'in_progress',
      startedAt: updatedExecution.startedAt 
    });
  };

  const pauseWorkout = () => {
    setIsTimerRunning(false);
    setExecution(prev => prev ? { ...prev, status: 'paused' } : null);
    toast.info('Treino pausado');
  };

  const resumeWorkout = () => {
    setIsTimerRunning(true);
    setExecution(prev => prev ? { ...prev, status: 'in_progress' } : null);
    toast.success('Treino retomado!');
  };

  const completeSet = () => {
    if (!execution) return;

    const currentExercise = execution.exercises[currentExerciseIndex];
    const logIndex = exerciseLogs.findIndex(log => 
      log.exerciseId === currentExercise.id && 
      log.setNumber === currentSetIndex + 1
    );

    if (logIndex !== -1) {
      const updatedLogs = [...exerciseLogs];
      updatedLogs[logIndex] = {
        ...updatedLogs[logIndex],
        reps: currentSetData.reps,
        weight: currentSetData.weight || undefined,
        duration: currentSetData.duration || undefined,
        completed: true,
        notes: exerciseNotes || undefined
      };
      setExerciseLogs(updatedLogs);
    }

    // Verificar se é a última série do exercício
    if (currentSetIndex + 1 >= currentExercise.sets) {
      // Último set do exercício
      if (currentExerciseIndex + 1 >= execution.exercises.length) {
        // Último exercício - finalizar treino
        completeWorkout();
        return;
      } else {
        // Próximo exercício
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSetIndex(0);
        const nextExercise = execution.exercises[currentExerciseIndex + 1];
        setCurrentSetData({
          reps: nextExercise.reps,
          weight: nextExercise.weight || 0,
          duration: nextExercise.duration || 0
        });
        setExerciseNotes('');
        toast.success(`Exercício concluído! Próximo: ${nextExercise.name}`);
      }
    } else {
      // Próxima série
      setCurrentSetIndex(prev => prev + 1);
      setExerciseNotes('');
      
      // Iniciar descanso
      if (currentExercise.restTime > 0) {
        setRestTimer(currentExercise.restTime);
        setIsRestMode(true);
        toast.info(`Série concluída! Descanso: ${currentExercise.restTime}s`);
      }
    }
  };

  const completeWorkout = () => {
    if (!execution) return;

    const completedAt = new Date().toISOString();
    const completedExecution: WorkoutExecution = {
      ...execution,
      status: 'completed',
      completedAt,
      totalDuration: workoutTimer
    };

    setIsTimerRunning(false);
    
    // Salvar conclusão do treino
    saveExecutionMutation.mutate({ 
      status: 'completed',
      completedAt,
      totalDuration: workoutTimer 
    });
    
    toast.success('🎉 Parabéns! Treino concluído com sucesso!');
    
    if (onComplete) {
      onComplete(completedExecution);
    }
  };

  const skipRest = () => {
    setRestTimer(0);
    setIsRestMode(false);
    toast.info('Descanso pulado');
  };

  const playNotificationSound = () => {
    // Em produção, implementar som de notificação
    console.log('🔔 Notificação sonora');
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCompletedSets = (exerciseId: number): number => {
    return exerciseLogs.filter(log => log.exerciseId === exerciseId && log.completed).length;
  };

  const getTotalCompletedSets = (): number => {
    return exerciseLogs.filter(log => log.completed).length;
  };

  const getTotalSets = (): number => {
    return exerciseLogs.length;
  };

  const getWorkoutProgress = (): number => {
    const total = getTotalSets();
    const completed = getTotalCompletedSets();
    return total > 0 ? (completed / total) * 100 : 0;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Treino não encontrado</p>
      </div>
    );
  }

  const currentExercise = execution.exercises[currentExerciseIndex];
  const isWorkoutCompleted = execution.status === 'completed';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header - Workout Info */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center">
                <Dumbbell className="w-6 h-6 mr-3 text-blue-500" />
                {execution.workoutTitle}
              </CardTitle>
              <CardDescription>
                {execution.exercises.length} exercícios • {getTotalSets()} séries totais
              </CardDescription>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSoundEnabled(!soundEnabled)}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              
              {onCancel && (
                <Button variant="outline" onClick={onCancel}>
                  Sair
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Workout Timer & Progress */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="text-2xl font-bold">{formatTime(workoutTimer)}</span>
              </div>
              <p className="text-sm text-gray-500">Tempo Total</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2">
                <Target className="w-5 h-5 text-green-500" />
                <span className="text-2xl font-bold">{getTotalCompletedSets()}/{getTotalSets()}</span>
              </div>
              <p className="text-sm text-gray-500">Séries</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                <span className="text-2xl font-bold">{Math.round(getWorkoutProgress())}%</span>
              </div>
              <p className="text-sm text-gray-500">Progresso</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2">
                <Timer className="w-5 h-5 text-orange-500" />
                <span className="text-2xl font-bold">
                  {isRestMode ? formatTime(restTimer) : '--:--'}
                </span>
              </div>
              <p className="text-sm text-gray-500">Descanso</p>
            </div>
          </div>
          
          <Progress value={getWorkoutProgress()} className="h-2" />
        </CardContent>
      </Card>

      {/* Main Controls */}
      {!isWorkoutCompleted && (
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-center space-x-4">
              {execution.status === 'not_started' && (
                <Button size="lg" onClick={startWorkout} className="px-8">
                  <Play className="w-5 h-5 mr-2" />
                  Iniciar Treino
                </Button>
              )}
              
              {execution.status === 'in_progress' && (
                <Button size="lg" variant="outline" onClick={pauseWorkout} className="px-8">
                  <Pause className="w-5 h-5 mr-2" />
                  Pausar
                </Button>
              )}
              
              {execution.status === 'paused' && (
                <>
                  <Button size="lg" onClick={resumeWorkout} className="px-8">
                    <Play className="w-5 h-5 mr-2" />
                    Retomar
                  </Button>
                  <Button size="lg" variant="outline" onClick={completeWorkout} className="px-8">
                    <Square className="w-5 h-5 mr-2" />
                    Finalizar
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rest Timer */}
      {isRestMode && (
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold mb-2">Tempo de Descanso</h3>
            <div className="text-4xl font-bold text-orange-600 mb-4">
              {formatTime(restTimer)}
            </div>
            <Button onClick={skipRest} variant="outline">
              <SkipForward className="w-4 h-4 mr-2" />
              Pular Descanso
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Current Exercise */}
      {execution.status !== 'not_started' && !isWorkoutCompleted && (
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>
                Exercício {currentExerciseIndex + 1}/{execution.exercises.length}: {currentExercise.name}
              </span>
              <Badge variant="outline">
                Série {currentSetIndex + 1}/{currentExercise.sets}
              </Badge>
            </CardTitle>
            <CardDescription>
              {getCompletedSets(currentExercise.id)}/{currentExercise.sets} séries concluídas
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {/* Exercise Instructions */}
            {currentExercise.instructions && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium mb-2">Instruções:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {currentExercise.instructions.map((instruction, index) => (
                    <li key={index}>{instruction}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Set Data Input */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Repetições</label>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurrentSetData(prev => ({ ...prev, reps: Math.max(0, prev.reps - 1) }))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Input
                    type="number"
                    value={currentSetData.reps}
                    onChange={(e) => setCurrentSetData(prev => ({ 
                      ...prev, 
                      reps: parseInt(e.target.value) || 0 
                    }))}
                    className="text-center"
                  />
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurrentSetData(prev => ({ ...prev, reps: prev.reps + 1 }))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {currentExercise.weight && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Peso (kg)</label>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentSetData(prev => ({ 
                        ...prev, 
                        weight: Math.max(0, prev.weight - 2.5) 
                      }))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      step="0.5"
                      value={currentSetData.weight}
                      onChange={(e) => setCurrentSetData(prev => ({ 
                        ...prev, 
                        weight: parseFloat(e.target.value) || 0 
                      }))}
                      className="text-center"
                    />
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentSetData(prev => ({ ...prev, weight: prev.weight + 2.5 }))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {currentExercise.duration && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Duração (s)</label>
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentSetData(prev => ({ 
                        ...prev, 
                        duration: Math.max(0, prev.duration - 5) 
                      }))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={currentSetData.duration}
                      onChange={(e) => setCurrentSetData(prev => ({ 
                        ...prev, 
                        duration: parseInt(e.target.value) || 0 
                      }))}
                      className="text-center"
                    />
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentSetData(prev => ({ ...prev, duration: prev.duration + 5 }))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2 mb-4">
              <label className="text-sm font-medium">Observações (opcional)</label>
              <Textarea
                placeholder="Como foi a série? Alguma observação..."
                value={exerciseNotes}
                onChange={(e) => setExerciseNotes(e.target.value)}
                rows={2}
              />
            </div>

            {/* Complete Set Button */}
            <Button 
              onClick={completeSet} 
              className="w-full"
              disabled={isRestMode}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Concluir Série
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Workout Completed */}
      {isWorkoutCompleted && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-green-800 mb-2">Treino Concluído!</h3>
            <p className="text-green-700 mb-4">
              Parabéns! Você completou {getTotalCompletedSets()} séries em {formatTime(workoutTimer)}
            </p>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              <div className="bg-white p-3 rounded-lg">
                <p className="text-sm text-gray-500">Duração Total</p>
                <p className="text-lg font-bold">{formatTime(workoutTimer)}</p>
              </div>
              <div className="bg-white p-3 rounded-lg">
                <p className="text-sm text-gray-500">Séries Concluídas</p>
                <p className="text-lg font-bold">{getTotalCompletedSets()}/{getTotalSets()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exercise List - Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Progresso dos Exercícios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {execution.exercises.map((exercise, index) => {
              const completedSets = getCompletedSets(exercise.id);
              const isCurrentExercise = index === currentExerciseIndex;
              
              return (
                <div 
                  key={exercise.id} 
                  className={`p-4 rounded-lg border ${isCurrentExercise ? 'border-blue-300 bg-blue-50' : 'border-gray-200'}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">{exercise.name}</h4>
                    <Badge variant={completedSets === exercise.sets ? "default" : "outline"}>
                      {completedSets}/{exercise.sets}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>
                      {exercise.sets} séries × {exercise.reps} reps
                      {exercise.weight && ` × ${exercise.weight}kg`}
                      {exercise.duration && ` × ${exercise.duration}s`}
                    </span>
                    <span>Descanso: {exercise.restTime}s</span>
                  </div>
                  
                  <Progress 
                    value={(completedSets / exercise.sets) * 100} 
                    className="h-2" 
                  />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WorkoutExecution;
