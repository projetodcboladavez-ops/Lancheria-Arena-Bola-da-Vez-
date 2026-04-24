-- ==========================================
-- DELETAR TUDO E RECONSTRUIR (VERSÃO FINAL)
-- ==========================================

-- Remover tudo em cascata
DROP VIEW IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.pagamentos CASCADE;
DROP TABLE IF EXISTS public.itens_pedido CASCADE;
DROP TABLE IF EXISTS public.pedidos CASCADE;
DROP TABLE IF EXISTS public.produtos CASCADE;
DROP TABLE IF EXISTS public.comandas CASCADE;
DROP TABLE IF EXISTS public.mesas CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- ==========================================
-- RECONSTRUIR SCHEMA CORRETO
-- ==========================================

-- TABELA: profiles (linked com auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('admin', 'garcom', 'caixa')),
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);

-- VIEW: users (para compatibilidade com código existente)
CREATE OR REPLACE VIEW public.users AS
SELECT
  au.id,
  au.email,
  p.nome,
  p.tipo
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id;

-- Permissão de leitura na view para usuários autenticados
GRANT SELECT ON public.users TO authenticated;

-- TABELA: mesas
CREATE TABLE public.mesas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero INTEGER UNIQUE NOT NULL,
  capacidade INTEGER DEFAULT 4,
  status TEXT DEFAULT 'livre' CHECK (status IN ('livre', 'ocupada', 'reservada')),
  criado_em TIMESTAMP DEFAULT NOW(),
  atualizado_em TIMESTAMP DEFAULT NOW()
);

-- SEQUENCE para numero da comanda
CREATE SEQUENCE IF NOT EXISTS public.comandas_numero_seq START 1;

-- TABELA: comandas
CREATE TABLE public.comandas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero INTEGER UNIQUE NOT NULL DEFAULT nextval('public.comandas_numero_seq'),
  mesa_id UUID REFERENCES public.mesas(id),
  data_abertura TIMESTAMP DEFAULT NOW(),
  data_fechamento TIMESTAMP,
  status TEXT DEFAULT 'aberta' CHECK (status IN ('aberta', 'fechada')),
  total DECIMAL(10, 2) DEFAULT 0,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- TABELA: produtos
CREATE TABLE public.produtos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  preco DECIMAL(10, 2) NOT NULL,
  categoria TEXT,
  ativo BOOLEAN DEFAULT true,
  imagem TEXT,
  criado_em TIMESTAMP DEFAULT NOW()
);

-- TABELA: pedidos
CREATE TABLE public.pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comanda_id UUID REFERENCES public.comandas(id) ON DELETE CASCADE,
  garcom_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'pronto', 'entregue', 'cancelado')),
  criado_em TIMESTAMP DEFAULT NOW()
);

-- TABELA: itens_pedido
CREATE TABLE public.itens_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID REFERENCES public.pedidos(id) ON DELETE CASCADE,
  produto_id UUID REFERENCES public.produtos(id),
  quantidade INTEGER NOT NULL DEFAULT 1,
  preco_unitario DECIMAL(10, 2) NOT NULL,
  observacoes TEXT,
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'pronto', 'entregue')),
  criado_em TIMESTAMP DEFAULT NOW()
);

-- TABELA: pagamentos
CREATE TABLE public.pagamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comanda_id UUID REFERENCES public.comandas(id) ON DELETE CASCADE,
  valor_total DECIMAL(10, 2) NOT NULL,
  forma_pagamento TEXT NOT NULL CHECK (forma_pagamento IN ('dinheiro', 'credito', 'debito', 'pix', 'outra')),
  caixa_id UUID REFERENCES auth.users(id),
  data_pagamento TIMESTAMP DEFAULT NOW(),
  criado_em TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- TRIGGER: cria profile ao registrar usuário
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, email, tipo)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', SPLIT_PART(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'tipo', 'garcom')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- TRIGGER: atualiza total da comanda quando itens mudam
-- ==========================================
CREATE OR REPLACE FUNCTION public.atualizar_total_comanda()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_comanda_id UUID;
  v_total DECIMAL(10,2);
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT comanda_id INTO v_comanda_id FROM public.pedidos WHERE id = OLD.pedido_id;
  ELSE
    SELECT comanda_id INTO v_comanda_id FROM public.pedidos WHERE id = NEW.pedido_id;
  END IF;

  IF v_comanda_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT COALESCE(SUM(ip.preco_unitario * ip.quantidade), 0)
  INTO v_total
  FROM public.itens_pedido ip
  JOIN public.pedidos p ON ip.pedido_id = p.id
  WHERE p.comanda_id = v_comanda_id;

  UPDATE public.comandas SET total = v_total WHERE id = v_comanda_id;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_atualizar_total_comanda ON public.itens_pedido;
CREATE TRIGGER trigger_atualizar_total_comanda
AFTER INSERT OR UPDATE OR DELETE ON public.itens_pedido
FOR EACH ROW EXECUTE FUNCTION public.atualizar_total_comanda();

-- ==========================================
-- TRIGGER: atualiza status da mesa conforme comandas
-- ==========================================
CREATE OR REPLACE FUNCTION public.sync_mesa_status()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_mesa_id UUID;
  v_abertas INTEGER;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_mesa_id := OLD.mesa_id;
  ELSE
    v_mesa_id := NEW.mesa_id;
  END IF;

  SELECT COUNT(*) INTO v_abertas
  FROM public.comandas
  WHERE mesa_id = v_mesa_id AND status = 'aberta';

  UPDATE public.mesas
  SET status = CASE WHEN v_abertas > 0 THEN 'ocupada' ELSE 'livre' END,
      atualizado_em = NOW()
  WHERE id = v_mesa_id;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_sync_mesa_status ON public.comandas;
