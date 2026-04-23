import { useState, useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { Produto } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { ChevronLeft, Minus, Plus, ShoppingCart, Search } from 'lucide-react';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';

type CardapioSearch = {
  comandaId: string;
};

export const Route = createFileRoute('/garcom/cardapio')({
  validateSearch: (search: Record<string, unknown>): CardapioSearch => {
    return {
      comandaId: (search.comandaId as string) || '',
    };
  },
  component: CardapioComponent,
});

function CardapioComponent() {
  const { comandaId } = Route.useSearch();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [filteredProdutos, setFilteredProdutos] = useState<Produto[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [carrinho, setCarrinho] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProdutos() {
      try {
        const { data, error } = await supabase
          .from('produtos')
          .select('*')
          .eq('ativo', true)
          .order('categoria', { ascending: true })
          .order('nome', { ascending: true });

        if (error) throw error;
        setProdutos(data || []);
        setFilteredProdutos(data || []);
      } catch (error) {
        console.error('Error fetching products:', error);
        toast.error('Erro ao carregar cardápio');
      } finally {
        setLoading(false);
      }
    }
    fetchProdutos();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    setFilteredProdutos(
      produtos.filter(p => 
        p.nome.toLowerCase().includes(term) || 
        p.categoria.toLowerCase().includes(term)
      )
    );
  }, [searchTerm, produtos]);

  const updateCarrinho = (produtoId: string, delta: number) => {
    setCarrinho(prev => {
      const current = prev[produtoId] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const { [produtoId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [produtoId]: next };
    });
  };

  const totalItens = Object.values(carrinho).reduce((acc, val) => acc + val, 0);

  const handleEnviarPedido = async () => {
    if (totalItens === 0) return;
    setSending(true);

    try {
      // 1. Criar o pedido
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .insert({
          comanda_id: comandaId,
          garcom_id: user?.id,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (pedidoError) throw pedidoError;

      // 2. Criar os itens do pedido
      const itensToInsert = Object.entries(carrinho).map(([produtoId, quantidade]) => {
        const produto = produtos.find(p => p.id === produtoId);
        return {
          pedido_id: pedidoData.id,
          produto_id: produtoId,
          quantidade,
          preco_unitario: produto?.preco || 0
        };
      });

      const { error: itensError } = await supabase
        .from('itens_pedido')
        .insert(itensToInsert);

      if (itensError) throw itensError;

      toast.success('Pedido enviado com sucesso!');
      navigate({ to: '/garcom/comanda/$id', params: { id: comandaId } });
    } catch (error) {
      console.error('Error sending order:', error);
      toast.error('Erro ao enviar pedido');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Carregando cardápio...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-primary p-4 text-white flex items-center gap-4 sticky top-0 z-10 shadow-md">
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-white" 
          onClick={() => navigate({ to: '/garcom/comanda/$id', params: { id: comandaId } })}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold uppercase tracking-tight">Cardápio</h1>
        </div>
      </header>

      <div className="p-4 bg-white border-b sticky top-[72px] z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            className="pl-10 h-12 bg-gray-50 border-none rounded-xl" 
            placeholder="Buscar produto ou categoria..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <main className="p-4 space-y-6">
        {/* Agrupar por categoria */}
        {Array.from(new Set(filteredProdutos.map(p => p.categoria))).map(categoria => (
          <div key={categoria} className="space-y-3">
            <h2 className="text-sm font-bold text-gray-500 uppercase px-1">{categoria}</h2>
            <div className="grid gap-3">
              {filteredProdutos.filter(p => p.categoria === categoria).map(produto => (
                <Card key={produto.id} className="border-none shadow-sm overflow-hidden">
                  <CardContent className="p-0 flex h-24">
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-sm leading-tight">{produto.nome}</h3>
                        <p className="text-primary font-black mt-1">R$ {produto.preco.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="w-32 bg-gray-50 flex items-center justify-center p-2">
                      {carrinho[produto.id] ? (
                        <div className="flex items-center gap-3">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-8 w-8 rounded-full border-primary text-primary"
                            onClick={() => updateCarrinho(produto.id, -1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="font-bold text-lg">{carrinho[produto.id]}</span>
                          <Button 
                            variant="default" 
                            size="icon" 
                            className="h-8 w-8 rounded-full bg-primary"
                            onClick={() => updateCarrinho(produto.id, 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          variant="outline" 
                          className="rounded-full border-primary text-primary font-bold px-4"
                          onClick={() => updateCarrinho(produto.id, 1)}
                        >
                          ADICIONAR
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}

        {filteredProdutos.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            Nenhum produto encontrado.
          </div>
        )}
      </main>

      {totalItens > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t animate-in slide-in-from-bottom duration-300">
          <Button 
            className="w-full h-14 text-lg font-bold gap-2 rounded-xl shadow-lg shadow-primary/20"
            onClick={handleEnviarPedido}
            disabled={sending}
          >
            {sending ? 'ENVIANDO...' : (
              <>
                <ShoppingCart className="h-6 w-6" /> 
                CONFIRMAR PEDIDO ({totalItens})
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
