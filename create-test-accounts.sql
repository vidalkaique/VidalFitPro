-- Script para criar contas de teste
-- Execute este script no seu banco Supabase para ter contas prontas para testar

-- Deletar usuários de teste se já existirem
DELETE FROM users WHERE email IN ('maria@mfit.com', 'joao@email.com');

-- Inserir contas de teste
INSERT INTO users (username, email, password_hash, role, registration_status, trainer_id, created_at, updated_at) VALUES
('maria_trainer', 'maria@mfit.com', '123456', 'personal_trainer', 'active', NULL, NOW(), NOW()),
('joao_student', 'joao@email.com', '123456', 'student', 'active', 1, NOW(), NOW());

-- Verificar se as contas foram criadas
SELECT id, username, email, role, registration_status FROM users WHERE email IN ('maria@mfit.com', 'joao@email.com');