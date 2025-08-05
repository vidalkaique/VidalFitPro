-- 🚀 TRIGGER AUTOMÁTICO PARA SIMPLIFICAR REGISTRO
-- Execute no SQL Editor do Supabase Dashboard

-- ========================================
-- FUNÇÃO QUE CRIA PERFIL AUTOMATICAMENTE
-- ========================================
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  -- Criar perfil na tabela users automaticamente
  INSERT INTO public.users (
    user_id,
    username, 
    email,
    role,
    registration_status,
    trainer_id,
    created_at,
    updated_at
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')::user_role,
    'active'::registration_status,
    NULL,
    NOW(),
    NOW()
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- TRIGGER QUE EXECUTA A FUNÇÃO AUTOMATICAMENTE
-- ========================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ========================================
-- TESTAR SE FUNCIONOU
-- ========================================
SELECT 'Trigger criado com sucesso!' as status;
