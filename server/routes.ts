import type { Express } from "express";
import { createServer, type Server } from "http";
import { SupabaseStorage } from "./supabaseStorage";
import { insertUserSchema, insertProgressTrackingSchema, insertAppointmentSchema, insertMessageSchema, type InsertUser } from "@shared/schema";
import { z } from "zod";
import { supabase } from "./supabaseClient";

// Usar SupabaseStorage ao invés de MemStorage para persistência real
const storage = new SupabaseStorage();

export async function registerRoutes(app: Express): Promise<Server> {
  // User authentication routes

  app.post("/api/auth/register", async (req, res) => {
    try {
      console.log('📝 REGISTRO ORIGINAL SIMPLES:', req.body);
      
      // Transformar dados do frontend para o formato esperado pelo schema
      const { username, email, password, role, trainer_id, birth_date, whatsapp, gender, registration_status } = req.body;
      
      // Gerar senha automaticamente baseada na data de nascimento para alunos
      let finalPassword = password;
      if (role === 'student' && birth_date) {
        // Converter data para formato ddmmaaaa (ex: 28/06/2006 -> 28062006)
        const date = new Date(birth_date);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = String(date.getFullYear());
        finalPassword = `${day}${month}${year}`;
        
        console.log('🔑 Senha gerada automaticamente para aluno:', finalPassword);
      }
      
      // Validar campos obrigatórios manualmente
      if (!username || !email || !role) {
        return res.status(400).json({ 
          error: 'Campos obrigatórios: username, email, role' 
        });
      }
      
      // Para alunos, birth_date é obrigatório para gerar senha
      if (role === 'student' && !birth_date) {
        return res.status(400).json({ 
          error: 'Data de nascimento é obrigatória para alunos' 
        });
      }
      
      // Para alunos, precisa definir trainer_id
      let finalTrainerId = null;
      if (role === 'student') {
        // Se trainer_id foi passado, usar ele
        if (trainer_id) {
          finalTrainerId = trainer_id;
        } else {
          // Caso contrário, usar um trainer padrão (primeiro trainer ativo)
          // TODO: Implementar lógica de sessão para pegar trainer logado
          console.log('🔍 Buscando trainer padrão para vincular aluno...');
          
          // Por enquanto, usar maria_trainer (id: 1) como padrão
          finalTrainerId = 1;
          console.log('📝 Vinculando aluno ao trainer padrão ID:', finalTrainerId);
        }
      }
      
      // Dados formatados para o schema correto
      const userData = {
        username,
        email,
        passwordHash: finalPassword, // Usar senha gerada ou fornecida
        role,
        registrationStatus: role === 'student' ? 'pending' as const : 'active' as const, // Alunos ficam pendentes para aprovação
        userId: null, // Não usar Supabase Auth ID
        trainerId: finalTrainerId, // Vincular ao trainer
        whatsapp: whatsapp || null, // Campo WhatsApp
        birthDate: birth_date || null, // Campo data de nascimento
        gender: gender || null, // Campo gênero
      };
      
      console.log('📝 Dados formatados para o schema:', userData);
      
      // VALIDAÇÃO: Verificar se email já existe (Regra 8: Proper Error Handling)
      console.log('🔍 Verificando se email já existe:', userData.email);
      const existingUser = await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        console.log('❌ Email já cadastrado:', userData.email);
        return res.status(400).json({ 
          error: `O email ${userData.email} já está cadastrado no sistema. Use um email diferente.`
        });
      }
      
      // SISTEMA ORIGINAL: Crear usuário DIRETAMENTE na tabela users (SEM Supabase Auth)
      console.log('📝 Criando usuário diretamente na tabela users...');
      const user = await storage.createUser(userData);

      console.log('✅ Usuário criado com sistema original:', user.email);
      
      // Retornar dados para o modal de acesso (incluindo senha para exibição)
      res.json({ 
        user: { ...user, passwordHash: undefined },
        accessInfo: role === 'student' ? {
          email: user.email,
          password: finalPassword // Senha para exibir no modal
        } : null
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Registration failed"
      });
    }
  });
  
  // ===== ENDPOINT: BUSCAR ALUNO POR ID =====
  // GET /api/students/:id - Buscar dados de um aluno específico
  app.get("/api/students/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      console.log('🔍 Buscando aluno ID:', id);
      
      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({ 
          error: 'ID do aluno inválido' 
        });
      }
      
      // Buscar aluno no banco via SupabaseStorage
      const student = await storage.getUser(parseInt(id));
      
      if (!student) {
        return res.status(404).json({ 
          error: 'Aluno não encontrado' 
        });
      }
      
      // Retornar dados do aluno (sem senha)
      console.log('✅ Aluno encontrado:', student.email);
      res.json({ 
        ...student, 
        passwordHash: undefined // Remover senha da resposta
      });
      
    } catch (error) {
      console.error("Erro ao buscar aluno:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Erro interno do servidor"
      });
    }
  });

  // SISTEMA ORIGINAL: Rota de login via autenticação customizada
  app.post("/api/auth/login", async (req, res) => {
    try {
      console.log('🔐 LOGIN ORIGINAL SIMPLES:', req.body.email);
      const { email, password } = req.body;
      
      // Validações básicas
      if (!email || !password) {
        return res.status(400).json({ message: 'Email e senha são obrigatórios' });
      }

      // SISTEMA ORIGINAL: Autenticar usuário via SupabaseStorage
      console.log('📝 Autenticando via sistema original...');
      const user = await storage.authenticateUser(email.trim().toLowerCase(), password);
      
      if (!user) {
        console.log('❌ Login falhou: credenciais inválidas');
        return res.status(401).json({ message: 'Email ou senha incorretos' });
      }

      console.log('✅ Login realizado com sistema original:', user.email);
      res.json({ user: { ...user, passwordHash: undefined } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // User management routes
  app.get("/api/users", async (req, res) => {
    try {
      const { role, registrationStatus } = req.query;
      const users = await storage.getUsers({
        role: role as string,
        registrationStatus: registrationStatus as string
      });
      res.json(users);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(parseInt(req.params.id));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, passwordHash: undefined });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // SISTEMA DE PERFIS: Atualização de dados pessoais
  app.patch("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { username, email } = req.body;
      
      console.log('📝 Atualizando perfil do usuário:', userId, { username, email });
      
      // Validações básicas
      if (!username || !email) {
        return res.status(400).json({ message: 'Username e email são obrigatórios' });
      }
      
      // Verificar se usuário existe
      const existingUser = await storage.getUser(userId);
      if (!existingUser) {
        return res.status(404).json({ message: 'Usuário não encontrado' });
      }
      
      // Atualizar perfil
      const updatedUser = await storage.updateUser(userId, {
        username: username.trim(),
        email: email.trim().toLowerCase(),
        updatedAt: new Date()
      });
      
      console.log('✅ Perfil atualizado com sucesso:', updatedUser.email);
      res.json({ user: { ...updatedUser, passwordHash: undefined } });
    } catch (error) {
      console.error('❌ Erro ao atualizar perfil:', error);
      res.status(500).json({ message: 'Falha ao atualizar perfil' });
    }
  });

  // Progress tracking routes
  app.get("/api/progress/:studentId", async (req, res) => {
    try {
      const studentId = parseInt(req.params.studentId);
      const progress = await storage.getProgressTrackings(studentId);
      res.json(progress);
    } catch (error) {
      console.error("Get progress error:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const progressData = insertProgressTrackingSchema.parse(req.body);
      const progress = await storage.createProgressTracking(progressData);
      res.json(progress);
    } catch (error) {
      console.error("Create progress error:", error);
      res.status(500).json({ message: "Failed to create progress tracking" });
    }
  });

  // Appointments routes
  app.get("/api/appointments", async (req, res) => {
    try {
      const { studentId, trainerId } = req.query;
      const appointments = await storage.getAppointments({
        studentId: studentId ? parseInt(studentId as string) : undefined,
        trainerId: trainerId ? parseInt(trainerId as string) : undefined
      });
      res.json(appointments);
    } catch (error) {
      console.error("Get appointments error:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const appointmentData = insertAppointmentSchema.parse(req.body);
      const appointment = await storage.createAppointment(appointmentData);
      res.json(appointment);
    } catch (error) {
      console.error("Create appointment error:", error);
      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  // Messages routes
  app.get("/api/messages", async (req, res) => {
    try {
      const { userId } = req.query;
      const messages = await storage.getMessages(parseInt(userId as string));
      res.json(messages);
    } catch (error) {
      console.error("Get messages error:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Create message error:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Analytics/Stats routes for admin dashboard
  app.get("/api/stats/overview", async (req, res) => {
    try {
      const stats = await storage.getOverviewStats();
      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
