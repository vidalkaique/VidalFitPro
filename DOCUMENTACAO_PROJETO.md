# MFITpersonal - Documentação Técnica

## Visão Geral do Projeto

O MFITpersonal é uma aplicação completa de gestão fitness desenvolvida com React + TypeScript no frontend e Express.js no backend, utilizando PostgreSQL (Supabase/Neon) como banco de dados.

### Tecnologias Principais
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **Roteamento**: Wouter
- **Estado**: React Query + Context API
- **Backend**: Express.js + TypeScript
- **Banco de Dados**: PostgreSQL (Supabase/Neon)
- **ORM**: Drizzle ORM
- **Autenticação**: Custom (sem bibliotecas externas)

## Estrutura do Projeto

```
├── client/                          # Frontend React
│   ├── src/
│   │   ├── components/              # Componentes reutilizáveis
│   │   │   ├── ui/                  # Componentes base (Shadcn)
│   │   │   └── auth/                # Componentes de autenticação
│   │   ├── contexts/                # Contextos React
│   │   │   └── auth-context.tsx     # Contexto de autenticação
│   │   ├── hooks/                   # Hooks customizados
│   │   ├── lib/                     # Utilitários e configurações
│   │   │   ├── supabase.ts          # Conexão com banco
│   │   │   ├── queryClient.ts       # Config React Query
│   │   │   └── utils.ts             # Utilitários gerais
│   │   ├── pages/                   # Páginas da aplicação
│   │   │   ├── landing.tsx          # Página inicial
│   │   │   ├── admin-dashboard.tsx  # Dashboard professor
│   │   │   ├── student-dashboard.tsx # Dashboard aluno
│   │   │   ├── register-student.tsx # Cadastro aluno
│   │   │   └── register-trainer.tsx # Cadastro professor
│   │   ├── App.tsx                  # Componente raiz
│   │   └── main.tsx                 # Entry point
├── server/                          # Backend Express
│   ├── index.ts                     # Servidor principal
│   ├── routes.ts                    # Rotas da API
│   ├── storage.ts                   # Interface de storage
│   └── vite.ts                      # Integração com Vite
├── shared/                          # Código compartilhado
│   └── schema.ts                    # Schema do banco (Drizzle)
├── package.json                     # Dependências
├── drizzle.config.ts               # Configuração Drizzle
└── vite.config.ts                  # Configuração Vite
```

## Arquitetura de Dados

### Schema Principal (shared/schema.ts)

O schema define todas as tabelas do banco de dados usando Drizzle ORM:

#### Tabela Users
```typescript
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 100 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: roleEnum('role').notNull(),
  registrationStatus: registrationStatusEnum('registration_status').default('pending'),
  trainerId: integer('trainer_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});
```

#### Outras Tabelas Importantes
- **exercises**: Biblioteca de exercícios
- **workout_plans**: Planos de treino
- **workout_sessions**: Sessões de treino
- **progress_records**: Registros de progresso
- **appointments**: Agendamentos
- **messages**: Sistema de mensagens
- **invoices**: Sistema financeiro

### Relacionamentos
- Users podem ter role 'student' ou 'personal_trainer'
- Students são vinculados a um trainer (trainerId)
- Workout plans são criados por trainers para students
- Progress records rastreiam evolução dos students

## Conexão Frontend ↔ Banco de Dados

### 1. Configuração da Conexão (client/src/lib/supabase.ts)

```typescript
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from '@shared/schema';

// Variável de ambiente para conexão
const DATABASE_URL = import.meta.env.VITE_DATABASE_URL || process.env.DATABASE_URL;

// Conexão usando Neon (compatível com Supabase)
const sql = neon(DATABASE_URL);
export const db = drizzle(sql, { schema });
```

### 2. Funções de Autenticação

```typescript
// Login de usuário
export async function loginUser(email: string, password: string) {
  const users = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);
  
  // Validação de senha (em produção usar bcrypt)
  if (user.passwordHash === password) {
    return { user: { ...user, passwordHash: undefined } };
  }
}

// Registro de usuário
export async function registerUser(userData) {
  const result = await db
    .insert(schema.users)
    .values(userData)
    .returning();
  
  return { user: result[0] };
}
```

### 3. Context de Autenticação (client/src/contexts/auth-context.tsx)

```typescript
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  
  const login = async (email, password) => {
    const { user, error } = await loginUser(email, password);
    if (user) {
      setUser(user);
      localStorage.setItem('mfit_user', JSON.stringify(user));
    }
    return { success: !error, error };
  };
  
  // Context value
  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
```

### 4. Uso nos Componentes

