import { useState, useEffect, useMemo, useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { supabase } from '../../lib/supabase';
import { Produto, ItemCarrinho } from '../../types/database';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '../../components/ui/sheet';
import { ChevronLeft, ShoppingCart, Search } from 'lucide-react';
import { toast } from 'sonner';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { CartItem } from '../../components/CartItem';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('');
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [modalProduto, setModalProduto] = useState<Produto | null>(null);
  const [editingItem, setEditingItem] = useState<ItemCarrinho | undefined>();
  const [carrinhoOpen, setCarrinhoOpen] = useState(false);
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
      } catch {
        toast.error('Erro ao carregar cardápio');
      } finally {
        setLoading(false);
      }
    }
    fetchProdutos();
  }, []);

  const categorias = useMemo(
    () => Array.from(new Set(produtos.map((p) => p.categoria))),
    [produtos]
  );

  const filteredProdutos = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return produtos.filter((p) => {
      const matchSearch =
        !term ||
        p.nome.toLowerCase().includes(term) ||
        p.categoria.toLowerCase().includes(term);
      const matchCategoria = !categoriaAtiva || p.categoria === categoriaAtiva;
      return matchSearch && matchCategoria;
    });
  }, [produtos, searchTerm, categoriaAtiva]);

  const categoriasVisiveis = useMemo(
    () => Array.from(new Set(filteredProdutos.map((p) => p.categoria))),
    [filteredProdutos]
  );

  const totalItens = useMemo(
    () => carrinho.reduce((acc, item) => acc + item.quantidade, 0),
    [carrinho]
  );

  const totalPreco = useMemo(
    () =>
      carrinho.reduce((acc, item) => {
        const base = item.produto.desconto
          ? item.produto.preco * (1 - item.produto.desconto / 100)
          : item.produto.preco;
        const extras = item.adicionais.reduce((a, ad) => a + ad.preco, 0);
        return acc + (base + extras) * item.quantidade;
      }, 0),
    [carrinho]
  );

  const handleAdicionar = useCallback((produto: Produto) => {
    setEditingItem(undefined);
    setModalProduto(produto);
  }, []);

  const handleEditar = useCallback((item: ItemCarrinho) => {
    setEditingItem(item);
    setModalProduto(item.produto);
    setCarrinhoOpen(false);
  }, []);

  const handleRemover = useCallback((id: string) => {
    setCarrinho((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleConfirmModal = useCallback((item: ItemCarrinho) => {
    setCarrinho((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id);
      if (idx >= 0) return prev.map((i) => (i.id === item.id ? item : i));
      return [...prev, item];
    });
  }, []);

  const handleEnviarPedido = useCallback(async () => {
    if (carrinho.length === 0) return;
    setSending(true);
    try {
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .insert({ comanda_id: comandaId, garcom_id: user?.id })
        .select()
        .single();

      if (pedidoError) throw pedidoError;

      const itensToInsert = carrinho.map((item) => {
        const base = item.produto.desconto
          ? item.produto.preco * (1 - item.produto.desconto / 100)
          : item.produto.preco;
        const extras = item.adicionais.reduce((a, ad) => a + ad.preco, 0);
        const obsPartes = [
          item.observacoes,
          item.adicionais.length > 0
            ? `Adicionais: ${item.adicionais.map((a) => a.nome).join(', ')}`
            : '',
        ].filter(Boolean);
        return {
          pedido_id: pedidoData.id,
          produto_id: item.produto.id,
          quantidade: item.quantidade,
          preco_unitario: base + extras,
          observacoes: obsPartes.join(' | ') || null,
        };
      });

      const { error: itensError } = await supabase
        .from('itens_pedido')
        .insert(itensToInsert);

      if (itensError) throw itensError;

      toast.success('Pedido enviado com sucesso!');
      navigate({ to: '/garcom/comanda/$id', params: { id: comandaId } });
    } catch {
      toast.error('Erro ao enviar pedido');
    } finally {
      setSending(false);
    }
  }, [carrinho, comandaId, user?.id, navigate]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Carregando cardápio...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-primary p-4 text-white flex items-center gap-4 sticky top-0 z-20 shadow-md">
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/20"
          onClick={() =>
            navigate({ to: '/garcom/comanda/$id', params: { id: comandaId } })
          }
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-xl font-bold uppercase tracking-tight flex-1">Cardápio</h1>
      </header>

      <div className="p-4 pb-0 bg-white border-b sticky top-[72px] z-10">
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-10 h-11 bg-gray-50 border-none rounded-xl"
            placeholder="Buscar produto ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
          <button
            onClick={() => setCategoriaAtiva('')}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
              !categoriaAtiva
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-600 border-gray-200'
            }`}
          >
            Todos
          </button>
          {categorias.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoriaAtiva(cat === categoriaAtiva ? '' : cat)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                categoriaAtiva === cat
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <main className="p-4 space-y-6">
        {categoriasVisiveis.map((categoria) => (
          <div key={categoria} className="space-y-3">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
              {categoria}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {filteredProdutos
                .filter((p) => p.categoria === categoria)
                .map((produto) => (
                  <ProductCard
                    key={produto.id}
                    produto={produto}
                    onAdicionar={handleAdicionar}
                  />
                ))}
            </div>
          </div>
        ))}

        {filteredProdutos.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            Nenhum produto encontrado.
          </div>
        )}
      </main>

      <ProductModal
        produto={modalProduto}
        open={!!modalProduto}
        onClose={() => setModalProduto(null)}
        onConfirm={handleConfirmModal}
        itemExistente={editingItem}
      />

      <Sheet open={carrinhoOpen} onOpenChange={setCarrinhoOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh] flex flex-col p-0">
          <SheetHeader className="px-5 pt-5 pb-3 border-b">
            <SheetTitle className="text-lg font-bold">
              Carrinho ({totalItens} {totalItens === 1 ? 'item' : 'itens'})
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {carrinho.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onEdit={handleEditar}
                onRemove={handleRemover}
              />
            ))}
          </div>

          <div className="p-4 border-t bg-white space-y-3">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-gray-600">Total</span>
              <span className="text-primary text-lg font-black">
                R$ {totalPreco.toFixed(2)}
              </span>
            </div>
            <Button
              className="w-full h-14 text-base font-bold rounded-xl"
              onClick={() => {
                setCarrinhoOpen(false);
                handleEnviarPedido();
              }}
              disabled={sending}
            >
              {sending ? 'ENVIANDO...' : 'CONFIRMAR PEDIDO'}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {totalItens > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-xl z-20 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-2 flex-1 bg-gray-50 rounded-xl px-4 h-14"
              onClick={() => setCarrinhoOpen(true)}
            >
              <div className="relative">
                <ShoppingCart className="h-6 w-6 text-primary" />
                <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItens}
                </span>
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-500 leading-none">Ver carrinho</p>
                <p className="font-black text-primary leading-none mt-0.5">
                  R$ {totalPreco.toFixed(2)}
                </p>
              </div>
            </button>

            <Button
              className="h-14 px-6 font-bold rounded-xl shrink-0"
              onClick={handleEnviarPedido}
              disabled={sending}
            >
              {sending ? 'ENVIANDO...' : 'CONFIRMAR'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
