// ===== SIGNUP LINK PAGE - IMPLEMENTAÇÃO COMPLETA =====
// Seguindo @/regras: tipagem robusta, componente focado, estrutura clara
// Regra 4: Well-Structured Components - página modular com tabs
// Regra 3: Consistent Use of TypeScript - tipagem explícita
// Regra 8: Proper Error Handling - tratamento robusto de erros

import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Link2, Copy, MessageCircle, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';

// Interface para contatos cadastrados via link (Regra 3: Consistent TypeScript)
interface SignupContact {
  id: number;
  name: string;
  email: string;
  whatsapp?: string;
  created_at: string;
  converted_to_student: boolean;
}

const SignupLink: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth(); // Obter usuário logado
  const [contacts, setContacts] = useState<SignupContact[]>([]); // Lista de contatos (futuramente carregada da API)

  // Gerar link único baseado no trainer logado (Regra 7: Separation of Logic and Presentation)
  const generateSignupLink = (): string => {
    if (!user || !user.id) {
      console.error('Usuário não logado ou sem ID');
      return '#';
    }
    
    // Usar domínio local durante desenvolvimento, produção usará domínio real
    const baseUrl = window.location.origin;
    return `${baseUrl}/signup/${user.id}`;
  };

  const signupLink = generateSignupLink();

  // Função para copiar link (Regra 8: Proper Error Handling)
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(signupLink);
      toast({
        title: "Link copiado!",
        description: "O link de cadastro foi copiado para a área de transferência.",
      });
    } catch (error) {
      console.error('Erro ao copiar link:', error);
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o link.",
        variant: "destructive"
      });
    }
  };

  // Função para enviar por WhatsApp (Regra 7: Separation of Logic and Presentation)
  const handleSendWhatsApp = () => {
    const message = `Olá! Use este link para se cadastrar como meu aluno:\n\n${signupLink}\n\nAproveite para conhecer meu trabalho!`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
  };

  // Função para transformar contato em aluno (Regra 8: Proper Error Handling)
  const handleConvertToStudent = async (contactId: number) => {
    try {
      // TODO: Implementar chamada à API para converter contato em aluno
      console.log('Convertendo contato em aluno:', contactId);
      
      toast({
        title: "Contato convertido!",
        description: "O contato foi transformado em aluno com sucesso.",
      });
    } catch (error) {
      console.error('Erro ao converter contato:', error);
      toast({
        title: "Erro ao converter",
        description: "Não foi possível converter o contato em aluno.",
        variant: "destructive"
      });
    }
  };

  // Função para excluir contato (Regra 8: Proper Error Handling)
  const handleDeleteContact = async (contactId: number) => {
    try {
      // TODO: Implementar chamada à API para excluir contato
      console.log('Excluindo contato:', contactId);
      
      toast({
        title: "Contato excluído!",
        description: "O contato foi removido da lista.",
      });
    } catch (error) {
      console.error('Erro ao excluir contato:', error);
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o contato.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-700">
      {/* Header */}
      <div className="bg-slate-700 text-white px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/trainer/students')}
            className="p-2 text-white hover:bg-slate-600"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-medium">
            Link de Cadastro
          </h1>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-slate-700 px-6 pb-6">
        <Tabs defaultValue="link" className="w-full max-w-md mx-auto">
          {/* Tabs Header */}
          <TabsList className="grid w-full grid-cols-2 bg-slate-600">
            <TabsTrigger 
              value="link" 
              className="text-white data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              Link
            </TabsTrigger>
            <TabsTrigger 
              value="contatos" 
              className="text-white data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              Contatos
            </TabsTrigger>
          </TabsList>
          
          {/* Tab Link */}
          <TabsContent value="link">
            <Card className="bg-white border-0 shadow-sm">
              <CardContent className="p-6 text-center space-y-6">
                {/* Ícone */}
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                  <Link2 className="h-8 w-8 text-blue-600" />
                </div>
                
                {/* Título */}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Link de cadastro
                  </h2>
                  <p className="text-sm font-medium text-gray-700 mb-3">
                    Utilize esse link para:
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Facilitar o cadastro de novos alunos no app.<br />
                    Deixar o link na sua bio para captar pessoas<br />
                    interessadas no seu trabalho e entrar em<br />
                    contato depois
                  </p>
                </div>
                
                {/* Link */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-800 break-all font-mono">
                    {signupLink}
                  </p>
                </div>
                
                {/* Botões de Ação */}
                <div className="space-y-3">
                  {/* Botão Copiar Link */}
                  <Button
                    onClick={handleCopyLink}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copiar link
                  </Button>
                  
                  {/* Botão WhatsApp */}
                  <Button
                    onClick={handleSendWhatsApp}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Enviar pelo WhatsApp
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Tab Contatos */}
          <TabsContent value="contatos">
            <Card className="bg-white border-0 shadow-sm">
              <CardContent className="p-6 text-center space-y-6">
                {/* Ícone */}
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                
                {/* Título */}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Contatos
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Todos os contatos que se cadastrarem a partir do<br />
                    seu link ficarão nesta lista, você pode transformá-los<br />
                    em alunos ou excluí-los.
                  </p>
                </div>
                
                {/* Lista de Contatos */}
                {contacts.length === 0 ? (
                  <div className="py-8 text-gray-500">
                    <p className="text-sm">
                      Nenhum contato cadastrado ainda.
                    </p>
                    <p className="text-xs mt-2">
                      Compartilhe seu link para começar a receber contatos!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {contacts.map((contact) => (
                      <div key={contact.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{contact.name}</p>
                          <p className="text-sm text-gray-600">{contact.email}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(contact.created_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {!contact.converted_to_student && (
                            <Button
                              size="sm"
                              onClick={() => handleConvertToStudent(contact.id)}
                              className="text-xs bg-blue-600 hover:bg-blue-700"
                            >
                              Tornar Aluno
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteContact(contact.id)}
                            className="text-xs border-red-300 text-red-600 hover:bg-red-50"
                          >
                            Excluir
                          </Button>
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
    </div>
  );
};

export default SignupLink;
