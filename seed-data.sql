-- Seed data for MFITpersonal application
-- This file contains initial data for testing the application

-- Insert test users
INSERT INTO users (username, email, password_hash, role, registration_status, trainer_id, created_at, updated_at) VALUES
('maria_trainer', 'maria@mfit.com', 'hashed_password_123', 'personal_trainer', 'active', NULL, NOW(), NOW()),
('joao_student', 'joao@email.com', 'hashed_password_123', 'student', 'active', 1, NOW(), NOW()),
('ana_student', 'ana@email.com', 'hashed_password_123', 'student', 'active', 1, NOW(), NOW()),
('carlos_student', 'carlos@email.com', 'hashed_password_123', 'student', 'pending', 1, NOW(), NOW());

-- Insert sample exercises
INSERT INTO exercises (name, description, muscle_groups, equipment, difficulty, video_url, image_url, instructions, created_at, updated_at) VALUES
('Supino Reto', 'Exercício para peito, ombros e tríceps', ARRAY['peito', 'ombros', 'triceps'], 'barra', 'intermediário', NULL, NULL, ARRAY['Deite no banco', 'Pegue a barra', 'Abaixe controladamente', 'Empurre para cima'], NOW(), NOW()),
('Agachamento Livre', 'Exercício composto para pernas e glúteos', ARRAY['quadriceps', 'gluteos', 'isquiotibiais'], 'barra', 'avançado', NULL, NULL, ARRAY['Posicione a barra', 'Desça controladamente', 'Suba mantendo postura'], NOW(), NOW()),
('Flexão de Braço', 'Exercício de peso corporal para peito e braços', ARRAY['peito', 'triceps', 'core'], 'peso_corporal', 'iniciante', NULL, NULL, ARRAY['Posição de prancha', 'Abaixe o corpo', 'Empurre para cima'], NOW(), NOW());

-- Insert workout templates
INSERT INTO workout_templates (name, description, estimated_duration, difficulty, muscle_groups, exercise_ids, created_at, updated_at) VALUES
('Hipertrofia Peito/Tríceps', 'Treino focado em desenvolvimento do peito e tríceps', 60, 'intermediário', ARRAY['peito', 'triceps'], ARRAY[1, 3], NOW(), NOW()),
('Força Pernas', 'Treino de força para membros inferiores', 75, 'avançado', ARRAY['quadriceps', 'gluteos'], ARRAY[2], NOW(), NOW()),
('Treino Iniciante', 'Treino básico para iniciantes', 45, 'iniciante', ARRAY['peito', 'pernas'], ARRAY[2, 3], NOW(), NOW());

-- Insert workout plans
INSERT INTO workout_plans (student_id, trainer_id, template_id, name, description, start_date, end_date, schedule, status, created_at, updated_at) VALUES
(2, 1, 1, 'Plano João - Hipertrofia', 'Plano personalizado para ganho de massa muscular', '2024-01-15', '2024-03-15', '{"monday": ["Peito/Tríceps"], "wednesday": ["Costas/Bíceps"], "friday": ["Pernas"]}', 'active', NOW(), NOW()),
(3, 1, 2, 'Plano Ana - Força', 'Plano focado em ganho de força', '2024-01-20', '2024-04-20', '{"tuesday": ["Força Pernas"], "thursday": ["Força Braços"], "saturday": ["Força Core"]}', 'active', NOW(), NOW());

-- Insert progress trackings
INSERT INTO progress_trackings (student_id, trainer_id, measurement_type, value, unit, measurement_date, notes, created_at, updated_at) VALUES
(2, 1, 'weight', 75.5, 'kg', '2024-01-15', 'Peso inicial', NOW(), NOW()),
(2, 1, 'weight', 74.8, 'kg', '2024-02-01', 'Redução de peso conforme planejado', NOW(), NOW()),
(3, 1, 'weight', 62.0, 'kg', '2024-01-20', 'Peso inicial Ana', NOW(), NOW()),
(3, 1, 'muscle_mass', 45.2, 'kg', '2024-01-20', 'Massa muscular inicial', NOW(), NOW());

