import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || 'https://vduqrpmyxjqnwwegzqhq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkdXFycG15eGpvcW53d2VnenFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5MTI1NDIsImV4cCI6MjA5MjQ4ODU0Mn0.5rh4wI5UobXK3XEliPZ9zANwbgNKQ0BtkTSxbhzQfsg';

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
