export type UserType = 'admin' | 'garcom' | 'caixa';

export interface User {
  id: string;
  nome: string;
  email: string;
  tipo: UserType;
}

export interface Mesa {
  id: string;
  numero: number;
  capacidade: number;
  status: 'livre' | 'ocupada' | 'reservada';
  criado_em: string;
  atualizado_em: string;
}

export interface Comanda {
  id: string;
  numero: number;
  mesa_id: string;
  status: 'aberta' | 'fechada';
  data_abertura: string;
  data_fechamento?: string;
  total: number;
  criado_em: string;
  mesa?: Mesa;
}

export interface Adicional {
  id: string;
  nome: string;
  preco: number;
}

export interface Produto {
  id: string;
  nome: string;
  descricao?: string;
  preco: number;
  categoria: string;
  ativo: boolean;
  imagem?: string;
  criado_em: string;
  destaque?: boolean;
  desconto?: number;
  adicionais?: Adicional[];
}

export interface ItemCarrinho {
  id: string;
  produto: Produto;
  quantidade: number;
  adicionais: Adicional[];
  observacoes: string;
}

export interface Pedido {
  id: string;
  comanda_id: string;
  garcom_id: string;
  status: 'pendente' | 'pronto' | 'entregue' | 'cancelado';
  created_at: string;
  criado_em: string;
}

export interface ItemPedido {
  id: string;
  pedido_id: string;
  produto_id: string;
  quantidade: number;
  preco_unitario: number;
  observacoes?: string;
  status: 'pendente' | 'pronto' | 'entregue';
  criado_em: string;
  produto?: Produto;
}

export interface Pagamento {
  id: string;
  comanda_id: string;
  valor_total: number;
  forma_pagamento: 'dinheiro' | 'credito' | 'debito' | 'pix' | 'outra';
  caixa_id?: string;
  data_pagamento: string;
  criado_em: string;
}
