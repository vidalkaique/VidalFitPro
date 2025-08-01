import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from '@shared/schema';

// Database connection
const DATABASE_URL = import.meta.env.VITE_DATABASE_URL || process.env.DATABASE_URL || '';
if (!DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

const sql = neon(DATABASE_URL);
export const db = drizzle(sql, { schema });

// Authentication functions
export async function loginUser(email: string, password: string): Promise<{ user: any; error?: string }> {
  try {
    // Find user by email
    const users = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);

    if (users.length === 0) {
      return { user: null, error: 'Invalid credentials' };
    }

    const user = users[0];
    
    // In a real app, you would hash and compare passwords
    // For demo purposes, we'll use a simple comparison
    // TODO: Implement proper password hashing with bcrypt
    if (user.passwordHash !== password) {
      return { user: null, error: 'Invalid credentials' };
    }

    return { user: { ...user, passwordHash: undefined } };
  } catch (error) {
    console.error('Login error:', error);
    return { user: null, error: 'Login failed' };
  }
}

export async function registerUser(userData: {
  username: string;
  email: string;
  password: string;
  role: 'student' | 'personal_trainer';
}): Promise<{ user: any; error?: string }> {
  try {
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
    return { user: { ...newUser, passwordHash: undefined } };
  } catch (error) {
    console.error('Registration error:', error);
    return { user: null, error: 'Registration failed' };
  }
}

import { eq } from 'drizzle-orm';
