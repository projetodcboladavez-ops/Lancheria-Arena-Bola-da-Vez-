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
  status: 'livre' | 'ocupada' | 'reservada';
}

export interface Comanda {
  id: string;
  numero: number;
  mesa_id: string;
  status: 'aberta' | 'fechada';
  data_abertura: string;
  data_fechamento?: string;
  mesa?: Mesa;
}

export interface Produto {
  id: string;
  nome: string;
  preco: number;
  categoria: string;
  ativo: boolean;
}

export interface Pedido {
  id: string;
  comanda_id: string;
  garcom_id: string;
  created_at: string;
}

export interface ItemPedido {
  id: string;
  pedido_id: string;
  produto_id: string;
  quantidade: number;
  preco_unitario: number;
  produto?: Produto;
}

export interface Pagamento {
  id: string;
  comanda_id: string;
  valor_total: number;
  forma_pagamento: 'dinheiro' | 'pix' | 'cartao';
  data_pagamento: string;
}
