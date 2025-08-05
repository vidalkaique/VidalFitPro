import { 
  type User, 
  type InsertUser, 
  type ProgressTracking,
  type Appointment, 
  type Message
} from "@shared/schema";
import type { IStorage } from './storage';
import { supabase } from './supabaseClient';

console.log('🔧 Inicializando SupabaseStorage com cliente Supabase direto');
console.log('🔧 Usando integração robusta via cliente Supabase oficial');

export class SupabaseStorage implements IStorage {
  
  async getUser(id: number): Promise<User | undefined> {
    try {
      console.log('🔍 SupabaseStorage: Buscando usuário por ID:', id);
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log('📊 SupabaseStorage: Usuário não encontrado por ID:', id);
          return undefined;
        }
        console.error('❌ SupabaseStorage: Erro ao buscar usuário por ID:', error);
        return undefined;
      }
      
      console.log('✅ SupabaseStorage: Usuário encontrado por ID:', data.email);
      return data as User;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao buscar usuário por ID:', error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      console.log('🔍 SupabaseStorage: Buscando usuário por email:', email);
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log('📊 SupabaseStorage: Usuário não encontrado por email:', email);
          return undefined;
        }
        console.error('❌ SupabaseStorage: Erro ao buscar usuário por email:', error);
        return undefined;
      }
      
      console.log('✅ SupabaseStorage: Usuário encontrado por email:', data.email);
      console.log('🔍 MAPEAMENTO: password_hash do banco:', data.password_hash);
      
      // MAPEAMENTO: Converter snake_case (banco) para camelCase (TypeScript)
      const user: User = {
        id: data.id,
        userId: data.user_id,
        username: data.username,
        email: data.email,
        passwordHash: data.password_hash, // CONVERSÃO CRÍTICA!
        role: data.role,
        registrationStatus: data.registration_status,
        trainerId: data.trainer_id,
        createdAt: data.created_at,
        updatedAt: data.updated_at
      };
      
      console.log('✅ Usuário mapeado com passwordHash:', !!user.passwordHash);
      return user;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao buscar usuário por email:', error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    try {
      console.log('📝 SupabaseStorage: Criando usuário:');
      console.log('📝 DADOS COMPLETOS RECEBIDOS:', insertUser);
      console.log('🔑 PASSWORD_HASH RECEBIDO:', insertUser.passwordHash);
      console.log('🔑 PASSWORD_HASH TIPO:', typeof insertUser.passwordHash);
      console.log('🔑 PASSWORD_HASH DEFINIDO:', !!insertUser.passwordHash);

      const { data, error } = await supabase
        .from('users')
        .insert({
          user_id: insertUser.userId,
          username: insertUser.username,
          email: insertUser.email,
          password_hash: insertUser.passwordHash, // SISTEMA ORIGINAL: salvar senha
          role: insertUser.role,
          registration_status: insertUser.registrationStatus,
          trainer_id: insertUser.trainerId,
          whatsapp: insertUser.whatsapp, // Novo campo WhatsApp
          birth_date: insertUser.birthDate, // Novo campo data de nascimento
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('❌ SupabaseStorage: Erro ao criar usuário:', error);
        throw new Error(`Falha ao criar usuário: ${error.message}`);
      }

      console.log('✅ SupabaseStorage: Usuário criado com sucesso:', {
        id: data.id,
        email: data.email,
        role: data.role
      });

      return data as User;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao criar usuário:', error);
      throw new Error(`Falha ao criar usuário: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async updateUser(id: number, updates: Partial<Pick<User, 'username' | 'email' | 'updatedAt'>>): Promise<User> {
    try {
      console.log('📝 SupabaseStorage: Atualizando usuário:', id, updates);
      
      const { data, error } = await supabase
        .from('users')
        .update({
          username: updates.username,
          email: updates.email,
          updated_at: updates.updatedAt || new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('❌ SupabaseStorage: Erro ao atualizar usuário:', error);
        throw new Error(`Falha ao atualizar usuário: ${error.message}`);
      }

      if (!data) {
        console.error('❌ SupabaseStorage: Usuário não encontrado para atualização:', id);
        throw new Error(`Usuário com ID ${id} não encontrado`);
      }

      console.log('✅ SupabaseStorage: Usuário atualizado com sucesso:', {
        id: data.id,
        email: data.email,
        username: data.username
      });

      // MAPEAMENTO: Converter snake_case (banco) para camelCase (TypeScript)
      const user: User = {
        id: data.id,
        userId: data.user_id,
        username: data.username,
        email: data.email,
        passwordHash: data.password_hash,
        role: data.role,
        registrationStatus: data.registration_status,
        trainerId: data.trainer_id,
        createdAt: data.created_at,
        updatedAt: data.updated_at
      };

      return user;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao atualizar usuário:', error);
      throw new Error(`Falha ao atualizar usuário: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    try {
      console.log('🔐 SupabaseStorage: Autenticando usuário:', email);
      const user = await this.getUserByEmail(email);
      
      console.log('🔍 DIAGNÓSTICO DE AUTENTICAÇÃO:');
      console.log('👤 Usuário encontrado:', !!user);
      if (user) {
        console.log('🔑 Senha no banco (passwordHash):', JSON.stringify(user.passwordHash));
        console.log('🔑 Senha fornecida (password):', JSON.stringify(password));
        console.log('🔑 Tipo senha banco:', typeof user.passwordHash);
        console.log('🔑 Tipo senha fornecida:', typeof password);
        console.log('🔑 Comprimento senha banco:', user.passwordHash?.length);
        console.log('🔑 Comprimento senha fornecida:', password?.length);
        console.log('🔑 São iguais (===):', user.passwordHash === password);
        console.log('🔑 São iguais (==):', user.passwordHash == password);
      }
      
      if (user && user.passwordHash === password) {
        console.log('✅ SupabaseStorage: Autenticação bem-sucedida');
        return user;
      }
      
      console.log('❌ SupabaseStorage: Credenciais inválidas');
      return null;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro na autenticação:', error);
      return null;
    }
  }

  async getUsers(filters?: { role?: string; registrationStatus?: string }): Promise<User[]> {
    try {
      console.log('🔍 SupabaseStorage: Buscando usuários com filtros:', filters);
      
      let query = supabase.from('users').select('*');
      
      if (filters?.role) {
        query = query.eq('role', filters.role);
      }
      
      if (filters?.registrationStatus) {
        query = query.eq('registration_status', filters.registrationStatus);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao buscar usuários:', error);
        return [];
      }
      
      console.log('📊 SupabaseStorage: Usuários encontrados:', data?.length || 0);
      return (data || []) as User[];
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao buscar usuários:', error);
      return [];
    }
  }

  async getProgressTrackings(studentId: number): Promise<ProgressTracking[]> {
    try {
      console.log('🔍 SupabaseStorage: Buscando progresso para estudante:', studentId);
      const { data, error } = await supabase
        .from('progress_trackings')
        .select('*')
        .eq('student_id', studentId);
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao buscar progresso:', error);
        return [];
      }
      
      console.log('📊 SupabaseStorage: Registros de progresso encontrados:', data?.length || 0);
      return (data || []) as ProgressTracking[];
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao buscar progresso:', error);
      return [];
    }
  }

  async createProgressTracking(data: any): Promise<ProgressTracking> {
    try {
      console.log('📝 SupabaseStorage: Criando registro de progresso');
      const { data: result, error } = await supabase
        .from('progress_trackings')
        .insert({
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao criar progresso:', error);
        throw new Error(`Falha ao criar progresso: ${error.message}`);
      }
      
      console.log('✅ SupabaseStorage: Registro de progresso criado:', result.id);
      return result as ProgressTracking;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao criar progresso:', error);
      throw new Error(`Falha ao criar progresso: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async getAppointments(filters?: { studentId?: number; trainerId?: number }): Promise<Appointment[]> {
    try {
      console.log('🔍 SupabaseStorage: Buscando agendamentos com filtros:', filters);
      
      let query = supabase.from('appointments').select('*');
      
      if (filters?.studentId) {
        query = query.eq('student_id', filters.studentId);
      }
      
      if (filters?.trainerId) {
        query = query.eq('trainer_id', filters.trainerId);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao buscar agendamentos:', error);
        return [];
      }
      
      console.log('📊 SupabaseStorage: Agendamentos encontrados:', data?.length || 0);
      return (data || []) as Appointment[];
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao buscar agendamentos:', error);
      return [];
    }
  }

  async createAppointment(data: any): Promise<Appointment> {
    try {
      console.log('📝 SupabaseStorage: Criando agendamento');
      const { data: result, error } = await supabase
        .from('appointments')
        .insert({
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao criar agendamento:', error);
        throw new Error(`Falha ao criar agendamento: ${error.message}`);
      }
      
      console.log('✅ SupabaseStorage: Agendamento criado:', result.id);
      return result as Appointment;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao criar agendamento:', error);
      throw new Error(`Falha ao criar agendamento: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async getMessages(userId: number): Promise<Message[]> {
    try {
      console.log('🔍 SupabaseStorage: Buscando mensagens para usuário:', userId);
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('sender_id', userId);
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao buscar mensagens:', error);
        return [];
      }
      
      console.log('📊 SupabaseStorage: Mensagens encontradas:', data?.length || 0);
      return (data || []) as Message[];
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao buscar mensagens:', error);
      return [];
    }
  }

  async createMessage(data: any): Promise<Message> {
    try {
      console.log('📝 SupabaseStorage: Criando mensagem');
      const { data: result, error } = await supabase
        .from('messages')
        .insert({
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      
      if (error) {
        console.error('❌ SupabaseStorage: Erro ao criar mensagem:', error);
        throw new Error(`Falha ao criar mensagem: ${error.message}`);
      }
      
      console.log('✅ SupabaseStorage: Mensagem criada:', result.id);
      return result as Message;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro fatal ao criar mensagem:', error);
      throw new Error(`Falha ao criar mensagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async getOverviewStats(): Promise<any> {
    try {
      console.log('📊 SupabaseStorage: Calculando estatísticas gerais');
      
      const [usersResult, studentsResult, trainersResult, appointmentsResult] = await Promise.all([
        supabase.from('users').select('id', { count: 'exact' }),
        supabase.from('users').select('id', { count: 'exact' }).eq('role', 'student'),
        supabase.from('users').select('id', { count: 'exact' }).eq('role', 'personal_trainer'),
        supabase.from('appointments').select('id', { count: 'exact' })
      ]);
      
      const stats = {
        totalUsers: usersResult.count || 0,
        totalStudents: studentsResult.count || 0,
        totalTrainers: trainersResult.count || 0,
        totalAppointments: appointmentsResult.count || 0,
        activeUsers: 0 // Será calculado separadamente se necessário
      };
      
      console.log('✅ SupabaseStorage: Estatísticas calculadas:', stats);
      return stats;
    } catch (error) {
      console.error('❌ SupabaseStorage: Erro ao calcular estatísticas:', error);
      return {
        totalUsers: 0,
        totalStudents: 0,
        totalTrainers: 0,
        totalAppointments: 0,
        activeUsers: 0
      };
    }
  }
}
