-- =====================================================================
-- ARENA BOLA DA VEZ — SCHEMA COMPLETO (Supabase)
-- Cole TODO este script no SQL Editor do Supabase e execute (Run).
-- Projeto: vduqrpmyxjoqnwwegzqh.supabase.co
-- =====================================================================

-- ---------- EXTENSÕES ----------
create extension if not exists "uuid-ossp";

-- ---------- ENUMS ----------
do $$ begin
  create type public.app_role as enum ('admin', 'garcom', 'caixa');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.mesa_status as enum ('livre', 'ocupada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.comanda_status as enum ('aberta', 'fechada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.forma_pagamento as enum ('dinheiro', 'pix', 'cartao');
exception when duplicate_object then null; end $$;

-- ---------- TABELAS ----------

-- 1) Profiles (vinculado ao auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  email text unique not null,
  created_at timestamptz default now()
);

-- 2) User Roles (NUNCA armazenar role no profile)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  unique (user_id, role)
);

-- 3) Mesas
create table if not exists public.mesas (
  id uuid primary key default gen_random_uuid(),
  numero integer unique not null,
  status mesa_status default 'livre',
  created_at timestamptz default now()
);

-- 4) Comandas
create table if not exists public.comandas (
  id uuid primary key default gen_random_uuid(),
  numero serial,
  mesa_id uuid references public.mesas(id),
  garcom_id uuid references auth.users(id),
  status comanda_status default 'aberta',
  data_abertura timestamptz default now(),
  data_fechamento timestamptz
);

-- 5) Produtos
create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  preco decimal(10,2) not null check (preco >= 0),
  categoria text not null,
  ativo boolean default true,
  created_at timestamptz default now()
);

-- 6) Pedidos
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  comanda_id uuid not null references public.comandas(id) on delete cascade,
  garcom_id uuid references auth.users(id),
  created_at timestamptz default now()
);

-- 7) Itens do Pedido
create table if not exists public.itens_pedido (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos(id) on delete cascade,
  produto_id uuid not null references public.produtos(id),
  quantidade integer not null check (quantidade > 0),
  preco_unitario decimal(10,2) not null
);

-- 8) Pagamentos
create table if not exists public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  comanda_id uuid not null references public.comandas(id),
  valor_total decimal(10,2) not null,
  forma_pagamento forma_pagamento not null,
  caixa_id uuid references auth.users(id),
  data_pagamento timestamptz default now()
);

-- ---------- FUNÇÃO SECURITY DEFINER (evita recursão em RLS) ----------
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

-- ---------- TRIGGER: cria profile ao criar usuário em auth ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- HABILITAR RLS ----------
alter table public.profiles      enable row level security;
alter table public.user_roles    enable row level security;
alter table public.mesas         enable row level security;
alter table public.comandas      enable row level security;
alter table public.produtos      enable row level security;
alter table public.pedidos       enable row level security;
alter table public.itens_pedido  enable row level security;
alter table public.pagamentos    enable row level security;

-- ---------- POLÍTICAS RLS ----------

