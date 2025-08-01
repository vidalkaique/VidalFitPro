# MFITpersonal - Sistema de Gestão Fitness

Sistema completo de gestão fitness para alunos e professores com dashboard administrativo ultra-avançado.

## 🚀 Características

### Para Alunos
- Dashboard personalizado com treinos atuais
- Acompanhamento de progresso e medidas corporais
- Sistema de mensagens com professor
- Agendamento de sessões de treino
- Histórico de exercícios e evolução

### Para Professores/Administradores
- **Visão Geral/Analytics:** Métricas em tempo real, gráficos de crescimento, KPIs
- **Gestão Completa de Alunos:** CRUD, perfis detalhados, histórico, tags
- **Sistema de Treinos Avançado:** Templates reutilizáveis, biblioteca de exercícios
- **Centro de Avaliações:** Formulários personalizáveis, acompanhamento de progresso
- **Gestão Financeira:** Faturas, cobrança automática, relatórios financeiros
- **Sistema de Comunicação:** Chat em tempo real, notificações, templates
- **Agendamento Inteligente:** Calendário interativo, lembretes automáticos
- **Relatórios e Analytics:** Análises de performance e engajamento

## 🛠 Stack Tecnológica

### Frontend
- **React 18** com TypeScript
- **Tailwind CSS** para styling
- **Shadcn UI** para componentes avançados
- **React Router (Wouter)** para navegação
- **React Query** para gerenciamento de estado server
- **React Hook Form** para formulários
- **Zustand** para estado global
- **Recharts** para visualizações

### Backend/Database
- **Supabase** (PostgreSQL) com esquema completo
- **Drizzle ORM** para queries type-safe
- **Supabase Auth** para autenticação
- **Supabase Storage** para arquivos
- **Supabase Realtime** para notificações
- **Row Level Security (RLS)** configurado

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase
- NPM ou Yarn

## 🔧 Configuração do Supabase

### 1. Criar Projeto no Supabase

