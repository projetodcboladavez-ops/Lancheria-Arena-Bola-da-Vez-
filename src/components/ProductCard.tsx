import { Produto } from '../types/database';
import { Button } from './ui/button';
import { BadgeBestseller, BadgeDesconto } from './Badges';

const CATEGORY_EMOJI: Record<string, string> = {
  Bebidas: '🍺',
  Drinks: '🍹',
  Comida: '🍖',
};

interface ProductCardProps {
  produto: Produto;
  onAdicionar: (produto: Produto) => void;
}

export function ProductCard({ produto, onAdicionar }: ProductCardProps) {
  const emoji = CATEGORY_EMOJI[produto.categoria] ?? '🍽️';
  const precoFinal = produto.desconto
    ? produto.preco * (1 - produto.desconto / 100)
    : produto.preco;

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col">
      <div className="bg-gray-50 h-28 flex items-center justify-center overflow-hidden">
        {produto.imagem ? (
          <img
            src={produto.imagem}
            alt={produto.nome}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-5xl">{emoji}</span>
        )}
      </div>

      <div className="p-3 flex flex-col flex-1 gap-1">
        <div className="flex flex-wrap gap-1 min-h-[22px]">
          {produto.destaque && <BadgeBestseller />}
          {!!produto.desconto && <BadgeDesconto percent={produto.desconto} />}
        </div>

        <h3 className="font-bold text-sm leading-tight line-clamp-2">{produto.nome}</h3>

        {produto.descricao && (
          <p className="text-xs text-gray-500 line-clamp-2">{produto.descricao}</p>
        )}

        <div className="mt-auto pt-2">
          {produto.desconto ? (
            <>
              <span className="text-xs text-gray-400 line-through block">
                R$ {produto.preco.toFixed(2)}
              </span>
              <p className="text-[2rem] font-black leading-none text-primary">
                R$ {precoFinal.toFixed(2)}
              </p>
            </>
          ) : (
            <p className="text-[2rem] font-black leading-none text-primary">
              R$ {produto.preco.toFixed(2)}
            </p>
          )}

          <Button
            className="w-full mt-2 h-10 font-bold rounded-xl text-sm"
            onClick={() => onAdicionar(produto)}
          >
            ADICIONAR
          </Button>
        </div>
      </div>
    </div>
  );
}
