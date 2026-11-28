-- 1. Crear tabla bg_listings
create table if not exists public.bg_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.bg_profiles(id) on delete cascade,
  title text not null,
  edition_notes text,
  operation_type text not null check (operation_type in ('sale', 'trade', 'sale_or_trade')),
  price_mxn integer check (price_mxn is null or price_mxn >= 0),
  trade_wishlist_notes text,
  condition text not null check (condition in ('new', 'like_new', 'good', 'used_with_details', 'incomplete')),
  availability_status text not null default 'available' check (
    availability_status in ('available', 'negotiating', 'reserved', 'sold', 'traded', 'paused')
  ),
  borough text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Regla de integridad: si involucra venta, debe tener precio; si es solo cambio, price_mxn debe ser null
  constraint bg_listings_price_operation_check check (
    (operation_type = 'trade' and price_mxn is null)
    or (operation_type in ('sale', 'sale_or_trade') and price_mxn is not null and price_mxn > 0)
  )
);

-- 2. Índices para acelerar listado público y consultas por vendedor/alcaldía
create index if not exists idx_bg_listings_seller_id on public.bg_listings(seller_id);
create index if not exists idx_bg_listings_status_created on public.bg_listings(availability_status, created_at desc);
create index if not exists idx_bg_listings_borough on public.bg_listings(borough);

-- 3. Trigger para actualizar updated_at automáticamente
create or replace function public.handle_bg_listings_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_bg_listings_updated on public.bg_listings;
create trigger on_bg_listings_updated
  before update on public.bg_listings
  for each row
  execute function public.handle_bg_listings_updated_at();

-- 4. Habilitar Row Level Security (RLS)
alter table public.bg_listings enable row level security;

-- 5. Políticas RLS
-- Lectura pública (anon y authenticated) para publicaciones activas/visibles en catálogo;
-- el dueño siempre puede ver todas sus propias publicaciones (incluyendo pausadas o vendidas).
create policy "bg_listings_select_public_or_own"
  on public.bg_listings
  for select
  to anon, authenticated
  using (
    availability_status in ('available', 'negotiating', 'reserved', 'sold', 'traded')
    or auth.uid() = seller_id
  );

-- Permitir a usuarios autenticados crear publicaciones únicamente a su propio nombre
create policy "bg_listings_insert_own"
  on public.bg_listings
  for insert
  to authenticated
  with check (auth.uid() = seller_id);

-- Permitir al dueño actualizar únicamente sus propias publicaciones
create policy "bg_listings_update_own"
  on public.bg_listings
  for update
  to authenticated
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

-- Permitir al dueño eliminar únicamente sus propias publicaciones
create policy "bg_listings_delete_own"
  on public.bg_listings
  for delete
  to authenticated
  using (auth.uid() = seller_id);

-- Liga entre la tabla de perfil y la tabla de publicaciones: un perfil puede tener muchas publicaciones, pero cada publicación pertenece a un único perfil.
  create policy "bg_profiles_select_public"
  on public.bg_profiles
  for select
  to anon
  using (true);