```typescript
// Em qualquer componente
import { useAuth } from '@/contexts/auth-context';

function LoginModal() {
  const { login } = useAuth();
  
  const handleSubmit = async (email, password) => {
    const result = await login(email, password);
    if (result.success) {
      // Usuário logado com sucesso
    }
  };
}
```

## Como Conectar ao Supabase

### 1. Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Crie uma nova conta ou faça login
3. Clique em "New Project"
4. Escolha organização e configure:
   - **Name**: MFITpersonal
   - **Database Password**: [escolha uma senha forte]
   - **Region**: [escolha mais próxima]

### 2. Obter Connection String

1. No dashboard do Supabase, vá em **Settings** → **Database**
2. Na seção **Connection string**, copie a **URI**
3. Substitua `[YOUR-PASSWORD]` pela senha do banco

Exemplo:
```
postgresql://postgres:[SUA-SENHA]@db.exemplo.supabase.co:5432/postgres
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Banco de dados
DATABASE_URL="postgresql://postgres:[SUA-SENHA]@db.exemplo.supabase.co:5432/postgres"
VITE_DATABASE_URL="postgresql://postgres:[SUA-SENHA]@db.exemplo.supabase.co:5432/postgres"

# Outras configurações
NODE_ENV=development
```

### 4. Executar Migrações

```bash
# Instalar dependências
npm install

# Criar tabelas no banco
npm run db:push

# Verificar se as tabelas foram criadas
# (opcional) npm run db:studio
```

### 5. Inserir Dados de Teste

Execute no SQL Editor do Supabase:

```sql
-- Inserir usuários de teste
INSERT INTO users (username, email, password_hash, role, registration_status, trainer_id) VALUES
('maria_trainer', 'maria@mfit.com', '123456', 'personal_trainer', 'active', NULL),
('joao_student', 'joao@email.com', '123456', 'student', 'active', 1);

-- Verificar inserção
SELECT id, username, email, role FROM users;
```

## Fluxo de Autenticação

### 1. Landing Page
- Usuário escolhe "Sou Aluno" ou "Sou Professor"
- Abre modal de login com tipo específico

### 2. Login
- Formulário envia email/senha para `loginUser()`
- Sistema busca usuário no banco via Drizzle ORM
- Se válido, salva no Context e localStorage
- Redireciona para dashboard apropriado

### 3. Dashboard
- `useAuth()` verifica se há usuário logado
- Renderiza componente baseado no role:
  - `student` → StudentDashboard
  - `personal_trainer` → AdminDashboard

### 4. Registro
- Páginas `/register/student` e `/register/trainer`
- Formulário chama `registerUser()`
- Insere novo usuário no banco
- Faz login automático após registro

## Estrutura dos Dashboards

### Admin Dashboard (Professores)
- **Overview**: Métricas gerais, novos alunos, próximos agendamentos
- **Students**: Lista de alunos, status dos treinos, progresso
- **Workouts**: Criação e gestão de planos de treino
- **Analytics**: Gráficos de performance, engajamento
- **Financial**: Faturas, pagamentos, relatórios financeiros
- **Communication**: Mensagens, notificações

### Student Dashboard (Alunos)
- **My Workouts**: Treinos atuais e histórico
- **Progress**: Gráficos de evolução, medidas
- **Schedule**: Agendamentos com o professor
- **Messages**: Chat com o professor

## Comandos Importantes

```bash
# Desenvolvimento
npm run dev              # Inicia servidor de desenvolvimento

# Banco de dados
npm run db:push          # Aplica schema ao banco
npm run db:studio        # Interface visual do banco

# Build
npm run build            # Build para produção
npm start                # Inicia servidor de produção
```

## Troubleshooting

### Problema: Erro de conexão com banco
**Solução**: Verificar se DATABASE_URL está correto e se o Supabase está ativo

### Problema: Tabelas não existem
**Solução**: Executar `npm run db:push` para criar as tabelas

### Problema: Login não funciona
**Solução**: Verificar se existem usuários de teste no banco

### Problema: Rotas não funcionam
**Solução**: Verificar se o arquivo `.env` está configurado corretamente

## Próximos Passos

1. **Segurança**: Implementar hash de senhas com bcrypt
2. **Validação**: Adicionar validação de dados mais robusta
3. **Features**: Implementar funcionalidades avançadas dos dashboards
4. **Deploy**: Configurar para produção no Vercel/Netlify
5. **Tests**: Adicionar testes unitários e de integração

## Suporte

Para dúvidas sobre o projeto, consulte:
- Documentação do Drizzle ORM
- Documentação do Supabase
- Guias do React Query
- Documentação do Tailwind CSS