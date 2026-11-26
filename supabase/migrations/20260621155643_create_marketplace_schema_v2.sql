-- ============================================================
-- MARKETPLACE PIÈCES AUTO — Schéma complet
-- ============================================================
create extension if not exists "pgcrypto";

create type user_role as enum ('buyer', 'seller', 'admin');
create type seller_status as enum ('pending', 'approved', 'rejected');
create type part_condition as enum ('bon', 'correct', 'pour_pieces');
create type order_status as enum ('pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded');
create type body_type as enum ('berline', 'break', 'suv', 'coupé', 'cabriolet', 'monospace', 'utilitaire', 'citadine');
create type item_ship_status as enum ('pending', 'preparing', 'shipped', 'delivered', 'returned');

-- USERS
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role user_role not null default 'buyer',
  nom text, prenom text, telephone text, avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.users enable row level security;
create policy "users_select_self" on public.users for select to authenticated using (auth.uid() = id or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));
create policy "users_insert_self" on public.users for insert to authenticated with check (auth.uid() = id);
create policy "users_update_self" on public.users for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "users_delete_self" on public.users for delete to authenticated using (auth.uid() = id);

-- SELLERS
create table public.sellers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  nom_entreprise text not null, siret text, adresse text, ville text, code_postal text,
  pays text default 'France', telephone_pro text, logo_url text,
  stripe_account_id text, stripe_account_status text default 'pending',
  statut seller_status not null default 'pending',
  note_moyenne numeric(2,1) default 0, nb_avis integer default 0,
  created_at timestamptz not null default now()
);
alter table public.sellers enable row level security;
create policy "sellers_select_public" on public.sellers for select to authenticated using (true);
create policy "sellers_insert_own" on public.sellers for insert to authenticated with check (auth.uid() = user_id);
create policy "sellers_update_own" on public.sellers for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- BRANDS
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  nom text not null unique, slug text not null unique,
  logo_url text, pays text, populaire boolean default false,
  created_at timestamptz not null default now()
);
alter table public.brands enable row level security;
create policy "brands_select_public" on public.brands for select to anon, authenticated using (true);

-- VEHICLES
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  modele text not null, motorisation text,
  annee_debut integer, annee_fin integer,
  type_carrosserie body_type, slug text not null, energie text,
  created_at timestamptz not null default now()
);
alter table public.vehicles enable row level security;
create policy "vehicles_select_public" on public.vehicles for select to anon, authenticated using (true);
create unique index vehicles_brand_slug_idx on public.vehicles(brand_id, slug);

-- CATEGORIES
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  nom text not null, slug text not null unique,
  parent_id uuid references public.categories(id) on delete set null,
  icon text, ordre integer default 0,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
create policy "categories_select_public" on public.categories for select to anon, authenticated using (true);

-- PARTS
create table public.parts (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers(id) on delete cascade,
  vehicle_ids uuid[] not null default '{}',
  category_id uuid references public.categories(id) on delete set null,
  titre text not null, description text,
  etat part_condition not null default 'bon',
  reference_oem text,
  prix numeric(10,2) not null check (prix >= 0),
  prix_compare numeric(10,2),
  stock integer not null default 1 check (stock >= 0),
  photos text[] not null default '{}',
  localisation text, ville text,
  garantie_mois integer default 0, vues integer default 0,
  slug text not null, statut text default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.parts enable row level security;
create policy "parts_select_public" on public.parts for select to anon, authenticated using (true);
create policy "parts_insert_own" on public.parts for insert to authenticated with check (exists(select 1 from public.sellers s where s.user_id = auth.uid() and s.id = seller_id));
create policy "parts_update_own" on public.parts for update to authenticated using (exists(select 1 from public.sellers s where s.user_id = auth.uid() and s.id = seller_id)) with check (exists(select 1 from public.sellers s where s.user_id = auth.uid() and s.id = seller_id));
create policy "parts_delete_own" on public.parts for delete to authenticated using (exists(select 1 from public.sellers s where s.user_id = auth.uid() and s.id = seller_id));
create index parts_category_idx on public.parts(category_id);
create index parts_seller_idx on public.parts(seller_id);
create index parts_prix_idx on public.parts(prix);
create index parts_etat_idx on public.parts(etat);
create index parts_ville_idx on public.parts(ville);
create index parts_slug_idx on public.parts(slug);
create index parts_created_idx on public.parts(created_at desc);
create index parts_vehicle_gin on public.parts using gin (vehicle_ids);

-- ORDERS (sans policy qui référence order_items)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.users(id) on delete cascade,
  statut order_status not null default 'pending',
  total numeric(10,2) not null default 0,
  frais_livraison numeric(10,2) default 0,
  stripe_payment_intent_id text,
  adresse_livraison jsonb,
  created_at timestamptz not null default now()
);

-- ORDER_ITEMS (avant policy orders)
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  part_id uuid not null references public.parts(id) on delete restrict,
  seller_id uuid not null references public.sellers(id) on delete cascade,
  quantite integer not null check (quantite > 0),
  prix_unitaire numeric(10,2) not null,
  statut_livraison item_ship_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index order_items_order_idx on public.order_items(order_id);
