import { createClient } from '@supabase/supabase-js';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from '@shared/schema';
import type { User } from '@shared/schema';

// Supabase configuration
const SUPABASE_URL = 'https://bgrrwdplufnbxbnkbzvw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJncnJ3ZHBsdWZuYnhibmtienZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjU1MzIsImV4cCI6MjA2OTU0MTUzMn0.-c04ge-kmsSaaqn6PySq55G3Kt0N2sGM2VdoW0WMk5c';

// Create Supabase client for authentication
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Database connection URL (PostgreSQL connection string for Supabase)
const DATABASE_URL = import.meta.env.VITE_DATABASE_URL || 
  (typeof process !== 'undefined' && process.env?.VITE_DATABASE_URL) ||
  `postgresql://postgres:kaiqueG0D@db.bgrrwdplufnbxbnkbzvw.supabase.co:5432/postgres`;

console.log('🔧 Inicialização do banco de dados:');
console.log('🔧 DATABASE_URL disponível:', !!DATABASE_URL);
console.log('🔧 Valor de DATABASE_URL:', DATABASE_URL ? 'Definido (oculto por segurança)' : 'Não definido');

// Verificar se estamos no ambiente de desenvolvimento
const isDevelopment = import.meta.env?.MODE === 'development' || 
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development');
console.log('🔧 Ambiente:', isDevelopment ? 'Desenvolvimento' : 'Produção');

let db: any;


console.log('🔧 Inicialização do banco de dados:');
console.log('🔧 DATABASE_URL disponível:', !!DATABASE_URL);
console.log('🔧 Valor de DATABASE_URL:', DATABASE_URL ? 'Definido (oculto por segurança)' : 'Não definido');


export { db };

// Helper function to get user profile from custom users table
export async function getUserProfile(userId: string): Promise<User | null> {
  try {
    console.log('🔍 Buscando perfil do usuário para user_id:', userId);
    
    // Buscar diretamente no banco de dados real do Supabase
    console.log('📝 Buscando no banco de dados real do Supabase...');
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        console.log('❌ Usuário não encontrado no banco de dados para user_id:', userId);
        return null;
      }
      console.error('❌ Erro ao buscar usuário no banco de dados:', error);
      return null;
    }
    
    if (data) {
      console.log('✅ Usuário encontrado no banco de dados:', data.email, 'Role:', data.role);
      return data as User;
    }
    
    console.log('❌ Nenhum usuário encontrado para user_id:', userId);
    return null;
  } catch (error) {
    console.error('❌ Erro fatal ao buscar perfil do usuário:', error);
    return null;
  }
}

// Helper function to get user profile by email
export async function getUserProfileByEmail(email: string): Promise<User | null> {
  try {
    console.log('🔍 Buscando perfil do usuário por email:', email);
    
    // Buscar diretamente no banco de dados real do Supabase
    console.log('📝 Buscando no banco de dados real do Supabase...');
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        console.log('❌ Usuário não encontrado no banco de dados para email:', email);
        return null;
      }
      console.error('❌ Erro ao buscar usuário por email no banco de dados:', error);
      return null;
    }
    
    if (data) {
      console.log('✅ Usuário encontrado no banco de dados por email:', data.email, 'Role:', data.role);
      return data as User;
    }
    
    console.log('❌ Nenhum usuário encontrado para email:', email);
    return null;
  } catch (error) {
    console.error('❌ Erro fatal ao buscar perfil do usuário por email:', error);
    return null;
  }
}

// Helper function to update user_id in profile
export async function updateUserProfileId(profileId: number, userId: string): Promise<boolean> {
  try {
    console.log('Updating user_id for profile:', profileId, 'to:', userId);
    


    // Update in database
    const result = await db.update(schema.users)
      .set({ userId: userId })
      .where(eq(schema.users.id, profileId));
    
    console.log('Updated user_id in database');
    return true;
  } catch (error) {
    console.error('Error updating user profile ID:', error);
    return false;
  }
}



// SISTEMA ORIGINAL - login via API backend simples
export async function loginUser(email: string, password: string): Promise<{ user: any; error?: string }> {
  try {
    console.log('🔐 LOGIN ORIGINAL SIMPLES para:', email);
    
    // Validações básicas
    if (!email || !password) {
      console.error('❌ Email ou senha não fornecidos');
      return { user: null, error: 'Email e senha são obrigatórios' };
    }

    // SISTEMA ORIGINAL: Login via API backend (/api/auth/login)
    console.log('📝 Fazendo login via API backend original...');
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Erro desconhecido' }));
      console.error('❌ Erro na API de login:', errorData);
      return { 
        user: null, 
        error: errorData.message || 'Email ou senha incorretos' 
      };
    }

    const result = await response.json();
    console.log('✅ Login realizado com sucesso via sistema original:', result.user?.email);
    
    return { 
      user: result.user,
      error: undefined
    };
  } catch (error) {
    console.error('❌ Erro fatal durante login:', error);
    return { user: null, error: 'Erro interno. Tente novamente mais tarde.' };
  }
}

export async function registerUser(userData: {
  username: string;
  email: string;
  password: string;
  role: 'student' | 'personal_trainer';
}): Promise<{ user: any; error?: string }> {
  try {
    console.log('🚀 Registro ORIGINAL SIMPLES para:', userData.email, 'Role:', userData.role);
    
    // Validações básicas
    if (!userData.email || !userData.password || !userData.username) {
      console.error('❌ Dados obrigatórios faltando');
      return { user: null, error: 'Todos os campos são obrigatórios' };
    }

    if (userData.password.length < 6) {
      console.error('❌ Senha muito curta');
      return { user: null, error: 'A senha deve ter pelo menos 6 caracteres' };
    }
    
    // SISTEMA ORIGINAL: Registrar via API backend (SEM Supabase Auth)
    console.log('📝 Registrando via API backend original...');
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: userData.username,
        email: userData.email,
        passwordHash: userData.password, // Backend vai fazer hash
        role: userData.role,
        registrationStatus: 'active',
        trainerId: userData.role === 'student' ? null : null,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Erro desconhecido' }));
      console.error('❌ Erro na API de registro:', errorData);
      return { user: null, error: errorData.message || 'Erro ao criar conta' };
    }

    const result = await response.json();
    console.log('✅ Usuário registrado com sucesso via sistema original:', result.user?.email);
    
    return { 
      user: result.user,
      error: undefined
    };
    
  } catch (error) {
    console.error('❌ Erro fatal no registro:', error);
    return {
      user: null,
      error: 'Erro de conexão. Tente novamente.'
    };
  }
}
