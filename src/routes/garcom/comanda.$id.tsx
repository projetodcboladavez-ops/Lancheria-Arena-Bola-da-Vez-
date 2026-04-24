import { useState, useEffect, useCallback } from 'react';
import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { Comanda, ItemPedido, Produto } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { ChevronLeft, Plus, Receipt } from 'lucide-react';
import { toast } from 'sonner';

export const Route = createFileRoute('/garcom/comanda/$id')({
  component: ComandaDetailComponent,
});

interface ItemComanda extends ItemPedido {
  produto: Produto;
}

function ComandaDetailComponent() {
  const { id } = Route.useParams();
  const [comanda, setComanda] = useState<Comanda | null>(null);
  const [itens, setItens] = useState<ItemComanda[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const [comandaRes, pedidosRes] = await Promise.all([
        supabase.from('comandas').select('*, mesa:mesas(*)').eq('id', id).single(),
        supabase.from('pedidos').select('id').eq('comanda_id', id),
      ]);

      if (comandaRes.error) throw comandaRes.error;
      if (pedidosRes.error) throw pedidosRes.error;

      setComanda(comandaRes.data);

      const pedidoIds = (pedidosRes.data || []).map((p: { id: string }) => p.id);
      if (pedidoIds.length > 0) {
        const { data: itensData, error: itensError } = await supabase
          .from('itens_pedido')
          .select('*, produto:produtos(*)')
          .in('pedido_id', pedidoIds);

        if (itensError) throw itensError;
        setItens((itensData || []) as ItemComanda[]);
      } else {
        setItens([]);
      }
    } catch (error) {
      console.error('Error fetching command details:', error);
      toast.error('Erro ao carregar detalhes da comanda');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRealtimeSubscription('itens_pedido', fetchData);
  useRealtimeSubscription('pedidos', fetchData);

  const total = itens.reduce((acc, item) => acc + item.preco_unitario * item.quantidade, 0);

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando comanda...</div>;
  }

  if (!comanda) {
    return (
      <div className="flex flex-col h-screen items-center justify-center p-4">
        <p className="mb-4">Comanda não encontrada.</p>
        <Button onClick={() => navigate({ to: '/garcom/mesas' })}>Voltar para Mesas</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-primary p-4 text-white flex items-center gap-4 sticky top-0 z-20 shadow-lg">
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => navigate({ to: '/garcom/mesas' })}>
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="bg-black text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-black border border-white/20">8</div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-tighter leading-none">Comanda #{comanda.numero}</h1>
            <p className="text-[10px] font-bold opacity-70 uppercase mt-1">Mesa {comanda.mesa?.numero} • {user?.nome}</p>
          </div>
        </div>
      </header>

      <main className="p-4 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400 font-medium">STATUS</p>
            <p className="font-bold text-green-600 uppercase">{comanda.status}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400 font-medium">TOTAL PARCIAL</p>
            <p className="text-2xl font-black text-primary">R$ {total.toFixed(2)}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold text-gray-500 uppercase px-1">Itens Consumidos</h2>
          {itens.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center border border-dashed border-gray-300">
              <Receipt className="h-12 w-12 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Nenhum item lançado ainda</p>
              <p className="text-gray-300 text-xs mt-1">Use "Adicionar Item" para lançar o pedido</p>
            </div>
          ) : (
            <div className="space-y-2">
              {itens.map((item) => (
                <Card key={item.id} className="border-none shadow-sm">
                  <CardContent className="p-3 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 text-primary font-bold rounded-lg h-10 w-10 flex items-center justify-center">
                        {item.quantidade}x
                      </div>
                      <div>
                        <p className="font-bold text-sm leading-tight">{item.produto?.nome}</p>
                        {item.observacoes && (
                          <p className="text-xs text-gray-400 truncate max-w-[150px]">{item.observacoes}</p>
                        )}
                        <p className="text-xs text-gray-400">R$ {item.preco_unitario.toFixed(2)} un</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">R$ {(item.preco_unitario * item.quantidade).toFixed(2)}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t flex gap-3">
        <Link
          to="/garcom/cardapio"
          search={{ comandaId: comanda.id }}
          className="flex-1"
        >
          <Button className="w-full h-14 text-lg font-bold gap-2 rounded-xl shadow-lg shadow-primary/20">
            <Plus className="h-6 w-6" /> ADICIONAR ITEM
          </Button>
        </Link>
      </div>
    </div>
  );
}