CREATE TRIGGER trigger_sync_mesa_status
AFTER INSERT OR UPDATE OF status OR DELETE ON public.comandas
FOR EACH ROW EXECUTE FUNCTION public.sync_mesa_status();

-- ==========================================
-- ÍNDICES
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_mesas_numero ON public.mesas(numero);
CREATE INDEX IF NOT EXISTS idx_comandas_mesa_id ON public.comandas(mesa_id);
CREATE INDEX IF NOT EXISTS idx_comandas_numero ON public.comandas(numero);
CREATE INDEX IF NOT EXISTS idx_pedidos_comanda_id ON public.pedidos(comanda_id);
CREATE INDEX IF NOT EXISTS idx_itens_pedido_pedido_id ON public.itens_pedido(pedido_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_comanda_id ON public.pagamentos(comanda_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_data ON public.pagamentos(data_pagamento);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comandas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Profiles readable by authenticated" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Profiles writable by owner" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Profiles insertable by authenticated" ON public.profiles
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Políticas para mesas
CREATE POLICY "Mesas readable by authenticated" ON public.mesas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Mesas writable by authenticated" ON public.mesas
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Mesas insertable by authenticated" ON public.mesas
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Políticas para comandas
CREATE POLICY "Comandas readable by authenticated" ON public.comandas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Comandas insertable by authenticated" ON public.comandas
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Comandas updatable by authenticated" ON public.comandas
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Políticas para produtos
CREATE POLICY "Produtos readable by all" ON public.produtos
  FOR SELECT USING (true);

-- Políticas para pedidos
CREATE POLICY "Pedidos readable by authenticated" ON public.pedidos
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Pedidos insertable by authenticated" ON public.pedidos
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Pedidos updatable by authenticated" ON public.pedidos
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Políticas para itens_pedido
CREATE POLICY "Itens pedido readable by authenticated" ON public.itens_pedido
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Itens pedido insertable by authenticated" ON public.itens_pedido
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Itens pedido updatable by authenticated" ON public.itens_pedido
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Políticas para pagamentos
CREATE POLICY "Pagamentos readable by authenticated" ON public.pagamentos
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Pagamentos insertable by authenticated" ON public.pagamentos
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ==========================================
-- REALTIME
-- ==========================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.mesas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.comandas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pedidos;
ALTER PUBLICATION supabase_realtime ADD TABLE public.itens_pedido;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pagamentos;

-- ==========================================
-- DADOS INICIAIS
-- ==========================================

-- 35 Mesas
INSERT INTO public.mesas (numero, status)
SELECT g, 'livre'
FROM generate_series(1, 35) g
ON CONFLICT (numero) DO NOTHING;

-- Produtos
INSERT INTO public.produtos (nome, preco, categoria) VALUES
  ('Cerveja Lata 350ml',  8.00,  'Bebidas'),
  ('Cerveja Long Neck',   10.00, 'Bebidas'),
  ('Chopp 300ml',         9.00,  'Bebidas'),
  ('Água Mineral',        4.00,  'Bebidas'),
  ('Refrigerante Lata',   6.00,  'Bebidas'),
  ('Suco Natural',        8.00,  'Bebidas'),
  ('Caipirinha',          18.00, 'Drinks'),
  ('Espetinho de Carne',  12.00, 'Comida'),
  ('Espetinho de Frango', 10.00, 'Comida'),
  ('Porção de Batata',    25.00, 'Comida'),
  ('Porção de Frango',    35.00, 'Comida'),
  ('Pastel',              8.00,  'Comida')
ON CONFLICT DO NOTHING;

-- ==========================================
-- MIGRAÇÃO: rode apenas se o banco já existe
-- (não precisa rodar se executou o script completo acima)
-- ==========================================
/*
-- Adicionar tabela pagamentos em banco existente:
CREATE TABLE IF NOT EXISTS public.pagamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comanda_id UUID REFERENCES public.comandas(id) ON DELETE CASCADE,
  valor_total DECIMAL(10, 2) NOT NULL,
  forma_pagamento TEXT NOT NULL CHECK (forma_pagamento IN ('dinheiro', 'credito', 'debito', 'pix', 'outra')),
  caixa_id UUID REFERENCES auth.users(id),
  data_pagamento TIMESTAMP DEFAULT NOW(),
  criado_em TIMESTAMP DEFAULT NOW()
);
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pagamentos readable by authenticated" ON public.pagamentos FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Pagamentos insertable by authenticated" ON public.pagamentos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
ALTER PUBLICATION supabase_realtime ADD TABLE public.pagamentos;

-- Trigger: atualizar total da comanda
-- (copie a função atualizar_total_comanda e trigger_atualizar_total_comanda acima)

-- Trigger: sincronizar status da mesa
-- (copie a função sync_mesa_status e trigger_sync_mesa_status acima)
*/

-- ==========================================
-- PRÓXIMOS PASSOS:
-- 1) Authentication > Providers: habilite Email
-- 2) Authentication > Users: crie os usuários
--      admin@arena.com   / admin123
--      caixa@arena.com   / caixa123
--      garcom1@arena.com / garcom123
-- 3) Rode o SQL abaixo para definir os tipos:
--
-- UPDATE public.profiles SET tipo = 'admin'  WHERE email = 'admin@arena.com';
-- UPDATE public.profiles SET tipo = 'caixa'  WHERE email = 'caixa@arena.com';
-- UPDATE public.profiles SET tipo = 'garcom' WHERE email LIKE 'garcom%@arena.com';
-- ==========================================
