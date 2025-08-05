-- 🚨 SCRIPT PARA CORRIGIR RECURSÃO INFINITA NAS POLÍTICAS RLS
-- Execute este script no SQL Editor do Supabase Dashboard
-- Seguindo regras 8 (Proper Error Handling) e 1 (DRY)

-- ========================================
-- PASSO 1: DESABILITAR RLS TEMPORARIAMENTE
-- ========================================
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- ========================================
-- PASSO 2: REMOVER TODAS AS POLÍTICAS PROBLEMÁTICAS
-- ========================================
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Enable read access for all users" ON users;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON users;
DROP POLICY IF EXISTS "Enable update for users based on email" ON users;
DROP POLICY IF EXISTS "users_select_own" ON users;
DROP POLICY IF EXISTS "users_insert_authenticated" ON users;
DROP POLICY IF EXISTS "users_update_own" ON users;
DROP POLICY IF EXISTS "users_select_simple" ON users;
DROP POLICY IF EXISTS "users_insert_simple" ON users;
DROP POLICY IF EXISTS "users_update_simple" ON users;

-- ========================================
-- PASSO 3: REABILITAR RLS
-- ========================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- ========================================
-- PASSO 4: CRIAR POLÍTICAS SIMPLES E SEGURAS (SEM RECURSÃO)
-- ========================================

-- Política para SELECT: Permitir leitura para usuários autenticados
-- (temporariamente permissiva para resolver o problema)
CREATE POLICY "users_read_policy" ON users
  FOR SELECT 
  USING (
    -- Permitir se o usuário está autenticado
    auth.role() = 'authenticated'
    OR
    -- Ou se é o próprio usuário (conversão correta UUID)
    auth.uid() = user_id::uuid
  );

-- Política para INSERT: Permitir inserção para usuários autenticados
CREATE POLICY "users_insert_policy" ON users
  FOR INSERT 
  WITH CHECK (
    -- Permitir se o usuário está autenticado
    auth.role() = 'authenticated'
    AND
    -- E se o user_id corresponde ao usuário autenticado
    auth.uid() = user_id::uuid
  );

-- Política para UPDATE: Permitir atualização do próprio perfil
CREATE POLICY "users_update_policy" ON users
  FOR UPDATE 
  USING (
    -- Permitir se é o próprio usuário
    auth.uid() = user_id::uuid
  )
  WITH CHECK (
    -- E manter o mesmo user_id
    auth.uid() = user_id::uuid
  );

-- Política para DELETE: Permitir exclusão do próprio perfil
CREATE POLICY "users_delete_policy" ON users
  FOR DELETE 
  USING (
    -- Permitir se é o próprio usuário
    auth.uid() = user_id::uuid
  );

-- ========================================
-- PASSO 5: VERIFICAR SE AS POLÍTICAS FORAM CRIADAS CORRETAMENTE
-- ========================================
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'users'
ORDER BY policyname;

-- ========================================
-- PASSO 6: TESTAR SE A RECURSÃO FOI RESOLVIDA
-- ========================================
-- Esta query deve funcionar sem erro de recursão infinita
SELECT COUNT(*) as total_users FROM users;

-- ========================================
-- MENSAGEM DE SUCESSO
-- ========================================
-- Se chegou até aqui sem erros, a recursão infinita foi resolvida!
-- Agora o registro e login devem funcionar corretamente.
