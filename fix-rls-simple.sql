-- 🚀 SCRIPT PARA SIMPLIFICAR POLÍTICAS RLS E EVITAR RECURSÃO
-- Execute no SQL Editor do Supabase Dashboard

-- ========================================
-- PASSO 1: REMOVER POLÍTICAS COMPLEXAS QUE CAUSAM RECURSÃO
-- ========================================
DROP POLICY IF EXISTS "Users can view relevant user data" ON users;
DROP POLICY IF EXISTS "Users can update their own data" ON users;

-- ========================================
-- PASSO 2: MANTER APENAS POLÍTICAS SIMPLES E SEGURAS
-- ========================================

-- Política de leitura: usuário autenticado pode ver seu próprio perfil
CREATE POLICY "users_read_own" ON users
  FOR SELECT 
  USING (auth.uid() = user_id::uuid);

-- Política de inserção: usuário autenticado pode criar seu próprio perfil
CREATE POLICY "users_insert_own" ON users
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id::uuid);

-- Política de atualização: usuário pode atualizar seu próprio perfil
CREATE POLICY "users_update_own" ON users
  FOR UPDATE 
  USING (auth.uid() = user_id::uuid)
  WITH CHECK (auth.uid() = user_id::uuid);

-- ========================================
-- PASSO 3: VERIFICAR POLÍTICAS FINAIS
-- ========================================
SELECT 
  policyname,
  cmd,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'users'
ORDER BY policyname;
