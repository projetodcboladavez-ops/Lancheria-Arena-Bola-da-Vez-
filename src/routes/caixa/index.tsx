import { useState, useEffect, useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { Comanda, ItemPedido } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';
import { LogOut, RefreshCcw, Search, User, Table as TableIcon } from 'lucide-react';

export const Route = createFileRoute('/caixa/')({
  component: CaixaDashboardComponent,
});

function CaixaDashboardComponent() {
  const [comandas, setComandas] = useState<(Comanda & { mesa: any, total: number })[]>([]);
  const [filteredComandas, setFilteredComandas] = useState<(Comanda & { mesa: any, total: number })[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('comandas')
        .select(`
          *,
          mesa:mesas(*),
          pedidos (
            itens_pedido (
              quantidade,
              preco_unitario
            )
          )
        `)
        .eq('status', 'aberta')
        .order('data_abertura', { ascending: false })
        .abortSignal(AbortSignal.timeout(5000));

      if (error) throw error;

      const formattedData = (data || []).map((c: any) => {
        const total = c.pedidos?.reduce((acc: number, p: any) => {
          return acc + (p.itens_pedido?.reduce((acc2: number, i: any) => acc2 + (i.quantidade * i.preco_unitario), 0) || 0);
        }, 0) || 0;
        return { ...c, total };
      });

      setComandas(formattedData);
      setFilteredComandas(formattedData);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast.error(`Erro: ${error.message || 'Verifique sua conexão com o Supabase'}`);
      
      // Fallback para evitar tela vazia se falhar totalmente
      if (comandas.length === 0) {
        setComandas([]);
        setFilteredComandas([]);
      }
      setLoading(false); // Ensure loading stops even on error
    } finally {
      setLoading(false);
    }
  }, [comandas.length]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Realtime updates
  useRealtimeSubscription('comandas', fetchData);
  useRealtimeSubscription('pedidos', fetchData);
  useRealtimeSubscription('itens_pedido', fetchData);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    setFilteredComandas(
      comandas.filter(c => 
        c.numero.toString().includes(term) || 
        c.mesa?.numero.toString().includes(term)
      )
    );
  }, [searchTerm, comandas]);

  const handleLogout = () => {
    logout();
    navigate({ to: '/' });
  };

  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center gap-4 bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg"></div>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest animate-pulse">Carregando painel do caixa...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-primary p-6 text-white shadow-lg sticky top-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-black text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-black border-2 border-white/20 shadow-lg">8</div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter uppercase leading-none">Caixa Central</h1>
              <p className="text-[10px] font-bold opacity-70 uppercase flex items-center gap-1 mt-1">
                <User className="h-3 w-3" /> Operador: {user?.nome}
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
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input 
            className="pl-12 h-14 bg-white/10 border-none text-white placeholder:text-white/50 text-lg rounded-2xl focus-visible:ring-white/20" 
            placeholder="Buscar comanda ou mesa..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <main className="p-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredComandas.map((comanda) => (
          <Card 
            key={comanda.id}
            className="cursor-pointer hover:shadow-md transition-all active:scale-[0.98] border-none shadow-sm overflow-hidden"
            onClick={() => navigate({ to: '/caixa/comanda/$id', params: { id: comanda.id } })}
          >
            <CardContent className="p-0">
              <div className="bg-primary/5 p-4 flex justify-between items-start border-b border-primary/10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">Comanda</span>
                    <span className="font-black text-lg">#{comanda.numero}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-500 text-sm">
                    <TableIcon className="h-3 w-3" /> Mesa {comanda.mesa?.numero}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Parcial</p>
                  <p className="text-xl font-black text-primary">R$ {comanda.total.toFixed(2)}</p>
                </div>
              </div>
              <div className="p-3 flex justify-between items-center bg-white">
                <p className="text-xs text-gray-400">
                  Aberta às {new Date(comanda.data_abertura).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <Button size="sm" variant="outline" className="h-8 text-[10px] font-bold uppercase border-primary text-primary">
                  Detalhes
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredComandas.length === 0 && (
          <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
            <Search className="h-12 w-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Nenhuma comanda aberta encontrada</p>
          </div>
        )}
      </main>

      {/* Barra de resumo no rodapé */}
      <div className="fixed bottom-0 left-0 right-0 bg-primary p-4 shadow-2xl flex justify-between items-center text-white border-t border-white/10">
        <div>
          <p className="text-[10px] font-black uppercase opacity-70 tracking-widest">Total em Aberto</p>
          <h2 className="text-2xl font-black">R$ {comandas.reduce((acc, c) => acc + c.total, 0).toFixed(2)}</h2>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase opacity-70 tracking-widest">{comandas.length} Comandas</p>
          <Button variant="ghost" size="sm" onClick={fetchData} className="h-8 text-[10px] font-black border border-white/20 hover:bg-white/10 uppercase p-2 mt-1">
            Sincronizar <RefreshCcw className="h-3 w-3 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
