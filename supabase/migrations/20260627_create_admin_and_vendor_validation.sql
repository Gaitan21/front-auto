-- ============================================================
-- ADMIN & VENDOR VALIDATION SYSTEM
-- Crée un super admin et un vendeur de test en attente
-- ============================================================

-- UUID fixés pour utilisation cohérente
-- Admin: aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa
-- Test Vendor: bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb
-- Test Seller: cccccccc-cccc-cccc-cccc-cccccccccccc

-- ===== SUPER ADMIN =====
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'authenticated', 'authenticated',
  'admin@autopieces.local',
  crypt('Admin123!', gen_salt('bf')),
  now(), now(), now(),
  '{"provider":"email","providers":["email"]}',
  '{"prenom":"Super","nom":"Admin"}'
)
on conflict (id) do nothing;

insert into public.users (id, email, role, nom, prenom, telephone)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'admin@autopieces.local', 'admin', 'Admin', 'Super', '0600000000')
on conflict (id) do nothing;

-- ===== TEST VENDOR (en attente d'approbation) =====
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'authenticated', 'authenticated',
  'vendor@autopieces.local',
  crypt('Vendor123!', gen_salt('bf')),
  now(), now(), now(),
  '{"provider":"email","providers":["email"]}',
  '{"prenom":"Vendeur","nom":"Test"}'
)
on conflict (id) do nothing;

insert into public.users (id, email, role, nom, prenom, telephone)
values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'vendor@autopieces.local', 'seller', 'Test', 'Vendeur', '0612345678')
on conflict (id) do nothing;

-- Profil vendeur en attente d'approbation
insert into public.sellers (id, user_id, nom_entreprise, siret, adresse, ville, code_postal, telephone_pro, statut)
values (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'Auto Pièces Test',
  '99999999999999',
  '123 Rue de Test',
  'Paris',
  '75001',
  '0600000000',
  'pending'
)
on conflict (id) do nothing;

-- ===== RLS POLICIES FOR ADMIN VENDOR MANAGEMENT =====

-- Admin peut voir tous les vendeurs
create policy "admin_sellers_select_all" on public.sellers 
for select to authenticated 
using (exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

-- Admin peut approuver/rejeter les vendeurs
create policy "admin_sellers_update_status" on public.sellers 
for update to authenticated 
using (exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'))
with check (exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

-- Les vendeurs en attente ne peuvent lister les pièces que s'ils sont approuvés
-- NOTE: À implémenter côté application pour vérifier le statut avant publication

-- Admin peut voir tous les utilisateurs
create policy "admin_users_select_all" on public.users 
for select to authenticated 
using (exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));
