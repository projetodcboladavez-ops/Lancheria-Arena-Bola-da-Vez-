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
  { id: '1', nome: 'João Garçom', email: 'joao@arena.com', tipo: 'garcom' },
  { id: '2', nome: 'Maria Garçom', email: 'maria@arena.com', tipo: 'garcom' },
  { id: '3', nome: 'Carlos Caixa', email: 'carlos@arena.com', tipo: 'caixa' },
];

function LoginComponent() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUsers() {
      console.log('Iniciando busca de usuários...');
      try {
        if (!supabaseIsConfigured) {
          console.warn('Supabase não configurado, usando dados locais');
          setUsers(MOCK_USERS);
          setLoading(false);
          return;
        }

        // Timeout de 3 segundos para a busca
        const fetchPromise = supabase.from('users').select('*');
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error("Timeout")), 3000)
        );

        const { data, error }: any = await Promise.race([fetchPromise, timeoutPromise]);
        
        if (error) {
          console.error('Supabase error:', error);
          setUsers(MOCK_USERS);
        } else if (data && data.length > 0) {
          setUsers(data);
        } else {
          setUsers(MOCK_USERS);
        }
      } catch (error) {
        console.error('Erro ao buscar usuários, usando mock:', error);
        setUsers(MOCK_USERS);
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
