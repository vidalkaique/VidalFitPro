import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from '@shared/schema';

// Database connection
const DATABASE_URL = import.meta.env.VITE_DATABASE_URL || process.env.DATABASE_URL || '';

let db: any;
let isUsingMockData = false;

// Mock data for testing when database is not available
const mockUsers = [
  {
    id: 1,
    username: 'maria_trainer',
    email: 'maria@mfit.com',
    passwordHash: '123456',
    role: 'personal_trainer' as const,
    registrationStatus: 'active' as const,
    trainerId: null,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 2,
    username: 'joao_student',
    email: 'joao@email.com',
    passwordHash: '123456',
    role: 'student' as const,
    registrationStatus: 'active' as const,
    trainerId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

try {
  if (DATABASE_URL) {
    const sql = neon(DATABASE_URL);
    db = drizzle(sql, { schema });
  } else {
    isUsingMockData = true;
    console.log('Using mock data for demonstration');
  }
} catch (error) {
  console.warn('Database connection failed, using mock data:', error);
  isUsingMockData = true;
}

export { db };

// Authentication functions
export async function loginUser(email: string, password: string): Promise<{ user: any; error?: string }> {
  try {
    console.log('Attempting login for:', email);
    
    let users = [];
    
    if (isUsingMockData) {
      // Use mock data
      users = mockUsers.filter(user => user.email === email);
    } else {
      // Use database
      users = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, email))
        .limit(1);
    }

    console.log('Found users:', users.length);

    if (users.length === 0) {
      console.log('No user found with email:', email);
      return { user: null, error: 'E-mail ou senha incorretos' };
    }

    const user = users[0];
    console.log('User found:', { id: user.id, email: user.email, role: user.role });
    
    // In a real app, you would hash and compare passwords
    // For demo purposes, we'll use a simple comparison
    // TODO: Implement proper password hashing with bcrypt
    if (user.passwordHash !== password) {
      console.log('Password mismatch for user:', email);
      return { user: null, error: 'E-mail ou senha incorretos' };
    }

    console.log('Login successful for:', email);
    return { user: { ...user, passwordHash: undefined } };
  } catch (error) {
    console.error('Login error:', error);
    return { user: null, error: 'Erro de conexão com o banco de dados' };
  }
}

export async function registerUser(userData: {
  username: string;
  email: string;
  password: string;
  role: 'student' | 'personal_trainer';
}): Promise<{ user: any; error?: string }> {
  try {
    console.log('Attempting registration for:', userData.email);
    
    let existingUsers = [];
    
    if (isUsingMockData) {
      // Check in mock data
      existingUsers = mockUsers.filter(user => user.email === userData.email);
      
      if (existingUsers.length > 0) {
        return { user: null, error: 'Este e-mail já está cadastrado' };
      }

      // Add to mock data
      const newUser = {
        id: mockUsers.length + 1,
        username: userData.username,
        email: userData.email,
        passwordHash: userData.password,
        role: userData.role,
        registrationStatus: userData.role === 'student' ? 'pending' as const : 'active' as const,
        trainerId: userData.role === 'student' ? 1 : null,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockUsers.push(newUser);
      console.log('Registration successful for:', userData.email);
      return { user: { ...newUser, passwordHash: undefined } };
    } else {
      // Use database
      existingUsers = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, userData.email))
        .limit(1);
      
      if (existingUsers.length > 0) {
        return { user: null, error: 'Este e-mail já está cadastrado' };
      }

      // TODO: Hash password with bcrypt
      const result = await db
        .insert(schema.users)
        .values({
          username: userData.username,
          email: userData.email,
          passwordHash: userData.password, // TODO: Hash this
          role: userData.role,
          registrationStatus: userData.role === 'student' ? 'pending' : 'active'
        })
        .returning();

      const newUser = result[0];
      console.log('Registration successful for:', userData.email);
      return { user: { ...newUser, passwordHash: undefined } };
    }
  } catch (error) {
    console.error('Registration error:', error);
    return { user: null, error: 'Erro ao criar conta. Tente novamente.' };
  }
}


