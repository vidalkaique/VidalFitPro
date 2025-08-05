import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

// Configuração do cliente Supabase
const supabaseUrl = 'https://bgrrwdplufnbxbnkbzvw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJncnJ3ZHBsdWZuYnhibmtienZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjU1MzIsImV4cCI6MjA2OTU0MTUzMn0.-c04ge-kmsSaaqn6PySq55G3Kt0N2sGM2VdoW0WMk5c';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// ===== AUTENTICAÇÃO E USUÁRIOS =====
export const authService = {
  // Login customizado
  async login(email: string, password: string) {
    try {
      console.log('🔐 Fazendo login:', email);
      
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        throw new Error('Usuário não encontrado');
      }

      // Verificar senha (assumindo que temos hash no BD)
      // Por enquanto comparação simples para desenvolvimento
      if (user.password_hash !== password) {
        throw new Error('Senha incorreta');
      }

      console.log('✅ Login realizado com sucesso');
      return { user, error: null };
    } catch (error) {
      console.error('❌ Erro no login:', error);
      return { user: null, error };
    }
  },

  // Registro customizado
  async register(userData: {
    name: string;
    email: string;
    password: string;
    user_type: 'personal_trainer' | 'student';
    phone?: string;
  }) {
    try {
      console.log('👤 Criando usuário:', userData.email);
      
      const { data: user, error } = await supabase
        .from('users')
        .insert([{
          name: userData.name,
          email: userData.email,
          password_hash: userData.password, // Em produção, usar hash real
          user_type: userData.user_type,
          phone: userData.phone,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        throw error;
      }

      console.log('✅ Usuário criado com sucesso');
      return { user, error: null };
    } catch (error) {
      console.error('❌ Erro no registro:', error);
      return { user: null, error };
    }
  },

  // Buscar perfil do usuário
  async getUserProfile(userId: number) {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { user, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar perfil:', error);
      return { user: null, error };
    }
  },

  // Atualizar perfil
  async updateProfile(userId: number, updates: Partial<any>) {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return { user, error: null };
    } catch (error) {
      console.error('❌ Erro ao atualizar perfil:', error);
      return { user: null, error };
    }
  }
};

