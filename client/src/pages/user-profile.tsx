import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Separator } from '../components/ui/separator';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { useToast } from '../hooks/use-toast';
import { User, Camera, Save, Edit2, X, Check, Upload } from 'lucide-react';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: 'student' | 'personal_trainer';
  registrationStatus: 'pending' | 'active' | 'rejected';
  trainerId?: number | null;
  profilePhoto?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ProfileFormData {
  username: string;
  email: string;
}

const UserProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    username: '',
    email: ''
  });
  
  // Estados para upload de foto
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carregar dados do perfil
  useEffect(() => {
    if (user) {
      setUserProfile({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        registrationStatus: user.registrationStatus,
        trainerId: user.trainerId,
        profilePhoto: (user as any).profilePhoto || null,
        createdAt: user.createdAt?.toString() || new Date().toISOString(),
        updatedAt: user.updatedAt?.toString() || new Date().toISOString()
      });
      
      setFormData({
        username: user.username,
        email: user.email
      });
    }
  }, [user]);

  const handleInputChange = (field: keyof ProfileFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveProfile = async () => {
    if (!userProfile) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/users/${userProfile.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Falha ao atualizar perfil');
      }

      const updatedUser = await response.json();
      
      setUserProfile({
        ...userProfile,
        ...formData,
        updatedAt: new Date().toISOString()
      });
      
      setIsEditing(false);
      
      toast({
        title: "✅ Perfil atualizado",
        description: "Suas informações foram salvas com sucesso!",
      });
    } catch (error) {
      toast({
        title: "❌ Erro ao salvar",
        description: "Não foi possível atualizar o perfil. Tente novamente.",
        variant: "destructive",
      });
      console.error('Erro ao atualizar perfil:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    if (userProfile) {
      setFormData({
        username: userProfile.username,
        email: userProfile.email
      });
    }
    setIsEditing(false);
  };

  const getRoleLabel = (role: string) => {
    return role === 'personal_trainer' ? 'Personal Trainer' : 'Aluno';
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: 'Ativo', variant: 'default' as const },
      pending: { label: 'Pendente', variant: 'secondary' as const },
      rejected: { label: 'Rejeitado', variant: 'destructive' as const }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    );
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (!userProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      {/* Header do Perfil */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={userProfile.profilePhoto} alt={userProfile.username} />
              <AvatarFallback className="text-lg">
                {getInitials(userProfile.username)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold">{userProfile.username}</h1>
              <p className="text-muted-foreground text-lg">{getRoleLabel(userProfile.role)}</p>
              <div className="mt-2">
                {getStatusBadge(userProfile.registrationStatus)}
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} variant="outline">
                <Edit2 className="h-4 w-4 mr-2" />
                Editar Perfil
              </Button>
            ) : (
              <>
                <Button 
                  onClick={handleSaveProfile} 
                  disabled={isLoading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <Check className="h-4 w-4 mr-2" />
                  )}
                  Salvar
                </Button>
                <Button onClick={handleCancelEdit} variant="outline">
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Informações Pessoais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              Informações Pessoais
            </CardTitle>
            <CardDescription>
              Gerencie suas informações básicas de perfil
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="username">Nome de usuário</Label>
                {isEditing ? (
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => handleInputChange('username', e.target.value)}
                    placeholder="Digite seu nome de usuário"
                  />
                ) : (
                  <p className="text-sm font-medium py-2">{userProfile.username}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Digite seu email"
                  />
                ) : (
                  <p className="text-sm font-medium py-2">{userProfile.email}</p>
                )}
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Tipo de conta</Label>
                <p className="text-sm font-medium py-2">{getRoleLabel(userProfile.role)}</p>
              </div>
              
              <div className="space-y-2">
                <Label>Status da conta</Label>
                <div className="py-2">
                  {getStatusBadge(userProfile.registrationStatus)}
                </div>
              </div>
            </div>

            {userProfile.role === 'student' && userProfile.trainerId && (
              <>
                <Separator />
                <div className="space-y-2">
                  <Label>Personal Trainer</Label>
                  <p className="text-sm font-medium py-2">ID: {userProfile.trainerId}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Foto do Perfil */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Camera className="h-5 w-5 mr-2" />
              Foto do Perfil
            </CardTitle>
            <CardDescription>
              Personalize sua foto de perfil
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={userProfile.profilePhoto} alt={userProfile.username} />
                <AvatarFallback className="text-xl">
                  {getInitials(userProfile.username)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <Button variant="outline" disabled>
                  <Camera className="h-4 w-4 mr-2" />
                  Alterar Foto
                </Button>
                <p className="text-xs text-muted-foreground">
                  Recomendado: 400x400px, máximo 2MB
                </p>
                <p className="text-xs text-yellow-600">
                  🚧 Upload de imagens será implementado em breve
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informações da Conta */}
        <Card>
          <CardHeader>
            <CardTitle>Informações da Conta</CardTitle>
            <CardDescription>
              Detalhes técnicos da sua conta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <Label className="text-muted-foreground">ID da conta</Label>
                <p className="font-mono">{userProfile.id}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Membro desde</Label>
                <p>{new Date(userProfile.createdAt).toLocaleDateString('pt-BR')}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Última atualização</Label>
                <p>{new Date(userProfile.updatedAt).toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserProfilePage;
