import { useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase, supabaseIsConfigured } from '../lib/supabase';
import { User } from '../types/database';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';

export const Route = createFileRoute('/')({
  component: LoginComponent,
});

const MOCK_USERS: User[] = [
  { id: '1', nome: 'Garçom 1', email: 'garcom1@arena.com', tipo: 'garcom' },
  { id: '2', nome: 'Garçom 2', email: 'garcom2@arena.com', tipo: 'garcom' },
  { id: '3', nome: 'Garçom 3', email: 'garcom3@arena.com', tipo: 'garcom' },
  { id: '4', nome: 'Caixa', email: 'caixa@arena.com', tipo: 'caixa' },
  { id: '5', nome: 'Admin', email: 'admin@arena.com', tipo: 'admin' },
];

function LoginComponent() {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [loading, setLoading] = useState(false); // Start with false and users loaded to avoid hang
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUsers() {
      if (!supabaseIsConfigured) return;
      
      try {
        setLoading(true);
        const { data, error } = await supabase.from('users').select('*').limit(50);
        if (error) throw error;
        if (data && data.length > 0) {
          setUsers(data);
        }
      } catch (error) {
        console.error('Erro ao buscar usuários do Supabase:', error);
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
    } else if (user.tipo === 'admin') {
      // Por enquanto admin vai para o caixa ou você pode criar uma rota admin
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
          {loading && users.length === 0 ? (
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
                  <div className={`h-3 w-3 rounded-full ${
                    u.tipo === 'caixa' ? 'bg-blue-500' : 
                    u.tipo === 'admin' ? 'bg-purple-500' : 
                    'bg-green-500'
                  }`}></div>
                </Button>
              ))}
              {users.length === 0 && !loading && (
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
