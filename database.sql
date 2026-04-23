/*
-- SQL PARA CRIAR O BANCO DE DADOS NO SUPABASE
-- Execute este script no SQL Editor do seu projeto Supabase

-- 1. Tabela de Usuários
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    tipo TEXT CHECK (tipo IN ('admin', 'garcom', 'caixa')) NOT NULL
);

-- 2. Tabela de Mesas
CREATE TABLE mesas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero INTEGER UNIQUE NOT NULL,
    status TEXT CHECK (status IN ('livre', 'ocupada')) DEFAULT 'livre'
);

-- 3. Tabela de Comandas
CREATE TABLE comandas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero INTEGER NOT NULL,
    mesa_id UUID REFERENCES mesas(id),
    status TEXT CHECK (status IN ('aberta', 'fechada')) DEFAULT 'aberta',
    data_abertura TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    data_fechamento TIMESTAMP WITH TIME ZONE
);

-- 4. Tabela de Produtos
CREATE TABLE produtos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    categoria TEXT NOT NULL,
    ativo BOOLEAN DEFAULT TRUE
);

-- 5. Tabela de Pedidos
CREATE TABLE pedidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    comanda_id UUID REFERENCES comandas(id),
    garcom_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Tabela de Itens do Pedido
CREATE TABLE itens_pedido (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID REFERENCES pedidos(id),
    produto_id UUID REFERENCES produtos(id),
    quantidade INTEGER NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL
);

-- 7. Tabela de Pagamentos
CREATE TABLE pagamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    comanda_id UUID REFERENCES comandas(id),
    valor_total DECIMAL(10,2) NOT NULL,
    forma_pagamento TEXT CHECK (forma_pagamento IN ('dinheiro', 'pix', 'cartao')) NOT NULL,
    data_pagamento TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- DADOS INICIAIS (OPCIONAL)
INSERT INTO users (nome, email, tipo) VALUES 
('João Garçom', 'joao@arena.com', 'garcom'),
('Maria Garçom', 'maria@arena.com', 'garcom'),
('Carlos Caixa', 'carlos@arena.com', 'caixa');

INSERT INTO mesas (numero, status) VALUES 
(1, 'livre'), (2, 'livre'), (3, 'livre'), (4, 'livre'), (5, 'livre'),
(6, 'livre'), (7, 'livre'), (8, 'livre'), (9, 'livre'), (10, 'livre');

INSERT INTO produtos (nome, preco, categoria, ativo) VALUES 
('Cerveja Lata', 8.00, 'Bebidas', true),
('Água Mineral', 4.00, 'Bebidas', true),
('Refrigerante', 6.00, 'Bebidas', true),
('Espetinho Carne', 12.00, 'Comida', true),
('Espetinho Frango', 10.00, 'Comida', true),
('Porção Batata', 25.00, 'Comida', true);
*/