create index order_items_seller_idx on public.order_items(seller_id);

-- Maintenant active RLS + policies sur orders
alter table public.orders enable row level security;
create policy "orders_select_own" on public.orders for select to authenticated using (
  auth.uid() = buyer_id
  or exists(select 1 from public.order_items oi, public.sellers s where oi.order_id = orders.id and oi.seller_id = s.id and s.user_id = auth.uid())
  or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'admin')
);
create policy "orders_insert_own" on public.orders for insert to authenticated with check (auth.uid() = buyer_id);
create policy "orders_update_own" on public.orders for update to authenticated using (auth.uid() = buyer_id);
create index orders_buyer_idx on public.orders(buyer_id);
create index orders_statut_idx on public.orders(statut);

alter table public.order_items enable row level security;
create policy "oi_select_own" on public.order_items for select to authenticated using (
  exists(select 1 from public.orders o where o.id = order_id and (o.buyer_id = auth.uid() or exists(select 1 from public.users u where u.id = auth.uid() and u.role='admin')))
  or exists(select 1 from public.sellers s where s.id = seller_id and s.user_id = auth.uid())
);
create policy "oi_insert_own" on public.order_items for insert to authenticated with check (exists(select 1 from public.orders o where o.id = order_id and o.buyer_id = auth.uid()));
create policy "oi_update_own_seller" on public.order_items for update to authenticated using (exists(select 1 from public.sellers s where s.id = seller_id and s.user_id = auth.uid()));

-- MESSAGES
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references public.users(id) on delete cascade,
  to_user_id uuid not null references public.users(id) on delete cascade,
  part_id uuid references public.parts(id) on delete cascade,
  contenu text not null, lu boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "msg_select_own" on public.messages for select to authenticated using (auth.uid() = from_user_id or auth.uid() = to_user_id);
create policy "msg_insert_own" on public.messages for insert to authenticated with check (auth.uid() = from_user_id);
create policy "msg_update_own" on public.messages for update to authenticated using (auth.uid() = to_user_id);
create index messages_conv_idx on public.messages(from_user_id, to_user_id, created_at);
create index messages_part_idx on public.messages(part_id);
create index messages_unread_idx on public.messages(to_user_id) where lu = false;

-- WISHLISTS
create table public.wishlists (
  user_id uuid not null references public.users(id) on delete cascade,
  part_id uuid not null references public.parts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, part_id)
);
alter table public.wishlists enable row level security;
create policy "wl_select_own" on public.wishlists for select to authenticated using (auth.uid() = user_id);
create policy "wl_insert_own" on public.wishlists for insert to authenticated with check (auth.uid() = user_id);
create policy "wl_delete_own" on public.wishlists for delete to authenticated using (auth.uid() = user_id);

-- CART_ITEMS
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  part_id uuid not null references public.parts(id) on delete cascade,
  quantite integer not null default 1 check (quantite > 0),
  created_at timestamptz not null default now(),
  unique(user_id, part_id)
);
alter table public.cart_items enable row level security;
create policy "cart_select_own" on public.cart_items for select to authenticated using (auth.uid() = user_id);
create policy "cart_insert_own" on public.cart_items for insert to authenticated with check (auth.uid() = user_id);
create policy "cart_update_own" on public.cart_items for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cart_delete_own" on public.cart_items for delete to authenticated using (auth.uid() = user_id);

-- RETURNS
create table public.returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  buyer_id uuid not null references public.users(id) on delete cascade,
  reason text not null, statut text not null default 'requested',
  created_at timestamptz not null default now()
);
alter table public.returns enable row level security;
create policy "ret_select_own" on public.returns for select to authenticated using (buyer_id = auth.uid() or exists(select 1 from public.users u where u.id = auth.uid() and u.role='admin'));
create policy "ret_insert_own" on public.returns for insert to authenticated with check (buyer_id = auth.uid());

-- TRIGGERS
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, nom, prenom)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nom', null), coalesce(new.raw_user_meta_data->>'prenom', null))
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists parts_set_updated on public.parts;
create trigger parts_set_updated before update on public.parts for each row execute function public.set_updated_at();

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public) values ('parts-photos', 'parts-photos', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('seller-logos', 'seller-logos', true) on conflict (id) do nothing;
create policy "photos_read_public" on storage.objects for select to anon, authenticated using (bucket_id = 'parts-photos');
create policy "photos_insert_seller" on storage.objects for insert to authenticated with check (bucket_id = 'parts-photos' and exists(select 1 from public.sellers s where s.user_id = auth.uid()));
create policy "photos_delete_seller" on storage.objects for delete to authenticated using (bucket_id = 'parts-photos' and exists(select 1 from public.sellers s where s.user_id = auth.uid()));
create policy "logos_read_public" on storage.objects for select to anon, authenticated using (bucket_id = 'seller-logos');
create policy "logos_insert_owner" on storage.objects for insert to authenticated with check (bucket_id = 'seller-logos' and exists(select 1 from public.sellers s where s.user_id = auth.uid()));