-- Insert appointments
INSERT INTO appointments (student_id, trainer_id, appointment_date, start_time, end_time, status, notes, created_at, updated_at) VALUES
(2, 1, '2024-02-05', '14:00:00', '15:00:00', 'scheduled', 'Sessão de avaliação de progresso', NOW(), NOW()),
(3, 1, '2024-02-06', '16:00:00', '17:00:00', 'scheduled', 'Treino personalizado', NOW(), NOW()),
(2, 1, '2024-01-30', '14:00:00', '15:00:00', 'completed', 'Sessão concluída com sucesso', NOW(), NOW());

-- Insert messages
INSERT INTO messages (sender_id, receiver_id, content, is_read, created_at, updated_at) VALUES
(2, 1, 'Olá professor! Tenho uma dúvida sobre o exercício de supino. Como posso melhorar minha postura?', FALSE, NOW(), NOW()),
(1, 2, 'Oi João! Vou te explicar os pontos principais: mantenha os ombros retraídos, peito empinado e os pés bem apoiados no chão.', TRUE, NOW() - INTERVAL '5 minutes', NOW()),
(2, 1, 'Entendi! E sobre a respiração?', FALSE, NOW() - INTERVAL '2 minutes', NOW()),
(3, 1, 'Obrigada pelo plano personalizado! Estou muito motivada.', FALSE, NOW() - INTERVAL '1 day', NOW());

-- Insert invoices
INSERT INTO invoices (student_id, trainer_id, amount, description, status, issue_date, due_date, payment_date, created_at, updated_at) VALUES
(2, 1, 150.00, 'Mensalidade Janeiro 2024', 'paid', '2024-01-15', '2024-01-30', '2024-01-28', NOW(), NOW()),
(3, 1, 200.00, 'Mensalidade Janeiro 2024', 'pending', '2024-01-20', '2024-02-05', NULL, NOW(), NOW()),
(4, 1, 300.00, 'Plano VIP - Janeiro 2024', 'overdue', '2024-01-10', '2024-01-25', NULL, NOW(), NOW());

-- Insert subscription plans
INSERT INTO plans (name, description, price, billing_cycle, features, created_at, updated_at) VALUES
('Básico', 'Plano básico com treinos personalizados', 100.00, 'monthly', ARRAY['Treinos personalizados', 'Acompanhamento básico'], NOW(), NOW()),
('Premium', 'Plano premium com acompanhamento completo', 150.00, 'monthly', ARRAY['Treinos personalizados', 'Acompanhamento nutricional', 'Chat direto'], NOW(), NOW()),
('VIP', 'Plano VIP com todos os benefícios', 300.00, 'monthly', ARRAY['Treinos personalizados', 'Acompanhamento nutricional', 'Chat direto', 'Sessões presenciais'], NOW(), NOW());

-- Insert subscriptions
INSERT INTO subscriptions (student_id, plan_id, start_date, end_date, status, created_at, updated_at) VALUES
(2, 2, '2024-01-15', '2024-02-15', 'active', NOW(), NOW()),
(3, 1, '2024-01-20', '2024-02-20', 'active', NOW(), NOW()),
(4, 3, '2023-12-10', '2024-01-10', 'cancelled', NOW(), NOW());

-- Insert notifications
INSERT INTO notifications (user_id, notification_type, message_content, is_read, created_at, updated_at) VALUES
(1, 'workout_reminder', 'João Silva tem treino agendado para hoje às 14:00', FALSE, NOW(), NOW()),
(1, 'message', 'Nova mensagem de João Silva', FALSE, NOW() - INTERVAL '2 minutes', NOW()),
(1, 'payment', 'Pagamento recebido de Ana Costa - R$ 200,00', TRUE, NOW() - INTERVAL '1 day', NOW()),
(2, 'workout_reminder', 'Lembrete: Seu treino é hoje às 14:00', FALSE, NOW(), NOW()),
(3, 'workout_reminder', 'Lembrete: Seu treino é amanhã às 16:00', FALSE, NOW(), NOW());