-- Dados de teste para a aplicação MFITpersonal
-- Execute no seu banco Supabase/Neon para ter dados prontos

-- Deletar dados existentes se necessário
-- DELETE FROM users WHERE email IN ('maria@mfit.com', 'joao@email.com');

-- Inserir contas de teste
INSERT INTO users (username, email, password_hash, role, registration_status, trainer_id) VALUES
('maria_trainer', 'maria@mfit.com', '123456', 'personal_trainer', 'active', NULL),
('joao_student', 'joao@email.com', '123456', 'student', 'active', 1)
ON CONFLICT (email) DO NOTHING;

-- Verificar os dados
SELECT id, username, email, role, registration_status FROM users;