1. Acesse [Supabase Dashboard](https://supabase.com/dashboard/projects)
2. Clique em "New Project"
3. Escolha sua organização
4. Preencha:
   - **Name:** MFITpersonal
   - **Database Password:** (crie uma senha forte)
   - **Region:** escolha a mais próxima
5. Clique em "Create new project"

### 2. Obter URL de Conexão

1. No dashboard do projeto, clique no botão **"Connect"** no topo
2. Vá para a aba **"Connection string"**
3. Selecione **"Transaction pooler"**
4. Copie a URI de conexão
5. Substitua `[YOUR-PASSWORD]` pela senha do banco que você definiu

Exemplo:
```
postgresql://postgres.abcdefghijklmnop:[SUA-SENHA]@aws-0-us-west-1.pooler.supabase.com:6543/postgres
```

### 3. Configurar Variável de Ambiente

1. No Replit, vá em **Secrets** (ícone de cadeado no painel lateral)
2. Adicione uma nova secret:
   - **Key:** `DATABASE_URL`
   - **Value:** (cole sua URI de conexão do Supabase)

### 4. Executar Migrações

Depois de configurar a `DATABASE_URL`, execute o comando para criar as tabelas:

```bash
npm run db:push
```

Este comando criará automaticamente todas as tabelas do schema no seu banco Supabase.

## 🏃 Como Executar

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Banco de Dados
- Configure a `DATABASE_URL` como mostrado acima
- Execute as migrações: `npm run db:push`

### 3. Executar o Projeto
```bash
npm run dev
```

O projeto estará disponível em `http://localhost:5000`

## 👤 Contas de Teste

O sistema vem com contas pré-configuradas para teste:

### Professor/Admin
- **Email:** maria@mfit.com
- **Senha:** 123456

### Aluno
- **Email:** joao@email.com
- **Senha:** 123456

## 🗄️ Estrutura do Banco de Dados

O sistema utiliza um schema PostgreSQL completo com 23 tabelas principais:

### Tabelas Principais
- **users** - Usuários (alunos e professores)
- **exercises** - Biblioteca de exercícios
- **workout_templates** - Templates reutilizáveis de treino
- **workout_plans** - Planos personalizados para alunos
- **progress_trackings** - Acompanhamento de medidas
- **appointments** - Agendamentos de sessões
- **messages** - Sistema de mensagens
- **invoices** - Gestão financeira
- **notifications** - Sistema de notificações

### Funcionalidades do Schema
- Relacionamentos completos entre entidades
- Enums para dados tipados (status, tipos, etc.)
- Campos de auditoria (created_at, updated_at)
- Suporte a múltiplos tipos de progresso
- Sistema de metas e desafios
- Gestão de assinaturas e planos

## 🎯 Funcionalidades Implementadas

### ✅ Autenticação e Autorização
- [x] Login diferenciado (Aluno/Professor)
- [x] Contexto de autenticação React
- [x] Proteção de rotas por role
- [x] Persistência de sessão

### ✅ Dashboard do Aluno
- [x] Treino do dia
- [x] Progresso pessoal
- [x] Próximas sessões
- [x] Sistema de mensagens
- [x] Interface responsiva

### ✅ Dashboard Administrativo Avançado
- [x] **Visão Geral:** KPIs, gráficos, atividade recente
- [x] **Gestão de Alunos:** CRUD completo, filtros, paginação
- [x] **Sistema de Treinos:** Templates, biblioteca de exercícios, analytics
- [x] **Gestão Financeira:** Faturas, assinaturas, relatórios
- [x] **Comunicação:** Chat em tempo real, notificações, templates
- [x] **Relatórios e Analytics:** Métricas de performance, engajamento

### 🚧 Em Desenvolvimento
- [ ] Centro de Avaliações com formulários personalizados
- [ ] Agendamento inteligente com calendário
- [ ] Sistema de metas e desafios
- [ ] Integração com gráficos (Recharts)
- [ ] Upload de fotos de progresso
- [ ] Sistema de pagamentos

## 📱 Interface e Design

### Design System
- **Shadcn UI** para componentes consistentes
- **Tailwind CSS** com variáveis customizadas
- **Design responsivo** mobile-first
- **Modo escuro** preparado
- **Gradientes personalizados** para CTAs

### Cores do Tema
- **Primary:** `hsl(207, 90%, 54%)` (Azul vibrante)
- **Secondary:** `hsl(166, 94%, 38%)` (Verde esmeralda)
- **Warning:** `hsl(42, 96%, 59%)` (Amarelo dourado)
- **Success:** `hsl(158, 64%, 52%)` (Verde sucesso)

## 🔧 Tecnologias e Arquitetura

### Frontend Stack
```
React 18 + TypeScript
├── Wouter (Routing)
├── TanStack Query (Server State)
├── Zustand (Client State)
├── React Hook Form (Forms)
├── Tailwind CSS (Styling)
├── Shadcn UI (Components)
└── Lucide React (Icons)
```

### Backend/Database Stack
```
Supabase PostgreSQL
├── Drizzle ORM (Type-safe queries)
├── Connection Pooling
├── Row Level Security (RLS)
└── Real-time subscriptions
```

### Desenvolvimento
```
Vite (Build tool)
├── TypeScript (Type safety)
├── ESLint (Code quality)
├── Hot Module Replacement
└── Development server
```

## 🚀 Deploy

### Preparação para Deploy

1. **Configurar Variáveis de Ambiente de Produção**
   ```bash
   DATABASE_URL=sua_url_de_producao_supabase
   ```

2. **Build do Projeto**
   ```bash
   npm run build
   ```

3. **Deploy no Replit**
   - Use o botão "Deploy" na interface do Replit
   - Configure as variáveis de ambiente no painel de deploy
   - O app ficará disponível em um domínio `.replit.app`

## 📚 Documentação Adicional

### Estrutura de Pastas
```
├── client/src/
│   ├── components/        # Componentes reutilizáveis
│   │   ├── admin/        # Componentes do dashboard admin
│   │   ├── student/      # Componentes do dashboard aluno
│   │   ├── auth/         # Componentes de autenticação
│   │   └── ui/           # Componentes base (Shadcn)
│   ├── contexts/         # Contextos React
│   ├── hooks/            # Hooks customizados
│   ├── lib/              # Utilitários e configurações
│   └── pages/            # Páginas da aplicação
├── server/               # API backend
├── shared/               # Schema e tipos compartilhados
└── docs/                # Documentação
```

### Scripts Disponíveis
```bash
npm run dev          # Executar em desenvolvimento
npm run build        # Build para produção
npm run db:push      # Aplicar schema ao banco
npm run db:studio    # Interface visual do banco
npm run type-check   # Verificar tipos TypeScript
```

## 🤝 Contribuição

Para contribuir com o projeto:

1. Fork o repositório
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

**MFITpersonal** - Sistema completo de gestão fitness com tecnologia moderna e interface profissional.
