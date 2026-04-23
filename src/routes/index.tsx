import { useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../lib/supabase';
import { User } from '../types/database';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';

export const Route = createFileRoute('/')({
  component: LoginComponent,
});

function LoginComponent() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUsers() {
      console.log('LoginComponent: Fetching users...');
      const url = import.meta.env.VITE_SUPABASE_URL;
      console.log('LoginComponent: VITE_SUPABASE_URL:', url);

      // If using placeholders or missing URL, use mocks immediately
      if (!url || url.includes('placeholder')) {
        console.log('LoginComponent: Using mock users');
        setUsers([
          { id: '1', nome: 'João (Garçom)', email: 'joao@arena.com', tipo: 'garcom' },
          { id: '2', nome: 'Maria (Garçom)', email: 'maria@arena.com', tipo: 'garcom' },
          { id: '3', nome: 'Carlos (Caixa)', email: 'carlos@arena.com', tipo: 'caixa' },
        ]);
        setLoading(false);
        return;
      }

      try {
        console.log('LoginComponent: Fetching from Supabase...');
        const { data, error } = await supabase.from('users').select('*');
        if (error) {
          console.error('LoginComponent: Supabase error:', error);
          throw error;
        }
        console.log('LoginComponent: Fetched users:', data);
        setUsers(data || []);
      } catch (error) {
        console.error('LoginComponent: Error fetching users:', error);
        setUsers([
          { id: '1', nome: 'João (Garçom)', email: 'joao@arena.com', tipo: 'garcom' },
          { id: '2', nome: 'Maria (Garçom)', email: 'maria@arena.com', tipo: 'garcom' },
          { id: '3', nome: 'Carlos (Caixa)', email: 'carlos@arena.com', tipo: 'caixa' },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const handleLogin = (user: User) => {
    login(user);
    toast.success(`Bem-vindo, ${user.nome}!`);
    if (user.tipo === 'caixa') {
      navigate({ to: '/caixa' });
    } else {
      navigate({ to: '/garcom/mesas' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-black text-primary tracking-tighter flex items-center justify-center gap-3">
            <div className="bg-black text-white rounded-full w-10 h-10 flex items-center justify-center text-xl shadow-lg border-2 border-primary">8</div>
            ARENA BOLA DA VEZ
          </CardTitle>
          <CardDescription className="font-bold tracking-widest text-xs opacity-60">SISTEMA DE COMANDAS</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-sm font-medium text-gray-500">Selecione seu usuário para entrar</p>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid gap-3">
              {users.map((u) => (
                <Button
                  key={u.id}
                  variant="outline"
                  className="h-16 justify-between px-6 text-lg"
                  onClick={() => handleLogin(u)}
                >
                  <div className="text-left">
                    <div className="font-bold">{u.nome}</div>
                    <div className="text-xs text-gray-400 capitalize">{u.tipo}</div>
                  </div>
                  <div className={`h-3 w-3 rounded-full ${u.tipo === 'caixa' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                </Button>
              ))}
              {users.length === 0 && (
                <p className="text-center text-sm text-gray-400">Nenhum usuário encontrado</p>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-center text-xs text-gray-400">
          v1.0.0 - Arena Bola da Vez
        </CardFooter>
      </Card>
    </div>
  );
}