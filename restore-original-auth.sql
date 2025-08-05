-- 🔄 RESTAURAR SISTEMA DE AUTENTICAÇÃO ORIGINAL
-- Execute no SQL Editor do Supabase Dashboard

-- ========================================
-- PASSO 1: ADICIONAR COLUNA PASSWORDHASH DE VOLTA
-- ========================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

-- ========================================  
-- PASSO 2: REMOVER DEPENDÊNCIA DO SUPABASE AUTH
-- ========================================
-- Tornar user_id opcional (não mais obrigatório para Supabase Auth)
ALTER TABLE users ALTER COLUMN user_id DROP NOT NULL;

-- ========================================
-- PASSO 3: CRIAR USUÁRIOS DE TESTE COM SENHAS
-- ========================================
-- Atualizar usuários existentes com senhas simples para teste
UPDATE users SET password_hash = '123456' WHERE email = 'maria@mfit.com';
UPDATE users SET password_hash = '123456' WHERE email = 'joao@email.com';

-- Inserir novos usuários de teste se não existirem
INSERT INTO users (username, email, password_hash, role, registration_status, trainer_id, created_at, updated_at)
VALUES 
  ('admin', 'admin@mfit.com', '123456', 'personal_trainer', 'active', NULL, NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- ========================================
-- PASSO 4: SIMPLIFICAR POLÍTICAS RLS PARA SISTEMA ORIGINAL
-- ========================================
-- Remover políticas complexas
DROP POLICY IF EXISTS "users_read_own" ON users;
DROP POLICY IF EXISTS "users_insert_own" ON users;
DROP POLICY IF EXISTS "users_update_own" ON users;
DROP POLICY IF EXISTS "users_delete_policy" ON users;
DROP POLICY IF EXISTS "users_read_policy" ON users;
DROP POLICY IF EXISTS "users_insert_policy" ON users;
DROP POLICY IF EXISTS "users_update_policy" ON users;

-- Criar políticas simples para sistema original
CREATE POLICY "allow_all_read" ON users FOR SELECT USING (true);
CREATE POLICY "allow_all_insert" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_all_update" ON users FOR UPDATE USING (true);

-- ========================================
-- PASSO 5: VERIFICAR SE FUNCIONOU
-- ========================================
SELECT 
  username, 
  email, 
  role,
  CASE WHEN password_hash IS NOT NULL THEN 'SIM' ELSE 'NÃO' END as has_password
FROM users
ORDER BY created_at DESC;
