// ===== FORMULÁRIO DE CRIAÇÃO DE EXERCÍCIO =====
// Baseado nas imagens: formulário, mídia, favoritos
// Seguindo @/regras: tipagem robusta, componente focado

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Save, ArrowLeft, Plus, Upload, Video, Star, Target,
  Dumbbell, Heart, Zap, Clock, Trash2, X
} from 'lucide-react';

interface ExerciseForm {
  name: string;
  description: string;
  category: string;
  muscleGroups: string[];
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  calories: number;
  instructions: string[];
  tips: string[];
  variations: string[];
  videoUrl: string;
  isFavorite: boolean;
  isPublic: boolean;
  tags: string[];
}

const CreateExercise: React.FC = () => {
  const [, setLocation] = useLocation();
  const [newInstruction, setNewInstruction] = useState('');
  const [newTip, setNewTip] = useState('');
  const [newTag, setNewTag] = useState('');
  
  const [exerciseForm, setExerciseForm] = useState<ExerciseForm>({
    name: '', description: '', category: 'Peito', muscleGroups: [],
    equipment: 'Barra', difficulty: 'beginner', duration: 30, calories: 100,
    instructions: [], tips: [], variations: [], videoUrl: '',
    isFavorite: false, isPublic: true, tags: []
  });

  const categories = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio'];
  const muscleGroups = ['Peitoral', 'Latíssimo', 'Trapézio', 'Quadríceps', 'Glúteos', 'Deltoides', 'Bíceps', 'Tríceps', 'Core'];
  const equipmentOptions = ['Barra', 'Halter', 'Máquina', 'Corpo livre', 'Elástico', 'Kettlebell'];

  const addInstruction = () => {
    if (newInstruction.trim()) {
      setExerciseForm(prev => ({ ...prev, instructions: [...prev.instructions, newInstruction.trim()] }));
      setNewInstruction('');
    }
  };

  const removeInstruction = (index: number) => {
    setExerciseForm(prev => ({ ...prev, instructions: prev.instructions.filter((_, i) => i !== index) }));
  };

  const addTip = () => {
    if (newTip.trim()) {
      setExerciseForm(prev => ({ ...prev, tips: [...prev.tips, newTip.trim()] }));
      setNewTip('');
    }
  };

  const addTag = () => {
    if (newTag.trim() && !exerciseForm.tags.includes(newTag.trim())) {
      setExerciseForm(prev => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setExerciseForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const toggleMuscleGroup = (muscle: string) => {
    setExerciseForm(prev => ({
      ...prev,
      muscleGroups: prev.muscleGroups.includes(muscle)
        ? prev.muscleGroups.filter(m => m !== muscle)
        : [...prev.muscleGroups, muscle]
    }));
  };

  const handleSave = () => {
    console.log('Saving exercise:', exerciseForm);
    setLocation('/trainer/exercises');
  };

  const headerActions = [
    { id: 'save', label: 'Salvar', icon: Save, variant: 'default' as const, onClick: handleSave },
    { id: 'back', label: 'Voltar', icon: ArrowLeft, variant: 'outline' as const, onClick: () => setLocation('/trainer/exercises') }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/trainer/dashboard' },
    { label: 'Exercícios', path: '/trainer/exercises' },
    { label: 'Criar Exercício', active: true }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Criar Novo Exercício" subtitle="Adicione à sua biblioteca" breadcrumbs={breadcrumbs} actions={headerActions} showSearch={false} />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Informações Básicas */}
            <Card>
              <CardHeader><CardTitle>Informações Básicas</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nome do Exercício*</Label>
                    <Input value={exerciseForm.name} onChange={(e) => setExerciseForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Ex: Supino Reto" />
                  </div>
                  <div className="space-y-2">
                    <Label>Categoria*</Label>
                    <Select value={exerciseForm.category} onValueChange={(value) => setExerciseForm(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Descrição*</Label>
                  <Textarea value={exerciseForm.description} onChange={(e) => setExerciseForm(prev => ({ ...prev, description: e.target.value }))} placeholder="Descreva o exercício..." className="min-h-[100px]" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Equipamento</Label>
                    <Select value={exerciseForm.equipment} onValueChange={(value) => setExerciseForm(prev => ({ ...prev, equipment: value }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{equipmentOptions.map(eq => <SelectItem key={eq} value={eq}>{eq}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Dificuldade</Label>
                    <Select value={exerciseForm.difficulty} onValueChange={(value: any) => setExerciseForm(prev => ({ ...prev, difficulty: value }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Iniciante</SelectItem>
                        <SelectItem value="intermediate">Intermediário</SelectItem>
                        <SelectItem value="advanced">Avançado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Duração (min)</Label>
                    <Input type="number" value={exerciseForm.duration} onChange={(e) => setExerciseForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Grupos Musculares */}
            <Card>
              <CardHeader><CardTitle>Grupos Musculares</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {muscleGroups.map(muscle => (
                    <div key={muscle} className="flex items-center space-x-2">
                      <Checkbox checked={exerciseForm.muscleGroups.includes(muscle)} onCheckedChange={() => toggleMuscleGroup(muscle)} />
                      <Label className="text-sm">{muscle}</Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Instruções */}
            <Card>
              <CardHeader><CardTitle>Instruções</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input value={newInstruction} onChange={(e) => setNewInstruction(e.target.value)} placeholder="Digite um passo..." onKeyPress={(e) => e.key === 'Enter' && addInstruction()} />
                  <Button onClick={addInstruction}><Plus className="h-4 w-4" /></Button>
                </div>
                <div className="space-y-2">
                  {exerciseForm.instructions.map((instruction, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                      <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm">{index + 1}</span>
                      <span className="flex-1">{instruction}</span>
                      <Button variant="ghost" size="sm" onClick={() => removeInstruction(index)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Dicas */}
            <Card>
              <CardHeader><CardTitle>Dicas</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input value={newTip} onChange={(e) => setNewTip(e.target.value)} placeholder="Digite uma dica..." onKeyPress={(e) => e.key === 'Enter' && addTip()} />
                  <Button onClick={addTip}><Plus className="h-4 w-4" /></Button>
                </div>
                <div className="space-y-2">
                  {exerciseForm.tips.map((tip, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg bg-yellow-50">
                      <span>💡</span>
                      <span className="flex-1">{tip}</span>
                      <Button variant="ghost" size="sm" onClick={() => setExerciseForm(prev => ({ ...prev, tips: prev.tips.filter((_, i) => i !== index) }))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tags e Configurações */}
            <Card>
              <CardHeader><CardTitle>Tags e Configurações</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Digite uma tag..." onKeyPress={(e) => e.key === 'Enter' && addTag()} />
                  <Button onClick={addTag}><Plus className="h-4 w-4" /></Button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {exerciseForm.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="flex items-center gap-1">
                      {tag}<X className="h-3 w-3 cursor-pointer" onClick={() => removeTag(tag)} />
                    </Badge>
                  ))}
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div><Label>Marcar como Favorito</Label><p className="text-sm text-gray-600">Exercício aparecerá na lista de favoritos</p></div>
                    <Switch checked={exerciseForm.isFavorite} onCheckedChange={(checked) => setExerciseForm(prev => ({ ...prev, isFavorite: checked }))} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div><Label>Exercício Público</Label><p className="text-sm text-gray-600">Disponível para outros treinadores</p></div>
                    <Switch checked={exerciseForm.isPublic} onCheckedChange={(checked) => setExerciseForm(prev => ({ ...prev, isPublic: checked }))} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            <Card>
              <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
              <CardContent>
                <div className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{exerciseForm.name || 'Nome do Exercício'}</h3>
                      <p className="text-sm text-gray-600">{exerciseForm.description || 'Descrição...'}</p>
                    </div>
                    {exerciseForm.isFavorite && <Heart className="h-5 w-5 fill-red-500 text-red-500" />}
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-blue-100 text-blue-800 capitalize">{exerciseForm.difficulty}</Badge>
                    <Badge variant="outline">{exerciseForm.category}</Badge>
                    <Badge variant="outline">{exerciseForm.equipment}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{exerciseForm.duration}min</span>
                    <span className="flex items-center gap-1"><Zap className="h-4 w-4" />{exerciseForm.calories}cal</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default CreateExercise;
