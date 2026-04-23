import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if we have valid configuration
const isConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-project-url.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

if (!isConfigured) {
  console.warn('⚠️ Supabase não configurado. O sistema está operando em modo MOCK (demonstração).');
  console.warn('Para conectar seu Supabase externo:');
  console.warn('1. Vá em Settings > Secrets');
  console.warn('2. Adicione VITE_SUPABASE_URL');
  console.warn('3. Adicione VITE_SUPABASE_ANON_KEY');
}

// Fallback to placeholder to prevent "supabaseUrl is required" error during initialization
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);

export const supabaseIsConfigured = isConfigured;
