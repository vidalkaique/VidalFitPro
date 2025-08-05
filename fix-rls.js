import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bgrrwdplufnbxbnkbzvw.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJncnJ3ZHBsdWZuYnhibmtienZ3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Mzk2NTUzMiwiZXhwIjoyMDY5NTQxNTMyfQ.qeZKwCQCUKVgJkYrKqRGxUYOYdKMKYqGYYKaKKKKKKK'; // Preciso da service key

// Criar cliente com service key para operações administrativas
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixRLSPolicies() {
  console.log('🔧 Corrigindo políticas RLS problemáticas...');
  
  try {
    // 1. Desabilitar RLS temporariamente
    console.log('1️⃣ Desabilitando RLS temporariamente...');
    const { error: disableError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE users DISABLE ROW LEVEL SECURITY;'
    });
    
    if (disableError) {
      console.error('❌ Erro ao desabilitar RLS:', disableError);
    } else {
      console.log('✅ RLS desabilitado temporariamente');
    }
    
    // 2. Remover todas as políticas existentes
    console.log('2️⃣ Removendo políticas problemáticas...');
    const { error: dropError } = await supabase.rpc('exec_sql', {
      sql: `
        DROP POLICY IF EXISTS "Users can view own profile" ON users;
        DROP POLICY IF EXISTS "Users can update own profile" ON users;
        DROP POLICY IF EXISTS "Users can insert own profile" ON users;
        DROP POLICY IF EXISTS "Enable read access for all users" ON users;
        DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON users;
        DROP POLICY IF EXISTS "Enable update for users based on email" ON users;
      `
    });
    
    if (dropError) {
      console.error('❌ Erro ao remover políticas:', dropError);
    } else {
      console.log('✅ Políticas problemáticas removidas');
    }
    
    // 3. Reabilitar RLS
    console.log('3️⃣ Reabilitando RLS...');
    const { error: enableError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE users ENABLE ROW LEVEL SECURITY;'
    });
    
    if (enableError) {
      console.error('❌ Erro ao reabilitar RLS:', enableError);
    } else {
      console.log('✅ RLS reabilitado');
    }
    
    // 4. Criar políticas simples e seguras
    console.log('4️⃣ Criando políticas RLS seguras...');
    const { error: policyError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Política para SELECT: usuários podem ver apenas seu próprio perfil
        CREATE POLICY "users_select_own" ON users
          FOR SELECT USING (auth.uid()::text = user_id);
        
        -- Política para INSERT: usuários autenticados podem inserir
        CREATE POLICY "users_insert_authenticated" ON users
          FOR INSERT WITH CHECK (auth.uid()::text = user_id);
        
        -- Política para UPDATE: usuários podem atualizar apenas seu próprio perfil
        CREATE POLICY "users_update_own" ON users
          FOR UPDATE USING (auth.uid()::text = user_id);
      `
    });
    
    if (policyError) {
      console.error('❌ Erro ao criar políticas:', policyError);
    } else {
      console.log('✅ Políticas RLS seguras criadas');
    }
    
    console.log('🎉 Correção de RLS concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro fatal ao corrigir RLS:', error);
  }
}

// Executar correção
fixRLSPolicies();
