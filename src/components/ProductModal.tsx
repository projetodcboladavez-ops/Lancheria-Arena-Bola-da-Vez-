import { useState, useEffect } from 'react';
import { z } from 'zod';
import { Produto, Adicional, ItemCarrinho } from '../types/database';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Textarea } from './ui/textarea';
import { Minus, Plus } from 'lucide-react';

const CATEGORY_EMOJI: Record<string, string> = {
  Bebidas: '🍺',
  Drinks: '🍹',
  Comida: '🍖',
};

const modalSchema = z.object({
  quantidade: z.number().min(1, 'Quantidade mínima é 1'),
  adicionaisIds: z.array(z.string()),
  observacoes: z.string().max(200, 'Máximo 200 caracteres'),
});

interface ProductModalProps {
  produto: Produto | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (item: ItemCarrinho) => void;
  itemExistente?: ItemCarrinho;
}

export function ProductModal({
  produto,
  open,
  onClose,
  onConfirm,
  itemExistente,
}: ProductModalProps) {
  const [quantidade, setQuantidade] = useState(1);
  const [adicionaisIds, setAdicionaisIds] = useState<string[]>([]);
  const [observacoes, setObservacoes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (itemExistente) {
      setQuantidade(itemExistente.quantidade);
      setAdicionaisIds(itemExistente.adicionais.map((a) => a.id));
      setObservacoes(itemExistente.observacoes);
    } else {
      setQuantidade(1);
      setAdicionaisIds([]);
      setObservacoes('');
    }
    setErrors({});
  }, [open, itemExistente]);

  if (!produto) return null;

  const adicionaisDisponiveis: Adicional[] = produto.adicionais ?? [];
  const adicionaisSelecionados = adicionaisDisponiveis.filter((a) =>
    adicionaisIds.includes(a.id)
  );
  const totalAdicionais = adicionaisSelecionados.reduce((acc, a) => acc + a.preco, 0);
  const precoBase = produto.desconto
    ? produto.preco * (1 - produto.desconto / 100)
    : produto.preco;
  const totalItem = (precoBase + totalAdicionais) * quantidade;
  const emoji = CATEGORY_EMOJI[produto.categoria] ?? '🍽️';

  const toggleAdicional = (id: string) => {
    setAdicionaisIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const result = modalSchema.safeParse({ quantidade, adicionaisIds, observacoes });
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.errors.forEach((e) => {
        errs[String(e.path[0])] = e.message;
      });
      setErrors(errs);
      return;
    }

    const newId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);

    const item: ItemCarrinho = {
      id: itemExistente?.id ?? newId,
      produto,
      quantidade,
      adicionais: adicionaisSelecionados,
      observacoes,
    };
    onConfirm(item);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm mx-auto max-h-[90vh] overflow-y-auto p-0 rounded-2xl gap-0">
        <div className="bg-gray-50 h-40 flex items-center justify-center rounded-t-2xl overflow-hidden">
          {produto.imagem ? (
            <img
              src={produto.imagem}
              alt={produto.nome}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-7xl">{emoji}</span>
          )}
        </div>

        <div className="p-5 space-y-5">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{produto.nome}</DialogTitle>
            {produto.descricao && (
              <p className="text-sm text-gray-500 mt-1">{produto.descricao}</p>
            )}
          </DialogHeader>

          {/* Quantidade */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">Quantidade</p>
            <div className="flex items-center gap-5">
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-full border-2 border-primary text-primary shrink-0"
                onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-5 w-5" />
              </Button>
              <span className="text-3xl font-black w-10 text-center tabular-nums">
                {quantidade}
              </span>
              <Button
                size="icon"
                className="h-12 w-12 rounded-full bg-primary shrink-0"
                onClick={() => setQuantidade((q) => q + 1)}
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
            {errors.quantidade && (
              <p className="text-xs text-red-500 mt-1">{errors.quantidade}</p>
            )}
          </div>

          {/* Adicionais */}
          {adicionaisDisponiveis.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Adicionais</p>
              <div className="space-y-2">
                {adicionaisDisponiveis.map((adicional) => (
                  <label
                    key={adicional.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id={adicional.id}
                        checked={adicionaisIds.includes(adicional.id)}
                        onCheckedChange={() => toggleAdicional(adicional.id)}
                        className="h-5 w-5"
                      />
                      <span className="text-sm font-medium">{adicional.nome}</span>
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {adicional.preco === 0
                        ? 'Grátis'
                        : `+R$ ${adicional.preco.toFixed(2)}`}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Observações */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Observações</p>
            <Textarea
              placeholder="Ex: sem cebola, bem passado..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="resize-none rounded-xl bg-gray-50 border-none text-sm"
              rows={2}
              maxLength={200}
            />
            {errors.observacoes && (
              <p className="text-xs text-red-500 mt-1">{errors.observacoes}</p>
            )}
          </div>

          <Button
            className="w-full h-14 text-base font-bold rounded-xl"
            onClick={handleConfirm}
          >
            ADICIONAR • R$ {totalItem.toFixed(2)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
