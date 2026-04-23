import { useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase, supabaseIsConfigured } from '../lib/supabase';
import { User } from '../types/database';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

export const Route = createFileRoute('/')({
  component: LoginComponent,
});

function LoginComponent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseIsConfigured) {
      toast.error('Supabase não configurado corretamente.');
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Buscar perfil na tabela profiles (tem id, nome, email, tipo)
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, nome, email, tipo')
          .eq('id', data.user.id)
          .single();

        if (profileError || !profile) {
          // Se não houver perfil, cria um temporário ou avisa
          toast.error('Perfil de usuário não encontrado na tabela de dados.');
          return;
        }

        const user = profile as User;
        login(user);
        toast.success(`Bem-vindo, ${user.nome}!`);
        
        if (user.tipo === 'caixa' || user.tipo === 'admin') {
          navigate({ to: '/caixa' });
        } else {
          navigate({ to: '/garcom/mesas' });
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer login');
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-black text-primary tracking-tighter text-center">
            ARENA BOLA DA VEZ
          </CardTitle>
          <CardDescription className="font-bold tracking-widest text-xs text-primary uppercase">Sistema de Comandas</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-primary font-bold">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border-primary/20 focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" title="Senha" className="text-primary font-bold">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="border-primary/20 focus:border-primary"
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-bold bg-primary text-black hover:bg-primary/90" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-xs text-primary font-bold">
          v1.1.0 - Arena Bola da Vez
        </CardFooter>
      </Card>
    </div>
  );
}

