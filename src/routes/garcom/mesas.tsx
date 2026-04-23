import { useState, useEffect, useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase, supabaseIsConfigured } from '../../lib/supabase';
import { Mesa, Comanda } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { LogOut, RefreshCcw } from 'lucide-react';

export const Route = createFileRoute('/garcom/mesas')({
  component: MesasComponent,
});

function MesasComponent() {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [comandasAbertas, setComandasAbertas] = useState<Comanda[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      if (!supabaseIsConfigured) {
        console.warn('Usando dados mockados (Supabase não configurado)');
        setMesas([
          { id: '1', numero: 1, status: 'livre' },
          { id: '2', numero: 2, status: 'livre' },
          { id: '3', numero: 3, status: 'livre' },
          { id: '4', numero: 4, status: 'livre' },
          { id: '5', numero: 5, status: 'livre' },
        ]);
        return;
      }
      
      setLoading(true);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const [mesasRes, comandasRes] = await Promise.all([
        supabase.from('mesas').select('*').order('numero').abortSignal(controller.signal),
        supabase.from('comandas').select('*').eq('status', 'aberta').abortSignal(controller.signal)
      ]);

      clearTimeout(timeoutId);

      if (mesasRes.error) throw mesasRes.error;
      if (comandasRes.error) throw comandasRes.error;

      if (mesasRes.data) setMesas(mesasRes.data);
      setComandasAbertas(comandasRes.data || []);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      
      // Se falhar e estivermos sem configuração real, mantemos o estado mas paramos o loading
      toast.error(`Erro de conexão: ${error.message || 'Verifique sua configuração do Supabase'}`);
      
      // Fallback para mock se o banco estiver vazio ou falhar
      if (mesas.length === 0) {
        setMesas([
          { id: '1', numero: 1, status: 'livre' },
          { id: '2', numero: 2, status: 'livre' },
          { id: '3', numero: 3, status: 'livre' },
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, [mesas.length]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Realtime updates
  useRealtimeSubscription('mesas', fetchData);
  useRealtimeSubscription('comandas', fetchData);

  const handleMesaClick = async (mesa: Mesa) => {
    try {
      // 1. Buscar comanda aberta no banco para garantir consistência
      const { data: comandaExistente, error: searchError } = await supabase
        .from('comandas')
        .select('*')
        .eq('mesa_id', mesa.id)
        .eq('status', 'aberta')
        .maybeSingle();

      if (searchError) {
        console.error('Supabase error searching comanda:', searchError);
        throw searchError;
      }

      if (comandaExistente) {
        // 2. Se existir, navegar para ela
        navigate({ to: '/garcom/comanda/$id', params: { id: comandaExistente.id } });
      } else {
        // 3. Se não existir, criar nova comanda
        const { data: novaComanda, error: insertError } = await supabase
          .from('comandas')
          .insert({
            numero: Math.floor(1000 + Math.random() * 9000),
            mesa_id: mesa.id,
            status: 'aberta',
            data_abertura: new Date().toISOString()
          })
          .select()
          .single();

        if (insertError) {
          console.error('Supabase error creating comanda:', insertError);
          throw insertError;
        }

        // 4. Atualizar status da mesa para ocupada
        const { error: updateError } = await supabase
          .from('mesas')
          .update({ status: 'ocupada' })
          .eq('id', mesa.id);

        if (updateError) {
          console.error('Supabase error updating mesa status:', updateError);
          // Não lançamos erro aqui para não travar o fluxo se apenas a mesa não atualizou, 
          // mas o ideal é que tudo funcione.
        }

        toast.success(`Mesa ${mesa.numero} aberta!`);
        
        // 5. Redirecionar para tela da comanda
        navigate({ to: '/garcom/comanda/$id', params: { id: novaComanda.id } });
      }
    } catch (error: any) {
      console.error('Erro real no fluxo de comanda:', error);
      toast.error(`Erro ao processar mesa: ${error.message || 'Erro desconhecido'}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate({ to: '/' });
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center gap-4 bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg"></div>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest animate-pulse">Carregando Mesas...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-primary p-5 text-white flex justify-between items-center shadow-lg sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-black text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-black border border-white/20">8</div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter">MESAS</h1>
            <p className="text-[10px] opacity-70 font-bold uppercase flex items-center gap-1">
              Garçom: {user?.nome}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={fetchData}>
            <RefreshCcw className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="p-4">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {mesas.map((mesa) => {
            const isOcupada = mesa.status === 'ocupada' || comandasAbertas.some(c => c.mesa_id === mesa.id);
            return (
              <Card 
                key={mesa.id}
                className={`cursor-pointer transition-all active:scale-95 border-2 ${
                  isOcupada ? 'border-destructive bg-destructive/10' : 'border-green-500 bg-green-50'
                }`}
                onClick={() => handleMesaClick(mesa)}
              >
                <CardContent className="p-4 flex flex-col items-center justify-center">
                  <span className={`text-2xl font-black ${isOcupada ? 'text-destructive' : 'text-green-600'}`}>
                    {mesa.numero}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 mt-1">
                    {isOcupada ? 'Ocupada' : 'Livre'}
                  </span>
                </CardContent>
              </Card>
            );
          })}
          {mesas.length === 0 && (
            <div className="col-span-full text-center py-10 text-gray-400">
              Nenhuma mesa cadastrada no banco.
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-3 flex justify-around">
        <Button variant="ghost" onClick={fetchData} className="flex flex-col h-auto py-2 gap-1 text-primary">
          <div className="bg-primary/10 p-2 rounded-full">
            <RefreshCcw className="h-6 w-6" />
          </div>
          <span className="text-[10px] font-bold">ATUALIZAR</span>
        </Button>
      </div>
    </div>
  );
}
