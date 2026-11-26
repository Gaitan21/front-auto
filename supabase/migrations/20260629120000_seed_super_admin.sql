-- ============================================================
-- Seed super admin Autori-Cambi
-- ============================================================

-- Super admin fixe pour accès backoffice
-- Email : admin@autopieces.local
-- Mot de passe : Admin123!
-- UUID : aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa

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

insert into public.users (id, email, role, nom, prenom, telephone, created_at)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'admin@autopieces.local',
  'admin',
  'Admin',
  'Super',
  '0600000000',
  now()
)
on conflict (id) do nothing;
