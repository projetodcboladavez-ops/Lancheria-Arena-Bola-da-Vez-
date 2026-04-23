import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || 'https://vduqrpmyxjqnwwegzqhq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || import.meta.env.API_KEY || '';

// 1. VALIDAÇÃO DAS VARIÁVEIS (Silenciosa para não quebrar o build/SSR)
const isConfigured = !!(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('placeholder') && supabaseUrl.length > 0);

if (!isConfigured) {
  console.warn("⚠️ Supabase não configurado ou usando placeholders. O sistema funcionará em modo demonstração.");
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co', 
  supabaseAnonKey || 'placeholder'
);

export const supabaseIsConfigured = isConfigured;
