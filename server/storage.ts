import { 
  type User, 
  type InsertUser, 
  type ProgressTracking,
  type Appointment, 
  type Message,
  users,
  progressTrackings,
  appointments,
  messages
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<Pick<User, 'username' | 'email' | 'updatedAt'>>): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  getUsers(filters?: { role?: string; registrationStatus?: string }): Promise<User[]>;

  // Progress tracking
  getProgressTrackings(studentId: number): Promise<ProgressTracking[]>;
  createProgressTracking(data: any): Promise<ProgressTracking>;

  // Appointments
  getAppointments(filters?: { studentId?: number; trainerId?: number }): Promise<Appointment[]>;
  createAppointment(data: any): Promise<Appointment>;

  // Messages
  getMessages(userId: number): Promise<Message[]>;
  createMessage(data: any): Promise<Message>;

  // Analytics
  getOverviewStats(): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private progressTrackings: Map<number, ProgressTracking>;
  private appointments: Map<number, Appointment>;
  private messages: Map<number, Message>;
  private userIdCounter: number = 1;
  private progressIdCounter: number = 1;
  private appointmentIdCounter: number = 1;
  private messageIdCounter: number = 1;

  constructor() {
    this.users = new Map();
    this.progressTrackings = new Map();
    this.appointments = new Map();
    this.messages = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample trainer
    const trainer: User = {
      id: this.userIdCounter++,
      userId: null,
      username: "Prof. Maria Santos",
      email: "maria@mfit.com",
      passwordHash: "123456", // In real app, this would be hashed
      role: "personal_trainer",
      registrationStatus: "active",
      trainerId: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(trainer.id, trainer);

    // Sample students
    const students: User[] = [
      {
        id: this.userIdCounter++,
        userId: null,
        username: "João Silva",
        email: "joao@email.com",
        passwordHash: "123456",
        role: "student",
        registrationStatus: "active",
        trainerId: trainer.id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: this.userIdCounter++,
        userId: null,
        username: "Ana Costa",
        email: "ana@email.com",
        passwordHash: "123456",
        role: "student",
        registrationStatus: "pending",
        trainerId: trainer.id,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    students.forEach(student => {
      this.users.set(student.id, student);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: this.userIdCounter++,
      userId: null,
      username: insertUser.username,
      email: insertUser.email,
      passwordHash: insertUser.passwordHash,
      role: insertUser.role,
      registrationStatus: insertUser.registrationStatus,
      trainerId: insertUser.trainerId || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (user && user.passwordHash === password) {
      return user;
    }
    return null;
  }

  async getUsers(filters?: { role?: string; registrationStatus?: string }): Promise<User[]> {
    let users = Array.from(this.users.values());

    if (filters?.role) {
      users = users.filter(user => user.role === filters.role);
    }

    if (filters?.registrationStatus) {
      users = users.filter(user => user.registrationStatus === filters.registrationStatus);
    }

    return users;
  }

  async updateUser(id: number, updates: Partial<Pick<User, 'username' | 'email' | 'updatedAt'>>): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }

    const updatedUser: User = {
      ...user,
      ...updates,
      updatedAt: new Date()
    };

    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getProgressTrackings(studentId: number): Promise<ProgressTracking[]> {
    return Array.from(this.progressTrackings.values())
      .filter(progress => progress.studentId === studentId);
  }

  async createProgressTracking(data: any): Promise<ProgressTracking> {
    const progress: ProgressTracking = {
      ...data,
      id: this.progressIdCounter++,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.progressTrackings.set(progress.id, progress);
    return progress;
  }

  async getAppointments(filters?: { studentId?: number; trainerId?: number }): Promise<Appointment[]> {
    let appointments = Array.from(this.appointments.values());

    if (filters?.studentId) {
      appointments = appointments.filter(apt => apt.studentId === filters.studentId);
    }

    if (filters?.trainerId) {
      appointments = appointments.filter(apt => apt.trainerId === filters.trainerId);
    }

    return appointments;
  }

  async createAppointment(data: any): Promise<Appointment> {
    const appointment: Appointment = {
      ...data,
      id: this.appointmentIdCounter++,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.appointments.set(appointment.id, appointment);
    return appointment;
  }

  async getMessages(userId: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.senderId === userId || message.receiverId === userId);
  }

  async createMessage(data: any): Promise<Message> {
    const message: Message = {
      ...data,
      id: this.messageIdCounter++,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.messages.set(message.id, message);
    return message;
  }

  async getOverviewStats(): Promise<any> {
    const totalStudents = Array.from(this.users.values())
      .filter(user => user.role === 'student').length;

    return {
      totalStudents,
      monthlySessions: 1843,
      monthlyRevenue: 32450,
      retentionRate: 89,
      studentGrowth: 12,
      sessionGrowth: 8,
      revenueGrowth: 15,
      retentionGrowth: 3
    };
  }
}

export const storage = new MemStorage();
