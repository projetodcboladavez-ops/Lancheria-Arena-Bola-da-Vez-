import { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/database';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Tenta carregar do localStorage primeiro
    const savedUser = localStorage.getItem('arena_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // Subscreve a mudanças na autenticação do Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        // Busca o perfil do usuário na tabela profiles (tem id, nome, email, tipo)
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, nome, email, tipo')
          .eq('id', session.user.id)
          .single();
        
        if (profile) {
          const userData = profile as User;
          setUser(userData);
          localStorage.setItem('arena_user', JSON.stringify(userData));
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        localStorage.removeItem('arena_user');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('arena_user', JSON.stringify(newUser));
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem('arena_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
