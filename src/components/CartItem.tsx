import { ItemCarrinho } from '../types/database';
import { Button } from './ui/button';
import { Pencil, Trash2 } from 'lucide-react';

const CATEGORY_EMOJI: Record<string, string> = {
  Bebidas: '🍺',
  Drinks: '🍹',
  Comida: '🍖',
};

interface CartItemProps {
  item: ItemCarrinho;
  onEdit: (item: ItemCarrinho) => void;
  onRemove: (id: string) => void;
}

export function CartItem({ item, onEdit, onRemove }: CartItemProps) {
  const { produto, quantidade, adicionais, observacoes } = item;
  const precoBase = produto.desconto
    ? produto.preco * (1 - produto.desconto / 100)
    : produto.preco;
  const totalAdicionais = adicionais.reduce((acc, a) => acc + a.preco, 0);
  const total = (precoBase + totalAdicionais) * quantidade;
  const emoji = CATEGORY_EMOJI[produto.categoria] ?? '🍽️';

  return (
    <div className="flex items-start gap-3 p-3 bg-white rounded-2xl shadow-sm">
      <div className="h-14 w-14 bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
        {produto.imagem ? (
          <img
            src={produto.imagem}
            alt={produto.nome}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-2xl">{emoji}</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-bold text-sm leading-tight truncate">{produto.nome}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {quantidade}x • R$ {precoBase.toFixed(2)}
            </p>
          </div>
          <p className="font-black text-primary shrink-0">R$ {total.toFixed(2)}</p>
        </div>

        {adicionais.length > 0 && (
          <p className="text-xs text-gray-400 mt-1">
            + {adicionais.map((a) => a.nome).join(', ')}
          </p>
        )}

        {observacoes && (
          <p className="text-xs text-gray-400 mt-0.5 italic">"{observacoes}"</p>
        )}
      </div>

      <div className="flex flex-col gap-1 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-400 hover:text-primary"
          onClick={() => onEdit(item)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-400 hover:text-red-500"
          onClick={() => onRemove(item.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
