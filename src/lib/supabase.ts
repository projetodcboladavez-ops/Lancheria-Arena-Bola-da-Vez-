import { createClient } from "@supabase/supabase-js";

const supabaseUrl = 'https://vduqrpmyxjoqnwwegzqh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkdXFycG15eGpvcW53d2VnenFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5MTI1NDIsImV4cCI6MjA5MjQ4ODU0Mn0.5rh4wI5UobXK3XEliPZ9zANwbgNKQ0BtkTSxbhzQfsg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
export const supabaseIsConfigured = true;
