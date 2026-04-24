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

-- TABELA: comandas
CREATE TABLE public.comandas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero INTEGER NOT NULL,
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
  destaque BOOLEAN DEFAULT false,
  desconto INTEGER DEFAULT 0,
  adicionais JSONB DEFAULT '[]',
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
  adicionais JSONB DEFAULT '[]',
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'pronto', 'entregue')),
  criado_em TIMESTAMP DEFAULT NOW()
);

-- TABELA: pagamentos
CREATE TABLE public.pagamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
<<<<<<< HEAD
  comanda_id UUID REFERENCES public.comandas(id) ON DELETE CASCADE,
=======
  comanda_id UUID NOT NULL REFERENCES public.comandas(id) ON DELETE CASCADE,
>>>>>>> 2329d7202c69d045a657c51e14b230c4802789e4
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
-- Mesmo número não pode estar aberto duas vezes (cartão físico só pode estar com 1 cliente)
CREATE UNIQUE INDEX IF NOT EXISTS idx_comandas_numero_aberta ON public.comandas(numero) WHERE status = 'aberta';
CREATE INDEX IF NOT EXISTS idx_comandas_status ON public.comandas(status);
CREATE INDEX IF NOT EXISTS idx_pedidos_comanda_id ON public.pedidos(comanda_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_garcom_id ON public.pedidos(garcom_id);
CREATE INDEX IF NOT EXISTS idx_itens_pedido_pedido_id ON public.itens_pedido(pedido_id);
<<<<<<< HEAD
CREATE INDEX IF NOT EXISTS idx_pagamentos_comanda_id ON public.pagamentos(comanda_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_data ON public.pagamentos(data_pagamento);
=======
CREATE INDEX IF NOT EXISTS idx_itens_pedido_produto_id ON public.itens_pedido(produto_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_comanda_id ON public.pagamentos(comanda_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_caixa_id ON public.pagamentos(caixa_id);
>>>>>>> 2329d7202c69d045a657c51e14b230c4802789e4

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
CREATE POLICY "Profiles readable" ON public.profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Profiles updatable" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Profiles insertable" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Políticas para mesas
CREATE POLICY "Mesas readable" ON public.mesas
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Mesas updatable" ON public.mesas
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Mesas insertable" ON public.mesas
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Políticas para comandas
CREATE POLICY "Comandas readable" ON public.comandas
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Comandas insertable" ON public.comandas
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Comandas updatable" ON public.comandas
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Políticas para produtos
CREATE POLICY "Produtos readable" ON public.produtos
  FOR SELECT USING (true);

-- Políticas para pedidos
CREATE POLICY "Pedidos readable" ON public.pedidos
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Pedidos insertable" ON public.pedidos
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Pedidos updatable" ON public.pedidos
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Políticas para itens_pedido
CREATE POLICY "Itens readable" ON public.itens_pedido
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Itens insertable" ON public.itens_pedido
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Itens updatable" ON public.itens_pedido
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Políticas para pagamentos
CREATE POLICY "Pagamentos readable" ON public.pagamentos
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Pagamentos insertable" ON public.pagamentos
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ==========================================
-- TRIGGERS: Atualizar total da comanda
-- ==========================================
CREATE OR REPLACE FUNCTION public.atualizar_total_comanda()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.comandas
  SET total = COALESCE(
    (SELECT SUM(quantidade * preco_unitario) 
     FROM public.itens_pedido 
     WHERE pedido_id IN (
       SELECT id FROM public.pedidos WHERE comanda_id = COALESCE(NEW.pedido_id, OLD.pedido_id)
     )), 
    0
  )
  WHERE id = (
    SELECT comanda_id FROM public.pedidos 
    WHERE id = COALESCE(NEW.pedido_id, OLD.pedido_id)
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trigger_atualizar_total_comanda ON public.itens_pedido;
CREATE TRIGGER trigger_atualizar_total_comanda
  AFTER INSERT OR UPDATE OR DELETE ON public.itens_pedido
  FOR EACH ROW EXECUTE FUNCTION public.atualizar_total_comanda();

-- ==========================================
-- TRIGGERS: Atualizar status da mesa
-- ==========================================
CREATE OR REPLACE FUNCTION public.atualizar_status_mesa()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'aberta' THEN
    UPDATE public.mesas SET status = 'ocupada' WHERE id = NEW.mesa_id;
  ELSIF NEW.status = 'fechada' THEN
    -- Só libera a mesa se não houver mais nenhuma comanda aberta nela
    IF NOT EXISTS (
      SELECT 1 FROM public.comandas
      WHERE mesa_id = NEW.mesa_id AND status = 'aberta' AND id != NEW.id
    ) THEN
      UPDATE public.mesas SET status = 'livre' WHERE id = NEW.mesa_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_atualizar_status_mesa ON public.comandas;
CREATE TRIGGER trigger_atualizar_status_mesa
  AFTER INSERT OR UPDATE ON public.comandas
  FOR EACH ROW EXECUTE FUNCTION public.atualizar_status_mesa();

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
INSERT INTO public.produtos (nome, descricao, preco, categoria, destaque, desconto, adicionais) VALUES
  -- Espetinhos
  ('Espetinho Frango',   'Espetinho de frango grelhado',       28.00, 'Espetinhos', true,  0,
    '[{"id":"e1","nome":"Molho Especial","preco":2.00},{"id":"e2","nome":"Farofa","preco":3.00},{"id":"e3","nome":"Vinagrete","preco":1.50}]'),
  ('Espetinho Bacon',    'Espetinho de bacon crocante',        31.00, 'Espetinhos', true,  0,
    '[{"id":"e1","nome":"Molho Especial","preco":2.00},{"id":"e2","nome":"Farofa","preco":3.00},{"id":"e3","nome":"Vinagrete","preco":1.50}]'),
  ('Espetinho Coração',  'Espetinho de coração de frango',     31.00, 'Espetinhos', false, 0,
    '[{"id":"e1","nome":"Molho Especial","preco":2.00},{"id":"e2","nome":"Farofa","preco":3.00},{"id":"e3","nome":"Vinagrete","preco":1.50}]'),
  ('Espetinho Salada',   'Espetinho de legumes grelhados',     28.00, 'Espetinhos', false, 0,
    '[{"id":"e1","nome":"Molho Especial","preco":2.00},{"id":"e2","nome":"Farofa","preco":3.00},{"id":"e3","nome":"Vinagrete","preco":1.50}]'),
  -- Lanches
  ('Pastel',             'Pastel crocante recheado',           12.00, 'Lanches',    false, 0, '[]'),
  ('Enroladinho',        'Enroladinho de salsicha',             6.00, 'Lanches',    false, 0, '[]'),
  -- Combos
  ('Picadão 2 Pessoas',  'Picadão especial para 2 pessoas',  110.00, 'Combos',     true,  0,
    '[{"id":"p1","nome":"Farofa","preco":0},{"id":"p2","nome":"Vinagrete","preco":0}]'),
  ('Picadão 4 Pessoas',  'Picadão especial para 4 pessoas',  145.00, 'Combos',     false, 0,
    '[{"id":"p1","nome":"Farofa","preco":0},{"id":"p2","nome":"Vinagrete","preco":0}]'),
  -- Bebidas
  ('Água Mineral',       NULL,                                  5.00, 'Bebidas',    false, 0, '[]'),
  ('Refrigerante Lata',  NULL,                                  8.00, 'Bebidas',    false, 0, '[]'),
  ('Suco Natural',       'Feito na hora',                       8.00, 'Bebidas',    false, 0, '[]'),
  ('Gatorade',           NULL,                                 10.00, 'Bebidas',    false, 0, '[]'),
  ('Monster / Red Bull', 'Energético 473ml',                  18.00, 'Bebidas',    false, 0, '[]'),
  -- Cervejas
  ('Long Neck',          'Long neck gelada',                   14.00, 'Cervejas',   false, 0, '[]'),
  ('Chopp',              'Chopp gelado tirado na hora',        12.00, 'Cervejas',   true,  0, '[]'),
  ('Brahma',             'Brahma lata 350ml',                  16.00, 'Cervejas',   false, 0, '[]'),
  ('Original',           'Original lata 350ml',                20.00, 'Cervejas',   false, 0, '[]')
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
