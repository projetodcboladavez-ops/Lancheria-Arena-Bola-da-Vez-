import { useState, useEffect, useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { Mesa } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../../components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { toast } from 'sonner';
import { LogOut, RefreshCcw, Plus, ChevronRight, Hash } from 'lucide-react';

export const Route = createFileRoute('/garcom/mesas')({
  component: MesasComponent,
});

interface ComandaInfo {
  id: string;
  numero: number;
  mesa_id: string;
  total: number;
}

function MesasComponent() {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [comandasPorMesa, setComandasPorMesa] = useState<Record<string, ComandaInfo[]>>({});
  const [mesaSelecionada, setMesaSelecionada] = useState<Mesa | null>(null);
  const [mesaParaCriar, setMesaParaCriar] = useState<Mesa | null>(null);
  const [numeroComanda, setNumeroComanda] = useState('');
  const [numeroError, setNumeroError] = useState('');
  const [criando, setCriando] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: '/' });
  }, [user, authLoading, navigate]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [mesasRes, comandasRes] = await Promise.all([
        supabase.from('mesas').select('*').order('numero'),
        supabase
          .from('comandas')
          .select('id, numero, mesa_id, total, pedidos(id)')
          .eq('status', 'aberta'),
      ]);

      if (mesasRes.error) throw mesasRes.error;
      if (comandasRes.error) throw comandasRes.error;

      setMesas(mesasRes.data || []);

      // Só conta como ocupada se tem pedidos
      const comPedidos = (comandasRes.data || []).filter(
        (c: any) => c.pedidos && c.pedidos.length > 0
      );

      const porMesa: Record<string, ComandaInfo[]> = {};
      comPedidos.forEach((c: any) => {
        if (!porMesa[c.mesa_id]) porMesa[c.mesa_id] = [];
        porMesa[c.mesa_id].push({
          id: c.id,
          numero: c.numero,
          mesa_id: c.mesa_id,
          total: c.total ?? 0,
        });
      });

      setComandasPorMesa(porMesa);
    } catch (error: any) {
      toast.error(`Erro de conexão: ${error.message || 'Verifique sua configuração'}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useRealtimeSubscription('mesas', fetchData);
  useRealtimeSubscription('comandas', fetchData);
  useRealtimeSubscription('pedidos', fetchData);

  const abrirDialogNumero = (mesa: Mesa) => {
    setMesaParaCriar(mesa);
    setNumeroComanda('');
    setNumeroError('');
  };

  const handleConfirmarNumero = async () => {
    const num = parseInt(numeroComanda, 10);
    if (!num || num < 1 || num > 100) {
      setNumeroError('Digite um número entre 1 e 100');
      return;
    }

    // Verificar se o número já está em uso (aberta)
    const { data: existente } = await supabase
      .from('comandas')
      .select('id')
      .eq('numero', num)
      .eq('status', 'aberta')
      .maybeSingle();

    if (existente) {
      setNumeroError(`Comanda #${num} já está em uso`);
      return;
    }

    setMesaSelecionada(null);
    setMesaParaCriar(null);
    criarNovaComanda(mesaParaCriar!, num);
  };

  const criarNovaComanda = async (mesa: Mesa, numero: number) => {
    setCriando(true);
    try {
      const { data: novaComanda, error } = await supabase
        .from('comandas')
        .insert({ mesa_id: mesa.id, status: 'aberta', numero })
        .select()
        .single();

      if (error) throw error;

      // O trigger no banco atualiza o status da mesa automaticamente.
      toast.success(`Comanda #${numero} aberta na Mesa ${mesa.numero}!`);
      navigate({ to: '/garcom/comanda/$id', params: { id: novaComanda.id } });
    } catch (error: any) {
      toast.error(`Erro ao abrir comanda: ${error.message}`);
    } finally {
      setCriando(false);
    }
  };

  const handleMesaClick = (mesa: Mesa) => {
    const comandas = comandasPorMesa[mesa.id] || [];
    if (comandas.length === 0) {
      abrirDialogNumero(mesa);
    } else {
      setMesaSelecionada(mesa);
    }
  };

  const handleLogout = () => { logout(); navigate({ to: '/' }); };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center gap-4 bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg" />
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest animate-pulse">
          Carregando Mesas...
        </p>
      </div>
    );
  }

  const totalOcupadas = Object.keys(comandasPorMesa).length;
  const totalLivres = mesas.length - totalOcupadas;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-primary p-5 text-white flex justify-between items-center shadow-lg sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter">MESAS</h1>
            <p className="text-[10px] opacity-70 font-bold uppercase">
              {user?.nome} · {totalOcupadas} ocupadas · {totalLivres} livres
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="hover:bg-white/10" onClick={fetchData}>
            <RefreshCcw className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="hover:bg-white/10" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="p-4">
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2">
          {mesas.map((mesa) => {
            const comandas = comandasPorMesa[mesa.id] || [];
            const isOcupada = comandas.length > 0;
            const totalMesa = comandas.reduce((a, c) => a + c.total, 0);

            return (
              <Card
                key={mesa.id}
                className={`cursor-pointer transition-all active:scale-95 border-2 ${
                  isOcupada
                    ? 'border-red-400 bg-red-50'
                    : 'border-green-400 bg-green-50'
                }`}
                onClick={() => handleMesaClick(mesa)}
              >
                <CardContent className="p-3 flex flex-col items-center justify-center gap-0.5">
                  <span
                    className={`text-xl font-black leading-none ${
                      isOcupada ? 'text-red-600' : 'text-green-600'
                    }`}
                  >
                    {mesa.numero}
                  </span>
                  {isOcupada ? (
                    <>
                      <span className="text-[9px] font-bold text-red-400 uppercase leading-none">
                        {comandas.length} cmd{comandas.length > 1 ? 's' : ''}
                      </span>
                      <span className="text-[9px] font-bold text-red-500 leading-none">
                        R${totalMesa.toFixed(0)}
                      </span>
                    </>
                  ) : (
                    <span className="text-[9px] uppercase font-bold text-gray-400">Livre</span>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {mesas.length === 0 && (
            <div className="col-span-full text-center py-10 text-gray-400">
              Nenhuma mesa cadastrada.
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-3 flex justify-around">
        <Button
          variant="ghost"
          onClick={fetchData}
          className="flex flex-col h-auto py-2 gap-1 text-primary"
        >
          <div className="bg-primary/10 p-2 rounded-full">
            <RefreshCcw className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold">ATUALIZAR</span>
        </Button>
      </div>

      {/* Dialog: número da comanda física */}
      <Dialog
        open={!!mesaParaCriar}
        onOpenChange={(open) => !open && setMesaParaCriar(null)}
      >
        <DialogContent className="max-w-xs rounded-3xl p-0 overflow-hidden">
          <DialogHeader className="bg-primary px-6 pt-6 pb-4">
            <DialogTitle className="text-white font-black text-lg text-center">
              Mesa {mesaParaCriar?.numero}
            </DialogTitle>
            <p className="text-white/70 text-sm text-center font-medium">
              Qual o número da comanda?
            </p>
          </DialogHeader>

          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-1 border-2 border-gray-100 focus-within:border-primary transition-colors">
              <div className="pl-3 text-gray-400">
                <Hash className="h-5 w-5" />
              </div>
              <input
                type="number"
                min={1}
                max={100}
                inputMode="numeric"
                pattern="[0-9]*"
                className="flex-1 bg-transparent text-4xl font-black text-center outline-none py-3 w-full tabular-nums"
                placeholder="—"
                value={numeroComanda}
                onChange={(e) => {
                  setNumeroComanda(e.target.value);
                  setNumeroError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleConfirmarNumero()}
                autoFocus
              />
            </div>

            {numeroError && (
              <p className="text-red-500 text-sm font-bold text-center">{numeroError}</p>
            )}

            <p className="text-gray-400 text-xs text-center">
              Comandas físicas de 1 a 100
            </p>

            <Button
              className="w-full h-14 text-base font-black rounded-2xl"
              onClick={handleConfirmarNumero}
              disabled={criando || !numeroComanda}
            >
              {criando ? 'Abrindo...' : 'ABRIR COMANDA'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sheet seletor de comanda */}
      <Sheet
        open={!!mesaSelecionada}
        onOpenChange={(open) => !open && setMesaSelecionada(null)}
      >
        <SheetContent side="bottom" className="rounded-t-2xl p-0 max-h-[70vh] flex flex-col">
          <SheetHeader className="px-5 pt-5 pb-4 border-b shrink-0">
            <SheetTitle className="flex items-center gap-2">
              <span className="bg-primary text-white rounded-xl px-3 py-1 font-black text-lg">
                Mesa {mesaSelecionada?.numero}
              </span>
              <span className="text-gray-500 text-sm font-normal">
                {(comandasPorMesa[mesaSelecionada?.id ?? ''] || []).length} comanda(s) aberta(s)
              </span>
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {(comandasPorMesa[mesaSelecionada?.id ?? ''] || []).map((comanda) => (
              <button
                key={comanda.id}
                className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 hover:border-primary/30 hover:bg-primary/5 active:scale-[0.98] transition-all text-left"
                onClick={() => {
                  setMesaSelecionada(null);
                  navigate({ to: '/garcom/comanda/$id', params: { id: comanda.id } });
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 text-primary rounded-xl h-12 w-12 flex items-center justify-center font-black text-sm shrink-0">
                    #{comanda.numero}
                  </div>
                  <div>
                    <p className="font-bold text-base">Comanda #{comanda.numero}</p>
                    <p className="text-sm text-gray-400">
                      Total: R$ {comanda.total.toFixed(2)}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-300 shrink-0" />
              </button>
            ))}
          </div>

          <div className="p-4 border-t shrink-0">
            <button
              className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-primary/40 text-primary font-bold text-base hover:bg-primary/5 active:scale-[0.98] transition-all disabled:opacity-50"
              onClick={() => {
                setMesaSelecionada(null);
                if (mesaSelecionada) abrirDialogNumero(mesaSelecionada);
              }}
              disabled={criando}
            >
              <Plus className="h-5 w-5" />
              Nova Comanda nesta Mesa
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
