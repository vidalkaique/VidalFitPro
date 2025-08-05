// ===== AVALIAÇÕES DO ALUNO =====
// Baseado nas imagens: tabs, upload de fotos, estado vazio, histórico
// Seguindo @/regras: tipagem robusta, componente focado, responsivo

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import BaseLayout from '@/components/layout/BaseLayout';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Camera, Upload, FileText, Calendar, Clock, Eye,
  MoreHorizontal, Plus, Download, TrendingUp, Target,
  Weight, Ruler, Activity, Heart, Star, CheckCircle
} from 'lucide-react';

interface Assessment {
  id: string;
  type: 'physical' | 'postural' | 'functional' | 'body_composition';
  title: string;
  date: string;
  status: 'pending' | 'completed' | 'scheduled';
  trainer: string;
  results?: {
    weight?: number;
    bodyFat?: number;
    muscleMass?: number;
    measurements?: Record<string, number>;
    photos?: string[];
    notes?: string;
    score?: number;
  };
  nextAssessment?: string;
}

interface PhotoUpload {
  id: string;
  type: 'front' | 'side' | 'back';
  url: string;
  date: string;
  assessment_id: string;
}

const StudentAssessments: React.FC = () => {
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState('pending');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Mock data - em produção virá da API
  const assessments: Assessment[] = [
    {
      id: '1',
      type: 'body_composition',
      title: 'Avaliação de Composição Corporal',
      date: '2024-01-20',
      status: 'scheduled',
      trainer: 'Carlos Silva',
      nextAssessment: '2024-01-20T10:00:00'
    },
    {
      id: '2',
      type: 'physical',
      title: 'Avaliação Física Completa',
      date: '2024-01-15',
      status: 'completed',
      trainer: 'Carlos Silva',
      results: {
        weight: 84.5,
        bodyFat: 17.8,
        muscleMass: 69.5,
        measurements: {
          chest: 103,
          waist: 86,
          arm: 38.5,
          thigh: 58.5
        },
        score: 8.5,
        notes: 'Excelente progresso! Redução significativa de gordura corporal e ganho de massa muscular.'
      }
    },
    {
      id: '3',
      type: 'postural',
      title: 'Avaliação Postural',
      date: '2024-01-01',
      status: 'completed',
      trainer: 'Carlos Silva',
      results: {
        score: 7.0,
        notes: 'Leve desvio na região lombar. Recomendado exercícios de fortalecimento do core.'
      }
    }
  ];

  const photos: PhotoUpload[] = [
    {
      id: '1',
      type: 'front',
      url: '/placeholder-photo.jpg',
      date: '2024-01-15',
      assessment_id: '2'
    },
    {
      id: '2',
      type: 'side',
      url: '/placeholder-photo.jpg',
      date: '2024-01-15',
      assessment_id: '2'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'completed': return 'Concluída';
      case 'scheduled': return 'Agendada';
      default: return status;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'physical': return 'Física';
      case 'postural': return 'Postural';
      case 'functional': return 'Funcional';
      case 'body_composition': return 'Composição Corporal';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'physical': return Activity;
      case 'postural': return Target;
      case 'functional': return Heart;
      case 'body_composition': return Weight;
      default: return FileText;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime);
    return `${date.toLocaleDateString('pt-BR')} às ${date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;
  };

  const handlePhotoUpload = () => {
    setUploadingPhoto(true);
    // Simular upload
    setTimeout(() => {
      setUploadingPhoto(false);
      console.log('Photo uploaded successfully');
    }, 2000);
  };

  const viewAssessment = (assessmentId: string) => {
    setLocation(`/student/assessments/${assessmentId}`);
  };

  const headerActions = [
    {
      id: 'upload-photos',
      label: 'Upload de Fotos',
      icon: Camera,
      variant: 'default' as const,
      onClick: handlePhotoUpload
    },
    {
      id: 'schedule',
      label: 'Agendar Avaliação',
      icon: Calendar,
      variant: 'outline' as const,
      onClick: () => setLocation('/student/assessments/schedule')
    }
  ];

  const breadcrumbs = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Avaliações', active: true }
  ];

  const filteredAssessments = assessments.filter(assessment => {
    switch (selectedTab) {
      case 'pending': return assessment.status === 'pending' || assessment.status === 'scheduled';
      case 'completed': return assessment.status === 'completed';
      case 'all': return true;
      default: return true;
    }
  });

  const renderAssessmentCard = (assessment: Assessment) => {
    const TypeIcon = getTypeIcon(assessment.type);
    
    return (
      <Card key={assessment.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <TypeIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">{assessment.title}</h3>
                <p className="text-gray-600 text-sm mb-2">
                  Tipo: {getTypeLabel(assessment.type)}
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(assessment.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    {assessment.trainer}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              <Badge className={getStatusColor(assessment.status)}>
                {getStatusLabel(assessment.status)}
              </Badge>
              {assessment.results?.score && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">{assessment.results.score}/10</span>
                </div>
              )}
            </div>
          </div>

          {assessment.nextAssessment && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <Clock className="h-4 w-4 inline mr-1" />
                Agendada para {formatDateTime(assessment.nextAssessment)}
              </p>
            </div>
          )}

          {assessment.results && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-3">Resultados</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                {assessment.results.weight && (
                  <div>
                    <span className="text-gray-600">Peso:</span>
                    <p className="font-medium">{assessment.results.weight}kg</p>
                  </div>
                )}
                {assessment.results.bodyFat && (
                  <div>
                    <span className="text-gray-600">Gordura:</span>
                    <p className="font-medium">{assessment.results.bodyFat}%</p>
                  </div>
                )}
                {assessment.results.muscleMass && (
                  <div>
                    <span className="text-gray-600">Músculo:</span>
                    <p className="font-medium">{assessment.results.muscleMass}kg</p>
                  </div>
                )}
              </div>
              
              {assessment.results.notes && (
                <div className="mt-3 p-3 bg-white rounded border-l-4 border-blue-500">
                  <p className="text-sm text-gray-700">{assessment.results.notes}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => viewAssessment(assessment.id)}
            >
              <Eye className="h-4 w-4 mr-2" />
              Ver Detalhes
            </Button>
            
            {assessment.status === 'completed' && (
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Relatório
              </Button>
            )}
            
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Avaliações"
          subtitle="Acompanhe suas avaliações e progresso"
          breadcrumbs={breadcrumbs}
          actions={headerActions}
          showSearch={false}
        />
        
        <BaseLayout className="flex-1 overflow-auto" padding="md">
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{assessments.length}</p>
                      <p className="text-sm text-gray-600">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {assessments.filter(a => a.status === 'completed').length}
                      </p>
                      <p className="text-sm text-gray-600">Concluídas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-full">
                      <Clock className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {assessments.filter(a => a.status === 'scheduled').length}
                      </p>
                      <p className="text-sm text-gray-600">Agendadas</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-full">
                      <Camera className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{photos.length}</p>
                      <p className="text-sm text-gray-600">Fotos</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pending">Pendentes</TabsTrigger>
                <TabsTrigger value="completed">Concluídas</TabsTrigger>
                <TabsTrigger value="photos">Fotos</TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-4">
                {filteredAssessments.filter(a => a.status !== 'completed').length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Nenhuma avaliação pendente
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Todas as suas avaliações estão em dia.
                      </p>
                      <Button onClick={() => setLocation('/student/assessments/schedule')}>
                        <Plus className="h-4 w-4 mr-2" />
                        Agendar Nova Avaliação
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {filteredAssessments.filter(a => a.status !== 'completed').map(renderAssessmentCard)}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="completed" className="space-y-4">
                {filteredAssessments.filter(a => a.status === 'completed').length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Nenhuma avaliação concluída
                      </h3>
                      <p className="text-gray-600">
                        Suas avaliações concluídas aparecerão aqui.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {filteredAssessments.filter(a => a.status === 'completed').map(renderAssessmentCard)}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="photos" className="space-y-4">
                {/* Photo Upload Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Camera className="h-5 w-5 text-blue-600" />
                      Upload de Fotos de Progresso
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Adicione suas fotos de progresso
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Arraste arquivos aqui ou clique para selecionar
                      </p>
                      <div className="flex gap-2 justify-center">
                        <Button 
                          onClick={handlePhotoUpload}
                          disabled={uploadingPhoto}
                        >
                          {uploadingPhoto ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                              Enviando...
                            </>
                          ) : (
                            <>
                              <Camera className="h-4 w-4 mr-2" />
                              Tirar Foto
                            </>
                          )}
                        </Button>
                        <Button variant="outline">
                          <Upload className="h-4 w-4 mr-2" />
                          Selecionar Arquivo
                        </Button>
                      </div>
                      <p className="text-sm text-gray-500 mt-3">
                        PNG, JPG até 10MB
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Photo Gallery */}
                <Card>
                  <CardHeader>
                    <CardTitle>Galeria de Fotos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {photos.length === 0 ? (
                      <div className="text-center py-8">
                        <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">Nenhuma foto enviada ainda</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {photos.map(photo => (
                          <div key={photo.id} className="relative group">
                            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                              <div className="w-full h-full flex items-center justify-center">
                                <Camera className="h-8 w-8 text-gray-400" />
                              </div>
                            </div>
                            <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                              <Button variant="secondary" size="sm">
                                <Eye className="h-4 w-4 mr-2" />
                                Ver
                              </Button>
                            </div>
                            <div className="mt-2">
                              <p className="text-sm font-medium capitalize">{photo.type}</p>
                              <p className="text-xs text-gray-600">{formatDate(photo.date)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};

export default StudentAssessments;
