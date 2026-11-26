-- Seed démo : vendeur + pièces
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-0000-0000-000000000000',
  'a1111111-1111-1111-1111-111111111111',
  'authenticated', 'authenticated', 'demo-seller@autopieces.local',
  '', now(), now(), now(),
  '{"provider":"email","providers":["email"]}',
  '{"prenom":"Démo","nom":"Vendeur"}'
)
on conflict (id) do nothing;

insert into public.users (id, email, role, nom, prenom, telephone)
values ('a1111111-1111-1111-1111-111111111111', 'demo-seller@autopieces.local', 'seller', 'Casse Auto', 'Démo', '0600000000')
on conflict (id) do nothing;

insert into public.sellers (id, user_id, nom_entreprise, siret, adresse, ville, code_postal, telephone_pro, statut, note_moyenne, nb_avis)
values
  ('d0000000-0000-0000-0000-000000000001', 'a1111111-1111-1111-1111-111111111111', 'Casse du Lyonnais', '12345678900012', '15 rue de l''Industrie', 'Lyon', '69007', '0478000001', 'approved', 4.7, 124),
  ('d0000000-0000-0000-0000-000000000002', 'a1111111-1111-1111-1111-111111111111', 'Auto Pièces Paris', '98765432100009', '28 av. de la République', 'Paris', '75011', '0142000002', 'approved', 4.9, 358),
  ('d0000000-0000-0000-0000-000000000003', 'a1111111-1111-1111-1111-111111111111', 'Brezé Parts Bordeaux', '55544433300011', '4 zone Montesquieu', 'Mérignac', '33700', '0556000003', 'approved', 4.5, 67)
on conflict (id) do nothing;

insert into public.parts (seller_id, vehicle_ids, category_id, titre, description, etat, reference_oem, prix, prix_compare, stock, photos, ville, localisation, garantie_mois, vues, slug, statut)
select
  s.seller_id::uuid,
  ARRAY[]::uuid[],
  c.id,
  s.titre,
  s.description,
  s.etat::public.part_condition,
  s.reference_oem,
  s.prix::numeric,
  s.prix_compare::numeric,
  s.stock::integer,
  s.photos::text[],
  s.ville,
  s.localisation,
  s.garantie_mois::integer,
  s.vues::integer,
  s.slug,
  'published'
from (values
  ('d0000000-0000-0000-0000-000000000001', 'moteur', 'Moteur complet 1.6 HDi 110cv', 'Moteur 1.6 HDi 110cv issu d''une Peugeot 308 I. 145 000 km. Garanti 3 mois.', 'bon', '8200123456', '850.00', '1100.00', '1', ARRAY['https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&w=800'], 'Lyon', '69', '3', '152', 'moteur-16-hdi-110'),
  ('d0000000-0000-0000-0000-000000000002', 'boite-de-vitesses', 'Boîte de vitesses manuelle 6 vitesses', 'Boîte BVM6 pour Renault Mégane III 1.5 dCi 110.', 'bon', '8200456789', '420.00', NULL::text, '1', ARRAY['https://images.pexels.com/photos/4116224/pexels-photo-4116224.jpeg?auto=compress&w=800'], 'Paris', '75', '2', '87', 'boite-vitesses-bvm6'),
  ('d0000000-0000-0000-0000-000000000003', 'eclairage', 'Phare avant gauche — VW Golf VI', 'Phare AVD xenon Golf VI. État correct.', 'correct', '5K0941005', '95.00', '130.00', '2', ARRAY['https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&w=800'], 'Mérignac', '33', '1', '234', 'phare-av-g-golf-vi'),
  ('d0000000-0000-0000-0000-000000000001', 'freinage', 'Étrier de frein avant droit', 'Étrier AVD pour BMW Série 3 E90. Refait.', 'bon', '34116789876', '75.00', NULL::text, '1', ARRAY['https://images.pexels.com/photos/4480505/pexels-photo-4480505.jpeg?auto=compress&w=800'], 'Lyon', '69', '2', '198', 'etrier-frein-av-d-e90'),
  ('d0000000-0000-0000-0000-000000000002', 'moteur', 'Turbo compresseur 2.0 TDI 140', 'Turbo pour Audi A4 / Passat 2.0 TDI 140cv.', 'bon', '03G145702', '290.00', '380.00', '1', ARRAY['https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&w=800'], 'Paris', '75', '6', '412', 'turbo-20-tdi-140'),
  ('d0000000-0000-0000-0000-000000000003', 'suspension', 'Paire d''amortisseurs arrière', 'Paire amortisseurs AR Peugeot 207.', 'bon', '5150R4', '65.00', '90.00', '2', ARRAY['https://images.pexels.com/photos/4480505/pexels-photo-4480505.jpeg?auto=compress&w=800'], 'Mérignac', '33', '3', '67', 'amortisseurs-ar-207'),
  ('d0000000-0000-0000-0000-000000000001', 'transmission', 'Kit embrayage complet 1.9 dCi', 'Kit embrayage Renault Mégane II 1.9 dCi.', 'bon', '8200345678', '180.00', '240.00', '1', ARRAY['https://images.pexels.com/photos/4489126/pexels-photo-4489126.jpeg?auto=compress&w=800'], 'Lyon', '69', '2', '91', 'kit-embrayage-19dci'),
  ('d0000000-0000-0000-0000-000000000002', 'carrosserie', 'Portière avant droite — Citroën C4 I', 'Portière AVD Citroën C4 I.', 'correct', '9150C4', '120.00', NULL::text, '1', ARRAY['https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&w=800'], 'Paris', '75', '0', '145', 'portiere-avd-c4-i'),
  ('d0000000-0000-0000-0000-000000000003', 'electricite', 'Alternateur 120A — VW Golf V', 'Alternateur 120A Golf V.', 'bon', '03C903023', '95.00', '140.00', '1', ARRAY['https://images.pexels.com/photos/4489126/pexels-photo-4489126.jpeg?auto=compress&w=800'], 'Mérignac', '33', '3', '178', 'alternateur-120a-golf-v'),
  ('d0000000-0000-0000-0000-000000000001', 'refroidissement', 'Radiateur moteur — Peugeot 407', 'Radiateur 407 2.0 HDi.', 'bon', '1338V5', '70.00', NULL::text, '1', ARRAY['https://images.pexels.com/photos/4480505/pexels-photo-4480505.jpeg?auto=compress&w=800'], 'Lyon', '69', '2', '56', 'radiateur-407-20hdi'),
  ('d0000000-0000-0000-0000-000000000002', 'moteur', 'Pompe haute pression — pour pièces', 'Pompe HP 1.6 HDi à réviser.', 'pour_pieces', '1920PK', '45.00', NULL::text, '1', ARRAY['https://images.pexels.com/photos/3807385/pexels-photo-3807385.jpeg?auto=compress&w=800'], 'Paris', '75', '0', '23', 'pompe-hp-pour-pieces'),
  ('d0000000-0000-0000-0000-000000000003', 'electricite', 'Compresseur climatisation', 'Compresseur AC Dacia Duster.', 'bon', '8200CLI', '130.00', '175.00', '1', ARRAY['https://images.pexels.com/photos/4489126/pexels-photo-4489126.jpeg?auto=compress&w=800'], 'Mérignac', '33', '1', '89', 'compresseur-clim-duster')
) as s(seller_id, category_slug, titre, description, etat, reference_oem, prix, prix_compare, stock, photos, ville, localisation, garantie_mois, vues, slug)
join public.categories c on c.slug = s.category_slug
on conflict do nothing;
