import { useState, useEffect, useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { Comanda, ItemPedido, Pagamento } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { ChevronLeft, CheckCircle2, Wallet, CreditCard, QrCode, Banknote } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '../../components/ui/dialog';
import { toast } from 'sonner';

export const Route = createFileRoute('/caixa/comanda/$id')({
  component: CaixaComandaDetailComponent,
});

function CaixaComandaDetailComponent() {
  const { id } = Route.useParams();
  const [comanda, setComanda] = useState<Comanda | null>(null);
  const [itens, setItens] = useState<(ItemPedido & { produto: any })[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const { data: comandaData, error: comandaError } = await supabase
        .from('comandas')
        .select('*, mesa:mesas(*)')
        .eq('id', id)
        .single();

      if (comandaError) throw comandaError;
      setComanda(comandaData);

      // Busca IDs dos pedidos desta comanda
      const { data: pedidosData, error: pedidosError } = await supabase
        .from('pedidos')
        .select('id')
        .eq('comanda_id', id);

      if (pedidosError) throw pedidosError;

      const pedidoIds = (pedidosData || []).map((p: any) => p.id);

      if (pedidoIds.length > 0) {
        const { data: itensData, error: itensError } = await supabase
          .from('itens_pedido')
          .select('*, produto:produtos(*)')
          .in('pedido_id', pedidoIds);

        if (itensError) throw itensError;
        setItens(itensData || []);
      } else {
        setItens([]);
      }
    } catch (error) {
      console.error('Error fetching command details:', error);
      toast.error('Erro ao carregar detalhes');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const total = itens.reduce((acc: number, item: ItemPedido & { produto: any }) => acc + item.preco_unitario * item.quantidade, 0);

  const handleFinalizarPagamento = async (formaPagamento: Pagamento['forma_pagamento']) => {
    if (!comanda) return;
    setProcessing(true);

    try {
      // 1. Criar registro de pagamento
      const { error: pgError } = await supabase
        .from('pagamentos')
        .insert({
          comanda_id: comanda.id,
          valor_total: total,
          forma_pagamento: formaPagamento,
          caixa_id: user?.id,
          data_pagamento: new Date().toISOString()
        });

      if (pgError) throw pgError;

      // 2. Atualizar comanda para fechada
      const { error: comandaError } = await supabase
        .from('comandas')
        .update({
          status: 'fechada',
          data_fechamento: new Date().toISOString()
        })
        .eq('id', comanda.id);

      if (comandaError) throw comandaError;

      // Mesa é atualizada automaticamente pelo trigger atualizar_status_mesa
      // (só vai para 'livre' quando todas as comandas da mesa estiverem fechadas)

      toast.success('Pagamento realizado e comanda fechada!');
      setIsPaymentOpen(false);
      navigate({ to: '/caixa' });
    } catch (error) {
      console.error('Error finishing payment:', error);
      toast.error('Erro ao finalizar pagamento');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando...</div>;
  }

  if (!comanda) {
    return <div className="p-4">Comanda não encontrada.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b p-4 flex items-center gap-4 sticky top-0 z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/caixa' })}>
          <ChevronLeft className="h-6 w-6 text-gray-500" />
        </Button>
        <div>
          <h1 className="text-xl font-black">Comanda #{comanda.numero}</h1>
          <p className="text-xs text-gray-400 font-bold uppercase">Mesa {comanda.mesa?.numero}</p>
        </div>
      </header>

      <main className="p-4 space-y-6">
        <div className="bg-primary text-white rounded-3xl p-6 shadow-xl shadow-primary/20">
          <p className="text-sm font-bold opacity-70 uppercase mb-1">Total a Pagar</p>
          <p className="text-4xl font-black">R$ {total.toFixed(2)}</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-gray-500 uppercase px-1">Itens da Conta</h2>
          <div className="bg-white rounded-2xl border shadow-sm divide-y overflow-hidden">
            {itens.map((item: ItemPedido & { produto: any }) => (
              <div key={item.id} className="p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="bg-gray-100 font-bold text-sm h-8 w-8 rounded-lg flex items-center justify-center">
                    {item.quantidade}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{item.produto?.nome}</p>
                    <p className="text-[10px] text-gray-400">R$ {item.preco_unitario.toFixed(2)} cada</p>
                  </div>
                </div>
                <p className="font-bold text-sm">R$ {(item.preco_unitario * item.quantidade).toFixed(2)}</p>
              </div>
            ))}
            {itens.length === 0 && (
              <div className="p-10 text-center text-gray-400">
                Nenhum item consumido.
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <Button 
          className="w-full h-16 text-xl font-black gap-3 rounded-2xl bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200"
          onClick={() => setIsPaymentOpen(true)}
          disabled={total === 0}
        >
          <CheckCircle2 className="h-6 w-6" /> RECEBER PAGAMENTO
        </Button>
      </div>

      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-center">Forma de Pagamento</DialogTitle>
            <DialogDescription className="text-center font-bold text-primary text-lg">
              Total: R$ {total.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button 
              variant="outline" 
              className="h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary"
              onClick={() => handleFinalizarPagamento('pix')}
              disabled={processing}
            >
              <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
                <QrCode className="h-6 w-6" />
              </div>
              PIX
            </Button>
            <Button 
              variant="outline" 
              className="h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary"
              onClick={() => handleFinalizarPagamento('credito')}
              disabled={processing}
            >
              <div className="bg-purple-100 p-2 rounded-xl text-purple-600">
                <CreditCard className="h-6 w-6" />
              </div>
              CARTÃO CRÉDITO
            </Button>
            <Button 
              variant="outline" 
              className="h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary"
              onClick={() => handleFinalizarPagamento('debito')}
              disabled={processing}
            >
              <div className="bg-orange-100 p-2 rounded-xl text-orange-600">
                <CreditCard className="h-6 w-6" />
              </div>
              CARTÃO DÉBITO
            </Button>
            <Button 
              variant="outline" 
              className="h-16 justify-start gap-4 text-lg font-bold border-2 rounded-2xl hover:bg-primary/5 hover:border-primary"
              onClick={() => handleFinalizarPagamento('dinheiro')}
              disabled={processing}
            >
              <div className="bg-green-100 p-2 rounded-xl text-green-600">
                <Banknote className="h-6 w-6" />
              </div>
              DINHEIRO
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}