// ===== EXERCÍCIOS =====
export const exerciseService = {
  // Listar exercícios
  async getExercises(filters?: {
    category?: string;
    muscle_group?: string;
    equipment?: string;
    search?: string;
  }) {
    try {
      let query = supabase.from('exercises').select('*');

      if (filters?.category) {
        query = query.eq('category', filters.category);
      }
      if (filters?.muscle_group) {
        query = query.eq('primary_muscle_group', filters.muscle_group);
      }
      if (filters?.equipment) {
        query = query.eq('equipment', filters.equipment);
      }
      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      const { data: exercises, error } = await query.order('name');

      if (error) throw error;
      return { exercises, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar exercícios:', error);
      return { exercises: [], error };
    }
  },

  // Criar exercício
  async createExercise(exerciseData: {
    name: string;
    description: string;
    category: string;
    primary_muscle_group: string;
    secondary_muscle_groups?: string[];
    equipment: string;
    difficulty_level: string;
    instructions: string[];
    tips?: string[];
    created_by: number;
  }) {
    try {
      const { data: exercise, error } = await supabase
        .from('exercises')
        .insert([{
          ...exerciseData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return { exercise, error: null };
    } catch (error) {
      console.error('❌ Erro ao criar exercício:', error);
      return { exercise: null, error };
    }
  }
};

// ===== TREINOS =====
export const workoutService = {
  // Listar treinos do usuário
  async getUserWorkouts(userId: number) {
    try {
      const { data: workouts, error } = await supabase
        .from('workouts')
        .select(`
          *,
          workout_exercises (
            *,
            exercises (*)
          )
        `)
        .eq('student_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { workouts, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar treinos:', error);
      return { workouts: [], error };
    }
  },

  // Criar treino
  async createWorkout(workoutData: {
    title: string;
    description?: string;
    student_id: number;
    trainer_id?: number;
    type: string;
    difficulty_level: string;
    estimated_duration: number;
    exercises: Array<{
      exercise_id: number;
      sets: number;
      reps?: number;
      weight?: number;
      duration?: number;
      rest_time?: number;
      notes?: string;
    }>;
  }) {
    try {
      // Criar o treino
      const { data: workout, error: workoutError } = await supabase
        .from('workouts')
        .insert([{
          title: workoutData.title,
          description: workoutData.description,
          student_id: workoutData.student_id,
          trainer_id: workoutData.trainer_id,
          type: workoutData.type,
          difficulty_level: workoutData.difficulty_level,
          estimated_duration: workoutData.estimated_duration,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (workoutError) throw workoutError;

      // Adicionar exercícios ao treino
      if (workoutData.exercises.length > 0) {
        const workoutExercises = workoutData.exercises.map((exercise, index) => ({
          workout_id: workout.id,
          exercise_id: exercise.exercise_id,
          order_index: index + 1,
          sets: exercise.sets,
          reps: exercise.reps,
          weight: exercise.weight,
          duration: exercise.duration,
          rest_time: exercise.rest_time,
          notes: exercise.notes
        }));

        const { error: exercisesError } = await supabase
          .from('workout_exercises')
          .insert(workoutExercises);

        if (exercisesError) throw exercisesError;
      }

      return { workout, error: null };
    } catch (error) {
      console.error('❌ Erro ao criar treino:', error);
      return { workout: null, error };
    }
  },

  // Registrar execução de treino
  async logWorkoutExecution(executionData: {
    workout_id: number;
    student_id: number;
    started_at: string;
    completed_at?: string;
    exercises: Array<{
      workout_exercise_id: number;
      sets_completed: number;
      reps_completed?: number;
      weight_used?: number;
      duration_completed?: number;
      notes?: string;
    }>;
  }) {
    try {
      // Criar execução do treino
      const { data: execution, error: executionError } = await supabase
        .from('workout_executions')
        .insert([{
          workout_id: executionData.workout_id,
          student_id: executionData.student_id,
          started_at: executionData.started_at,
          completed_at: executionData.completed_at,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (executionError) throw executionError;

      // Registrar execução dos exercícios
      if (executionData.exercises.length > 0) {
        const exerciseExecutions = executionData.exercises.map(exercise => ({
          execution_id: execution.id,
          workout_exercise_id: exercise.workout_exercise_id,
          sets_completed: exercise.sets_completed,
          reps_completed: exercise.reps_completed,
          weight_used: exercise.weight_used,
          duration_completed: exercise.duration_completed,
          notes: exercise.notes
        }));

        const { error: exercisesError } = await supabase
          .from('workout_exercise_executions')
          .insert(exerciseExecutions);

        if (exercisesError) throw exercisesError;
      }

      return { execution, error: null };
    } catch (error) {
      console.error('❌ Erro ao registrar execução:', error);
      return { execution: null, error };
    }
  }
};

// ===== PROGRESSO =====
export const progressService = {
  // Buscar medidas corporais
  async getBodyMeasurements(userId: number) {
    try {
      const { data: measurements, error } = await supabase
        .from('body_measurements')
        .select('*')
        .eq('student_id', userId)
        .order('measurement_date', { ascending: false });

      if (error) throw error;
      return { measurements, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar medidas:', error);
      return { measurements: [], error };
    }
  },

  // Adicionar medida corporal
  async addBodyMeasurement(measurementData: {
    student_id: number;
    weight?: number;
    height?: number;
    body_fat_percentage?: number;
    muscle_mass?: number;
    measurements: Record<string, number>;
    measurement_date: string;
    notes?: string;
  }) {
    try {
      const { data: measurement, error } = await supabase
        .from('body_measurements')
        .insert([{
          ...measurementData,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return { measurement, error: null };
    } catch (error) {
      console.error('❌ Erro ao adicionar medida:', error);
      return { measurement: null, error };
    }
  },

  // Buscar recordes pessoais
  async getPersonalRecords(userId: number) {
    try {
      const { data: records, error } = await supabase
        .from('personal_records')
        .select(`
          *,
          exercises (name, category)
        `)
        .eq('student_id', userId)
        .order('achieved_at', { ascending: false });

      if (error) throw error;
      return { records, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar recordes:', error);
      return { records: [], error };
    }
  },

  // Adicionar recorde pessoal
  async addPersonalRecord(recordData: {
    student_id: number;
    exercise_id: number;
    record_type: string;
    value: number;
    unit: string;
    achieved_at: string;
    notes?: string;
  }) {
    try {
      const { data: record, error } = await supabase
        .from('personal_records')
        .insert([{
          ...recordData,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return { record, error: null };
    } catch (error) {
      console.error('❌ Erro ao adicionar recorde:', error);
      return { record: null, error };
    }
  }
};

// ===== METAS =====
export const goalService = {
  // Buscar metas do usuário
  async getUserGoals(userId: number) {
    try {
      const { data: goals, error } = await supabase
        .from('goals')
        .select('*')
        .eq('student_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { goals, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar metas:', error);
      return { goals: [], error };
    }
  },

  // Criar meta
  async createGoal(goalData: {
    student_id: number;
    trainer_id?: number;
    title: string;
    description?: string;
    goal_type: string;
    target_value: number;
    current_value: number;
    unit: string;
    target_date: string;
    priority: string;
  }) {
    try {
      const { data: goal, error } = await supabase
        .from('goals')
        .insert([{
          ...goalData,
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return { goal, error: null };
    } catch (error) {
      console.error('❌ Erro ao criar meta:', error);
      return { goal: null, error };
    }
  },

  // Atualizar progresso da meta
  async updateGoalProgress(goalId: number, currentValue: number) {
    try {
      const { data: goal, error } = await supabase
        .from('goals')
        .update({
          current_value: currentValue,
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .select()
        .single();

      if (error) throw error;
      return { goal, error: null };
    } catch (error) {
      console.error('❌ Erro ao atualizar meta:', error);
      return { goal: null, error };
    }
  }
};

// ===== NOTIFICAÇÕES =====
export const notificationService = {
  // Buscar notificações do usuário
  async getUserNotifications(userId: number) {
    try {
      const { data: notifications, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return { notifications, error: null };
    } catch (error) {
      console.error('❌ Erro ao buscar notificações:', error);
      return { notifications: [], error };
    }
  },

  // Criar notificação
  async createNotification(notificationData: {
    user_id: number;
    title: string;
    message: string;
    type: 'message' | 'workout_reminder' | 'invoice_due' | 'appointment_reminder' | 'goal_update' | 'challenge_update' | 'new_plan' | 'form_assigned' | 'other';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    related_entity_type?: string;
    related_entity_id?: number;
  }) {
    try {
      const { data: notification, error } = await supabase
        .from('notifications')
        .insert([{
          ...notificationData,
          is_read: false,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return { notification, error: null };
    } catch (error) {
      console.error('❌ Erro ao criar notificação:', error);
      return { notification: null, error };
    }
  },

  // Marcar como lida
  async markAsRead(notificationId: number) {
    try {
      const { data: notification, error } = await supabase
        .from('notifications')
        .update({
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('id', notificationId)
        .select()
        .single();

      if (error) throw error;
      return { notification, error: null };
    } catch (error) {
      console.error('❌ Erro ao marcar notificação:', error);
      return { notification: null, error };
    }
  }
};

// ===== ANALYTICS =====
export const analyticsService = {
  // Buscar dados de dashboard
  async getDashboardStats(userId: number) {
    try {
      // Estatísticas básicas
      const [studentsCount, goalsCount] = await Promise.all([
        supabase.from('trainer_student_relationships').select('*', { count: 'exact' }).eq('trainer_id', userId),
        // supabase.from('workout_plans').select('*', { count: 'exact' }).eq('trainer_id', userId), // TODO: Implementar após criar tabela
        supabase.from('goals').select('*', { count: 'exact' }).eq('trainer_id', userId)
      ]);

      return {
        studentsCount: studentsCount.count || 0,
        workoutsCount: 0, // TODO: Implementar após criar tabela workout_plans
        goalsCount: goalsCount.count || 0
      };
    } catch (error) {
      console.error('❌ Erro ao buscar estatísticas:', error);
      throw error;
    }
  },

  // TODO: Implementar após criar tabela invoices no Supabase
  /*
  // Buscar dados de receita
  async getRevenueData(trainerId: number) {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('trainer_id', trainerId)
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erro ao buscar dados de receita:', error);
      throw error;
    }
  }
  */

  // Placeholder para dados de receita futuros
  async getRevenueData(trainerId: number) {
    // TODO: Implementar após criar tabela invoices
    return [];
  }
};

// ===== MENSAGENS =====
export const messageService = {
  // TODO: Implementar após criar tabela messages no Supabase
  /*
  // Buscar conversas do usuário
  async getUserConversations(userId: number) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:sender_id(id, name, email),
          recipient:recipient_id(id, name, email)
        `)
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erro ao buscar conversas:', error);
      throw error;
    }
  },
  */

  // Placeholder para funcionalidades de mensagens futuras
  async getUserConversations(userId: number) {
    // TODO: Implementar após criar tabela messages
    return [];
  },

  // Placeholder para funcionalidades de mensagens futuras
  async getChatHistory(userId1: number, userId2: number) {
    // TODO: Implementar após criar tabela messages
    return [];
  }
};

// ===== INVOICES MANAGEMENT =====
export const invoicesService = {
  // Buscar faturas do aluno (Regra 8: Proper Error Handling)
  async getStudentInvoices(studentId: number) {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('student_id, amount, due_date, description, status, created_at, invoice_number')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar faturas:', error);
        throw new Error('Erro ao buscar faturas');
      }

      console.log('📋 FATURAS CARREGADAS:', data);
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar faturas:', error);
      throw error;
    }
  },

  // Criar fatura (Regra 8: Proper Error Handling)
  async createInvoice(invoiceData: {
    student_id: number;
    trainer_id: number;
    amount: number;
    due_date: string;
    description: string;
    status: string;
  }) {
    try {
      // Gerar número da fatura único
      const invoiceNumber = `INV-${Date.now()}`;
      const issueDate = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('invoices')
        .insert([
          {
            invoice_number: invoiceNumber,
            student_id: invoiceData.student_id,
            trainer_id: invoiceData.trainer_id,
            amount: invoiceData.amount,
            issue_date: issueDate,
            due_date: invoiceData.due_date,
            description: invoiceData.description,
            status: invoiceData.status,
            created_at: new Date().toISOString()
          }
        ])
        .select();

      if (error) {
        console.error('Erro ao criar fatura:', error);
        throw new Error('Erro ao criar fatura: ' + error.message);
      }

      console.log('💰 FATURA CRIADA:', data);
      return data?.[0];
    } catch (error) {
      console.error('Erro ao criar fatura:', error);
      throw new Error('Erro ao criar fatura');
    }
  },

  // Atualizar status da fatura
  async updateInvoiceStatus(invoiceId: number, status: 'open' | 'paid' | 'overdue'): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', invoiceId)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar status da fatura:', error);
        throw new Error(`Erro ao atualizar fatura: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Erro ao atualizar status da fatura:', error);
      throw new Error('Erro ao atualizar status da fatura');
    }
  },

  // Excluir fatura
  deleteInvoice: async (invoiceId: number): Promise<void> => {
    try {
      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', invoiceId);

      if (error) {
        console.error('Erro ao excluir fatura:', error);
        throw new Error(`Erro ao excluir fatura: ${error.message}`);
      }
    } catch (error) {
      console.error('Erro ao excluir fatura:', error);
      throw new Error('Erro ao excluir fatura');
    }
  }
};

// ===== PLANS MANAGEMENT =====
export const plansService = {
  // Buscar planos do trainer
  getTrainerPlans: async (trainerId: number): Promise<any[]> => {
    try {
      const { data, error } = await supabase
        .from('billing_plans')
        .select('*')
        .eq('trainer_id', trainerId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar planos do trainer:', error);
        throw new Error(`Erro ao buscar planos: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Erro ao buscar planos do trainer:', error);
      throw new Error('Erro ao buscar planos do trainer');
    }
  },

  // Criar novo plano
  createPlan: async (planData: {
    trainer_id: number;
    name: string;
    description: string;
    value: number;
    is_recurring: boolean;
    billing_frequency?: 'monthly' | 'quarterly' | 'annually' | null;
    allow_app_payment: boolean;
  }): Promise<any> => {
    try {
      const { data, error } = await supabase
        .from('billing_plans')
        .insert([
          {
            trainer_id: planData.trainer_id,
            name: planData.name,
            description: planData.description,
            value: planData.value,
            is_recurring: planData.is_recurring,
            billing_frequency: planData.billing_frequency,
            allow_app_payment: planData.allow_app_payment,
            is_active: true,
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar plano:', error);
        throw new Error(`Erro ao criar plano: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Erro ao criar plano:', error);
      throw new Error('Erro ao criar plano');
    }
  },

  // Atualizar plano
  updatePlan: async (planId: number, planData: {
    name?: string;
    description?: string;
    value?: number;
    is_recurring?: boolean;
    billing_frequency?: 'monthly' | 'quarterly' | 'annually' | null;
    allow_app_payment?: boolean;
    is_active?: boolean;
  }): Promise<any> => {
    try {
      const { data, error } = await supabase
        .from('billing_plans')
        .update({ ...planData, updated_at: new Date().toISOString() })
        .eq('id', planId)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar plano:', error);
        throw new Error(`Erro ao atualizar plano: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Erro ao atualizar plano:', error);
      throw new Error('Erro ao atualizar plano');
    }
  },

  // Excluir plano
  deletePlan: async (planId: number): Promise<void> => {
    try {
      const { error } = await supabase
        .from('billing_plans')
        .delete()
        .eq('id', planId);

      if (error) {
        console.error('Erro ao excluir plano:', error);
        throw new Error(`Erro ao excluir plano: ${error.message}`);
      }
    } catch (error) {
      console.error('Erro ao excluir plano:', error);
      throw new Error('Erro ao excluir plano');
    }
  },

  // Adicionar plano a aluno(s)
  assignPlanToStudents: async (assignmentData: {
    plan_id: number;
    student_ids: number[];
    first_invoice_date: string;
  }): Promise<any[]> => {
    try {
      const assignments = assignmentData.student_ids.map(studentId => ({
        plan_id: assignmentData.plan_id,
        student_id: studentId,
        first_invoice_date: assignmentData.first_invoice_date,
        is_active: true,
        created_at: new Date().toISOString()
      }));

      const { data, error } = await supabase
        .from('student_plan_assignments')
        .insert(assignments)
        .select();

      if (error) {
        console.error('Erro ao atribuir plano aos alunos:', error);
        throw new Error(`Erro ao atribuir plano: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Erro ao atribuir plano aos alunos:', error);
      throw new Error('Erro ao atribuir plano aos alunos');
    }
  }
};

// ===== FINANCEIRO =====
export const financialService = {
  // Buscar resumo financeiro baseado nas faturas do aluno
  async getFinancialSummary(trainerId: number) {
    // TODO: Implementar após criar tabela invoices
    return {
      totalRevenue: 0,
      pendingPayments: 0,
      monthlyGrowth: 0
    };
  }
};

// ===== USUÁRIOS =====
export const userService = {
  // Buscar usuários (para admin/trainer)
  async getUsers(filters?: { user_type?: 'student' | 'personal_trainer'; search?: string }) {
    try {
      let query = supabase
        .from('users')
        .select('id, name, email, user_type, phone, created_at, updated_at');

      if (filters?.user_type) {
        query = query.eq('user_type', filters.user_type);
      }

      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erro ao buscar usuários:', error);
      throw error;
    }
  },

  // Buscar perfil de usuário por ID
  async getUserById(userId: number) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('❌ Erro ao buscar usuário por ID:', error);
      throw error;
    }
  },

  // Atualizar usuário
  async updateUser(userId: number, updates: Partial<any>) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('❌ Erro ao atualizar usuário:', error);
      throw error;
    }
  }
};

// ===== EXPORTAÇÃO PRINCIPAL =====
export default {
  supabase,
  authService,
  exerciseService,
  workoutService,
  progressService,
  goalService,
  notificationService,
  invoicesService,
  financialService,
  plansService
};
