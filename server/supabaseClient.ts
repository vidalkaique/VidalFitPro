import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://bgrrwdplufnbxbnkbzvw.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJncnJ3ZHBsdWZuYnhibmtienZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjU1MzIsImV4cCI6MjA2OTU0MTUzMn0.-c04ge-kmsSaaqn6PySq55G3Kt0N2sGM2VdoW0WMk5c';

// Create Supabase client for server-side operations
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('🔧 Supabase client initialized for server');
