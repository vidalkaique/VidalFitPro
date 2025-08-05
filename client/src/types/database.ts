export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          created_at: string | null
          end_time: string | null
          id: number
          notes: string | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"]
          student_id: number
          trainer_id: number
          updated_at: string | null
        }
        Insert: {
          appointment_date: string
          created_at?: string | null
          end_time?: string | null
          id?: number
          notes?: string | null
          start_time: string
          status?: Database["public"]["Enums"]["appointment_status"]
          student_id: number
          trainer_id: number
          updated_at?: string | null
        }
        Update: {
          appointment_date?: string
          created_at?: string | null
          end_time?: string | null
          id?: number
          notes?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          student_id?: number
          trainer_id?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      body_measurements: {
        Row: {
          bicep: number | null
          body_fat_percentage: number | null
          chest: number | null
          created_at: string | null
          height: number | null
          hip: number | null
          id: number
          measurement_date: string
          notes: string | null
          thigh: number | null
          updated_at: string | null
          user_id: number
          waist: number | null
          weight: number | null
        }
        Insert: {
          bicep?: number | null
          body_fat_percentage?: number | null
          chest?: number | null
          created_at?: string | null
          height?: number | null
          hip?: number | null
          id?: number
          measurement_date: string
          notes?: string | null
          thigh?: number | null
          updated_at?: string | null
          user_id: number
          waist?: number | null
          weight?: number | null
        }
        Update: {
          bicep?: number | null
          body_fat_percentage?: number | null
          chest?: number | null
          created_at?: string | null
          height?: number | null
          hip?: number | null
          id?: number
          measurement_date?: string
          notes?: string | null
          thigh?: number | null
          updated_at?: string | null
          user_id?: number
          waist?: number | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "body_measurements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string | null
          description: string | null
          end_date: string
          id: number
          name: string
          start_date: string
          trainer_id: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          end_date: string
          id?: number
          name: string
          start_date: string
          trainer_id: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          end_date?: string
          id?: number
          name?: string
          start_date?: string
          trainer_id?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "challenges_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          category: string | null
          created_at: string | null
          created_by: number
          description: string | null
          difficulty_level: string | null
          equipment_needed: string[] | null
          id: number
          instructions: string | null
          is_public: boolean | null
          muscle_groups: string[] | null
          name: string
          updated_at: string | null
          video_url: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          created_by: number
          description?: string | null
          difficulty_level?: string | null
          equipment_needed?: string[] | null
          id?: number
          instructions?: string | null
          is_public?: boolean | null
          muscle_groups?: string[] | null
          name: string
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          created_by?: number
          description?: string | null
          difficulty_level?: string | null
          equipment_needed?: string[] | null
          id?: number
          instructions?: string | null
          is_public?: boolean | null
          muscle_groups?: string[] | null
          name?: string
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exercises_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          created_at: string | null
          current_value: number | null
          description: string | null
          goal_type: Database["public"]["Enums"]["goal_type"]
          id: number
          priority: string | null
          status: Database["public"]["Enums"]["goal_status"]
          student_id: number
          target_date: string
          target_value: number
          title: string
          trainer_id: number | null
          unit: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          current_value?: number | null
          description?: string | null
          goal_type: Database["public"]["Enums"]["goal_type"]
          id?: number
          priority?: string | null
          status?: Database["public"]["Enums"]["goal_status"]
          student_id: number
          target_date: string
          target_value: number
          title: string
          trainer_id?: number | null
          unit: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_value?: number | null
          description?: string | null
          goal_type?: Database["public"]["Enums"]["goal_type"]
          id?: number
          priority?: string | null
          status?: Database["public"]["Enums"]["goal_status"]
          student_id?: number
          target_date?: string
          target_value?: number
          title?: string
          trainer_id?: number | null
          unit?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "goals_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goals_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: number
          is_read: boolean | null
          message: string
          priority: string | null
          read_at: string | null
          related_entity_id: number | null
          related_entity_type: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at: string | null
          user_id: number
        }
        Insert: {
          created_at?: string | null
          id?: number
          is_read?: boolean | null
          message: string
          priority?: string | null
          read_at?: string | null
          related_entity_id?: number | null
          related_entity_type?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at?: string | null
          user_id: number
        }
        Update: {
          created_at?: string | null
          id?: number
          is_read?: boolean | null
          message?: string
          priority?: string | null
          read_at?: string | null
          related_entity_id?: number | null
          related_entity_type?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          updated_at?: string | null
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      personal_records: {
        Row: {
          created_at: string | null
          exercise_id: number
          id: number
          record_date: string
          record_type: string
          record_value: number
          unit: string | null
          updated_at: string | null
          user_id: number
        }
        Insert: {
          created_at?: string | null
          exercise_id: number
          id?: number
          record_date: string
          record_type: string
          record_value: number
          unit?: string | null
          updated_at?: string | null
          user_id: number
        }
        Update: {
          created_at?: string | null
          exercise_id?: number
          id?: number
          record_date?: string
          record_type?: string
          record_value?: number
          unit?: string | null
          updated_at?: string | null
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "personal_records_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "personal_records_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      trainer_student_relationships: {
        Row: {
          created_at: string | null
          ended_at: string | null
          id: number
          notes: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["registration_status"]
          student_id: number
          trainer_id: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          ended_at?: string | null
          id?: number
          notes?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          student_id: number
          trainer_id: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          ended_at?: string | null
          id?: number
          notes?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          student_id?: number
          trainer_id?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trainer_student_relationships_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trainer_student_relationships_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          bio: string | null
          created_at: string | null
          date_of_birth: string | null
          email: string
          emergency_contact: Json | null
          id: number
          name: string
          password_hash: string
          phone: string | null
          updated_at: string | null
          user_type: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          bio?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email: string
          emergency_contact?: Json | null
          id?: number
          name: string
          password_hash: string
          phone?: string | null
          updated_at?: string | null
          user_type: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string
          emergency_contact?: Json | null
          id?: number
          name?: string
          password_hash?: string
          phone?: string | null
          updated_at?: string | null
          user_type?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
      workout_exercise_executions: {
        Row: {
          created_at: string | null
          exercise_id: number
          id: number
          notes: string | null
          reps: number | null
          rest_time: number | null
          sets: number | null
          updated_at: string | null
          weight: number | null
          workout_execution_id: number
        }
        Insert: {
          created_at?: string | null
          exercise_id: number
          id?: number
          notes?: string | null
          reps?: number | null
          rest_time?: number | null
          sets?: number | null
          updated_at?: string | null
          weight?: number | null
          workout_execution_id: number
        }
        Update: {
          created_at?: string | null
          exercise_id?: number
          id?: number
          notes?: string | null
          reps?: number | null
          rest_time?: number | null
          sets?: number | null
          updated_at?: string | null
          weight?: number | null
          workout_execution_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercise_executions_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercise_executions_workout_execution_id_fkey"
            columns: ["workout_execution_id"]
            isOneToOne: false
            referencedRelation: "workout_executions"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_executions: {
        Row: {
          completed_at: string | null
          created_at: string | null
          duration: number | null
          id: number
          notes: string | null
          started_at: string | null
          updated_at: string | null
          user_id: number
          workout_id: number
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          duration?: number | null
          id?: number
          notes?: string | null
          started_at?: string | null
          updated_at?: string | null
          user_id: number
          workout_id: number
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          duration?: number | null
          id?: number
          notes?: string | null
          started_at?: string | null
          updated_at?: string | null
          user_id?: number
          workout_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "workout_executions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_executions_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_exercises: {
        Row: {
          created_at: string | null
          exercise_id: number
          id: number
          order_index: number
          reps: number | null
          rest_time: number | null
          sets: number | null
          updated_at: string | null
          weight: number | null
          workout_id: number
        }
        Insert: {
          created_at?: string | null
          exercise_id: number
          id?: number
          order_index: number
          reps?: number | null
          rest_time?: number | null
          sets?: number | null
          updated_at?: string | null
          weight?: number | null
          workout_id: number
        }
        Update: {
          created_at?: string | null
          exercise_id?: number
          id?: number
          order_index?: number
          reps?: number | null
          rest_time?: number | null
          sets?: number | null
          updated_at?: string | null
          weight?: number | null
          workout_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          created_at: string | null
          created_by: number
          description: string | null
          difficulty_level: string | null
          duration: number | null
          id: number
          is_public: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: number
          description?: string | null
          difficulty_level?: string | null
          duration?: number | null
          id?: number
          is_public?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: number
          description?: string | null
          difficulty_level?: string | null
          duration?: number | null
          id?: number
          is_public?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workouts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      appointment_status: "scheduled" | "completed" | "cancelled"
      challenge_status: "enrolled" | "completed" | "failed"
      goal_status: "pending" | "in_progress" | "completed" | "failed"
      goal_type:
        | "weight_loss"
        | "muscle_gain"
        | "endurance"
        | "strength"
        | "flexibility"
        | "other"
      invoice_status: "pending" | "paid" | "overdue" | "cancelled"
      notification_type:
        | "workout_reminder"
        | "message"
        | "invoice_due"
        | "appointment_reminder"
        | "goal_update"
        | "challenge_update"
        | "new_plan"
        | "form_assigned"
        | "other"
      question_type: "text" | "number" | "multiple_choice" | "date" | "boolean"
      registration_status: "pending" | "active" | "rejected"
      subscription_status: "active" | "cancelled" | "expired" | "pending"
      user_role: "student" | "personal_trainer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[keyof Database]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (Database["public"]["Tables"] & Database["public"]["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (Database["public"]["Tables"] &
        Database["public"]["Views"])
    ? (Database["public"]["Tables"] &
        Database["public"]["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof Database["public"]["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof Database["public"]["Enums"]
    ? Database["public"]["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof Database["public"]["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof Database
}
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof Database["public"]["CompositeTypes"]
    ? Database["public"]["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
