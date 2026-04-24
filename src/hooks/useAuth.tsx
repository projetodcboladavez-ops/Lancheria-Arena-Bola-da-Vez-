import { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/database';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('arena_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const initializeAuth = async () => {
      try {
        // Verificar sessão atual do Supabase
        const { data: { session }, error } = await supabase.auth.getSession();

        if (session?.user && !error) {
          // Buscar perfil se sessão válida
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
        } else {
          // Limpar se não há sessão válida
          setUser(null);
          localStorage.removeItem('arena_user');
        }
      } catch (error) {
        console.error('Erro ao inicializar autenticação:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Subscrever mudanças na autenticação do Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        if (session?.user) {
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
      } catch (error) {
        console.error('Erro no listener de auth:', error);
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
    <AuthContext.Provider value={{ user, loading, login, logout }}>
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
