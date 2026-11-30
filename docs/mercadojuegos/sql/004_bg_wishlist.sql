-- Sprint 5: Tabla de Wishlist (juegos buscados por usuarios)
create or replace function public.set_bg_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.bg_wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.bg_profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 120),
  edition_notes text check (edition_notes is null or char_length(edition_notes) <= 200),
  desired_operation text not null default 'any'
    check (desired_operation in ('buy', 'trade', 'any')),
  max_price_mxn integer check (max_price_mxn is null or max_price_mxn > 0),
  notes text check (notes is null or char_length(notes) <= 400),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índices para consultas por usuario, estado activo y fecha
create index if not exists idx_bg_wishlist_items_user_id
  on public.bg_wishlist_items(user_id);

create index if not exists idx_bg_wishlist_items_active_created
  on public.bg_wishlist_items(is_active, created_at desc);

-- Trigger de updated_at
drop trigger if exists trg_bg_wishlist_items_updated_at on public.bg_wishlist_items;

create trigger trg_bg_wishlist_items_updated_at
  before update on public.bg_wishlist_items
  for each row
  execute function public.set_bg_updated_at();

-- Habilitar Row Level Security
alter table public.bg_wishlist_items enable row level security;

-- Lectura de deseos activos (permite cruce y radar comunitario) o propios
drop policy if exists "bg_wishlist_select_active_or_own" on public.bg_wishlist_items;
create policy "bg_wishlist_select_active_or_own"
  on public.bg_wishlist_items
  for select
  using (is_active = true or auth.uid() = user_id);

-- Solo el usuario autenticado puede crear sus propios deseos
drop policy if exists "bg_wishlist_insert_own" on public.bg_wishlist_items;
create policy "bg_wishlist_insert_own"
  on public.bg_wishlist_items
  for insert
  with check (auth.uid() = user_id);

-- Solo el dueño puede editar sus propios deseos
drop policy if exists "bg_wishlist_update_own" on public.bg_wishlist_items;
create policy "bg_wishlist_update_own"
  on public.bg_wishlist_items
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Solo el dueño puede eliminar sus propios deseos
drop policy if exists "bg_wishlist_delete_own" on public.bg_wishlist_items;
create policy "bg_wishlist_delete_own"
  on public.bg_wishlist_items
  for delete
  using (auth.uid() = user_id);