-- PROFILES: cada usuário lê o próprio; admin lê todos
drop policy if exists "profiles_self_select" on public.profiles;
create policy "profiles_self_select" on public.profiles
  for select to authenticated
  using (auth.uid() = id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update to authenticated
  using (auth.uid() = id);

-- USER_ROLES: usuário vê os próprios; só admin gerencia
drop policy if exists "roles_self_select" on public.user_roles;
create policy "roles_self_select" on public.user_roles
  for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

drop policy if exists "roles_admin_all" on public.user_roles;
create policy "roles_admin_all" on public.user_roles
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- MESAS: todos autenticados leem; garçom/caixa atualizam status; admin gerencia
drop policy if exists "mesas_select_all" on public.mesas;
create policy "mesas_select_all" on public.mesas
  for select to authenticated using (true);

drop policy if exists "mesas_update_staff" on public.mesas;
create policy "mesas_update_staff" on public.mesas
  for update to authenticated
  using (
    public.has_role(auth.uid(), 'garcom') or
    public.has_role(auth.uid(), 'caixa') or
    public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "mesas_admin_all" on public.mesas;
create policy "mesas_admin_all" on public.mesas
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- COMANDAS: leitura geral autenticada; garçom cria; caixa fecha
drop policy if exists "comandas_select_all" on public.comandas;
create policy "comandas_select_all" on public.comandas
  for select to authenticated using (true);

drop policy if exists "comandas_insert_garcom" on public.comandas;
create policy "comandas_insert_garcom" on public.comandas
  for insert to authenticated
  with check (
    public.has_role(auth.uid(), 'garcom') or
    public.has_role(auth.uid(), 'admin')
  );

drop policy if exists "comandas_update_staff" on public.comandas;
create policy "comandas_update_staff" on public.comandas
  for update to authenticated
  using (
    public.has_role(auth.uid(), 'caixa') or
    public.has_role(auth.uid(), 'garcom') or
    public.has_role(auth.uid(), 'admin')
  );

-- PRODUTOS: todos leem; só admin gerencia
drop policy if exists "produtos_select_all" on public.produtos;
create policy "produtos_select_all" on public.produtos
  for select to authenticated using (true);

drop policy if exists "produtos_admin_all" on public.produtos;
create policy "produtos_admin_all" on public.produtos
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- PEDIDOS: leitura geral; garçom cria
drop policy if exists "pedidos_select_all" on public.pedidos;
create policy "pedidos_select_all" on public.pedidos
  for select to authenticated using (true);

drop policy if exists "pedidos_insert_garcom" on public.pedidos;
create policy "pedidos_insert_garcom" on public.pedidos
  for insert to authenticated
  with check (
    public.has_role(auth.uid(), 'garcom') or
    public.has_role(auth.uid(), 'admin')
  );

-- ITENS_PEDIDO: leitura geral; garçom cria
drop policy if exists "itens_select_all" on public.itens_pedido;
create policy "itens_select_all" on public.itens_pedido
  for select to authenticated using (true);

drop policy if exists "itens_insert_garcom" on public.itens_pedido;
create policy "itens_insert_garcom" on public.itens_pedido
  for insert to authenticated
  with check (
    public.has_role(auth.uid(), 'garcom') or
    public.has_role(auth.uid(), 'admin')
  );

-- PAGAMENTOS: leitura geral; só caixa/admin insere
drop policy if exists "pagamentos_select_all" on public.pagamentos;
create policy "pagamentos_select_all" on public.pagamentos
  for select to authenticated using (true);

drop policy if exists "pagamentos_insert_caixa" on public.pagamentos;
create policy "pagamentos_insert_caixa" on public.pagamentos
  for insert to authenticated
  with check (
    public.has_role(auth.uid(), 'caixa') or
    public.has_role(auth.uid(), 'admin')
  );

-- ---------- REALTIME ----------
alter publication supabase_realtime add table public.mesas;
alter publication supabase_realtime add table public.comandas;
alter publication supabase_realtime add table public.pedidos;
alter publication supabase_realtime add table public.itens_pedido;
alter publication supabase_realtime add table public.pagamentos;

-- ---------- DADOS INICIAIS ----------

-- 35 Mesas
insert into public.mesas (numero, status)
select g, 'livre'::mesa_status
from generate_series(1, 35) g
on conflict (numero) do nothing;

-- Produtos exemplo
insert into public.produtos (nome, preco, categoria) values
  ('Cerveja Lata 350ml', 8.00,  'Bebidas'),
  ('Cerveja Long Neck',  10.00, 'Bebidas'),
  ('Chopp 300ml',        9.00,  'Bebidas'),
  ('Água Mineral',       4.00,  'Bebidas'),
  ('Refrigerante Lata',  6.00,  'Bebidas'),
  ('Suco Natural',       8.00,  'Bebidas'),
  ('Caipirinha',         18.00, 'Drinks'),
  ('Espetinho de Carne', 12.00, 'Comida'),
  ('Espetinho de Frango',10.00, 'Comida'),
  ('Porção de Batata',   25.00, 'Comida'),
  ('Porção de Frango',   35.00, 'Comida'),
  ('Pastel',             8.00,  'Comida')
on conflict do nothing;

-- =====================================================================
-- PRÓXIMO PASSO (depois de rodar este SQL):
-- 1) Em Authentication > Providers, deixe Email habilitado.
-- 2) Em Authentication > Users, crie 5 usuários:
--      admin@arena.com   (senha: admin123)
--      caixa@arena.com   (senha: caixa123)
--      garcom1@arena.com (senha: garcom123)
--      garcom2@arena.com (senha: garcom123)
--      garcom3@arena.com (senha: garcom123)
-- 3) Depois rode o SQL abaixo para atribuir os papéis:
--
-- insert into public.user_roles (user_id, role)
-- select id, 'admin'::app_role  from auth.users where email = 'admin@arena.com'
-- union all
-- select id, 'caixa'::app_role  from auth.users where email = 'caixa@arena.com'
-- union all
-- select id, 'garcom'::app_role from auth.users where email in
--   ('garcom1@arena.com','garcom2@arena.com','garcom3@arena.com')
-- on conflict do nothing;
-- =====================================================================
