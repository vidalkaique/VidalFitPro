import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  integer, 
  timestamp, 
  date, 
  time, 
  decimal, 
  boolean,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["student", "personal_trainer"]);
export const registrationStatusEnum = pgEnum("registration_status", ["pending", "active", "rejected"]);
export const appointmentStatusEnum = pgEnum("appointment_status", ["scheduled", "completed", "cancelled"]);
export const goalTypeEnum = pgEnum("goal_type", ["weight_loss", "muscle_gain", "endurance", "strength", "flexibility", "other"]);
export const goalStatusEnum = pgEnum("goal_status", ["pending", "in_progress", "completed", "failed"]);
export const challengeStatusEnum = pgEnum("challenge_status", ["enrolled", "completed", "failed"]);
export const questionTypeEnum = pgEnum("question_type", ["text", "number", "multiple_choice", "date", "boolean"]);
export const invoiceStatusEnum = pgEnum("invoice_status", ["pending", "paid", "overdue", "cancelled"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "cancelled", "expired", "pending"]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "workout_reminder", "message", "invoice_due", "appointment_reminder", 
  "goal_update", "challenge_update", "new_plan", "form_assigned", "other"
]);

// Users table
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  userId: varchar("user_id", { length: 255 }).unique(), // ID do Supabase Auth
  username: varchar("username", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull(),
  registrationStatus: registrationStatusEnum("registration_status").notNull(),
  trainerId: integer("trainer_id"), // Referência ao treinador (auto-referência removida para evitar erro de tipagem)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Exercises table
export const exercises = pgTable("exercises", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  videoUrl: varchar("video_url", { length: 255 }),
  imageUrl: varchar("image_url", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Workout templates table
export const workoutTemplates = pgTable("workout_templates", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Workout template exercises table
export const workoutTemplateExercises = pgTable("workout_template_exercises", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  workoutTemplateId: integer("workout_template_id").notNull().references(() => workoutTemplates.id),
  exerciseId: integer("exercise_id").notNull().references(() => exercises.id),
  sets: integer("sets"),
  reps: integer("reps"),
  weight: varchar("weight", { length: 50 }),
  duration: varchar("duration", { length: 50 }),
  order: integer("order").notNull(),
  restTime: varchar("rest_time", { length: 50 }),
  cadence: varchar("cadence", { length: 50 }),
  rpe: integer("rpe"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Workout plans table
export const workoutPlans = pgTable("workout_plans", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  studentId: integer("student_id").notNull().references(() => users.id),
  workoutTemplateId: integer("workout_template_id").references(() => workoutTemplates.id),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Workout plan exercises table
export const workoutPlanExercises = pgTable("workout_plan_exercises", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  workoutPlanId: integer("workout_plan_id").notNull().references(() => workoutPlans.id),
  exerciseId: integer("exercise_id").notNull().references(() => exercises.id),
  sets: integer("sets"),
  reps: integer("reps"),
  weight: varchar("weight", { length: 50 }),
  duration: varchar("duration", { length: 50 }),
  order: integer("order").notNull(),
  restTime: varchar("rest_time", { length: 50 }),
  cadence: varchar("cadence", { length: 50 }),
  rpe: integer("rpe"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Workout sessions table
export const workoutSessions = pgTable("workout_sessions", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  trainerId: integer("trainer_id").references(() => users.id),
  sessionDate: date("session_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Exercise logs table
export const exerciseLogs = pgTable("exercise_logs", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  workoutSessionId: integer("workout_session_id").notNull().references(() => workoutSessions.id),
  exerciseId: integer("exercise_id").notNull().references(() => exercises.id),
  setsCompleted: integer("sets_completed"),
  repsCompleted: integer("reps_completed"),
  weightUsed: decimal("weight_used", { precision: 10, scale: 2 }),
  durationCompleted: integer("duration_completed"),
  logDate: timestamp("log_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Progress trackings table
export const progressTrackings = pgTable("progress_trackings", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  trackingDate: date("tracking_date").notNull(),
  weight: decimal("weight", { precision: 5, scale: 2 }),
  height: decimal("height", { precision: 5, scale: 2 }),
  bodyFatPercentage: decimal("body_fat_percentage", { precision: 4, scale: 2 }),
  neck: decimal("neck", { precision: 5, scale: 2 }),
  shoulders: decimal("shoulders", { precision: 5, scale: 2 }),
  chest: decimal("chest", { precision: 5, scale: 2 }),
  waist: decimal("waist", { precision: 5, scale: 2 }),
  hips: decimal("hips", { precision: 5, scale: 2 }),
  thigh: decimal("thigh", { precision: 5, scale: 2 }),
  calf: decimal("calf", { precision: 5, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Progress photos table
export const progressPhotos = pgTable("progress_photos", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  progressTrackingId: integer("progress_tracking_id").notNull().references(() => progressTrackings.id),
  photoUrl: varchar("photo_url", { length: 255 }).notNull(),
  photoDate: timestamp("photo_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Appointments table
export const appointments = pgTable("appointments", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  appointmentDate: date("appointment_date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time"),
  status: appointmentStatusEnum("status").notNull().default("scheduled"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Messages table
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  senderId: integer("sender_id").notNull().references(() => users.id),
  receiverId: integer("receiver_id").notNull().references(() => users.id),
  messageText: text("message_text").notNull(),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Assessments table
export const assessments = pgTable("assessments", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  assessmentDate: date("assessment_date").notNull(),
  notes: text("notes"),
  recommendations: text("recommendations"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Goals table
export const goals = pgTable("goals", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  trainerId: integer("trainer_id").references(() => users.id),
  goalType: goalTypeEnum("goal_type").notNull(),
  description: text("description"),
  targetValue: varchar("target_value", { length: 100 }),
  currentValue: varchar("current_value", { length: 100 }),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  status: goalStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Challenges table
export const challenges = pgTable("challenges", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Student challenges table
export const studentChallenges = pgTable("student_challenges", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  challengeId: integer("challenge_id").notNull().references(() => challenges.id),
  enrollmentDate: timestamp("enrollment_date").notNull().defaultNow(),
  completionDate: timestamp("completion_date"),
  status: challengeStatusEnum("status").notNull().default("enrolled"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Personal records table
export const personalRecords = pgTable("personal_records", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  exerciseId: integer("exercise_id").notNull().references(() => exercises.id),
  recordValue: decimal("record_value", { precision: 10, scale: 2 }).notNull(),
  recordDate: date("record_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Forms table
export const forms = pgTable("forms", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Form questions table
export const formQuestions = pgTable("form_questions", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  formId: integer("form_id").notNull().references(() => forms.id),
  questionText: text("question_text").notNull(),
  questionType: questionTypeEnum("question_type").notNull(),
  options: text("options"),
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Student form answers table
export const studentFormAnswers = pgTable("student_form_answers", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  formQuestionId: integer("form_question_id").notNull().references(() => formQuestions.id),
  answerText: text("answer_text"),
  answerValue: decimal("answer_value", { precision: 10, scale: 2 }),
  answeredAt: timestamp("answered_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Invoices table
export const invoices = pgTable("invoices", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  invoiceNumber: varchar("invoice_number", { length: 100 }).notNull().unique(),
  studentId: integer("student_id").notNull().references(() => users.id),
  trainerId: integer("trainer_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  issueDate: date("issue_date").notNull(),
  dueDate: date("due_date").notNull(),
  status: invoiceStatusEnum("status").notNull().default("pending"),
  paymentDate: timestamp("payment_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Plans table
export const plans = pgTable("plans", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  durationMonths: integer("duration_months").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Student subscriptions table
export const studentSubscriptions = pgTable("student_subscriptions", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  planId: integer("plan_id").notNull().references(() => plans.id),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: subscriptionStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id),
  notificationType: notificationTypeEnum("notification_type").notNull(),
  messageContent: text("message_content").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Workout feedback table
export const workoutFeedback = pgTable("workout_feedback", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  studentId: integer("student_id").notNull().references(() => users.id),
  workoutSessionId: integer("workout_session_id").references(() => workoutSessions.id),
  exerciseLogId: integer("exercise_log_id").references(() => exerciseLogs.id),
  rating: integer("rating").notNull(),
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertExerciseSchema = createInsertSchema(exercises).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertWorkoutPlanSchema = createInsertSchema(workoutPlans).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertProgressTrackingSchema = createInsertSchema(progressTrackings).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertMessageSchema = createInsertSchema(messages).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertPlanSchema = createInsertSchema(plans).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Exercise = typeof exercises.$inferSelect;
export type WorkoutPlan = typeof workoutPlans.$inferSelect;
export type ProgressTracking = typeof progressTrackings.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
