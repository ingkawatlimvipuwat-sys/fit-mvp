-- Local-only seed. Applied by `supabase start` / `supabase db reset`.
-- Never run against the hosted project.

-- ---------- storage policies for garment-photos ----------
-- The bucket itself is declared in config.toml. Uploads go through the
-- logged-in retailer's client (see lib/garment/photo-upload.ts); deletes on
-- the API path use the service-role client and bypass RLS. Public read is
-- what makes getPublicUrl() work in the browser.

create policy "garment_photos_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'garment-photos');

create policy "garment_photos_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'garment-photos'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy "garment_photos_owner_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'garment-photos'
    and split_part(name, '/', 1) = auth.uid()::text
  );

create policy "garment_photos_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'garment-photos'
    and split_part(name, '/', 1) = auth.uid()::text
  );

-- ---------- demo retailer ----------
-- Sign in at /login with demo@example.com / password123
-- Public shop: /shop/demo
-- Password hashing uses pgcrypto, which ships with local Postgres as
-- extensions.crypt / extensions.gen_salt.

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'demo@example.com',
  extensions.crypt('password123', extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(),
  now(),
  '',
  '',
  '',
  ''
);

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
) values (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  '{"sub":"00000000-0000-0000-0000-000000000001","email":"demo@example.com"}',
  'email',
  now(),
  now(),
  now()
);

insert into public.retailers (id, email, shop_name, shop_slug)
values (
  '00000000-0000-0000-0000-000000000001',
  'demo@example.com',
  'Demo Shop',
  'demo'
);

-- ---------- sample catalogue ----------
-- Matches the current schema: every garment is a product version, with
-- size_label, picks, colours and fabric. Photo files are uploaded separately
-- by `node scripts/local-db.mjs seed-storage` into the garment-photos bucket.
-- IDs are RFC UUIDs so dashboard and fit-check routes that call z.uuid() accept them.
-- Public product: /shop/demo/p/11111111-1111-4111-8111-111111111101

insert into public.products (id, retailer_id, name)
values (
  '11111111-1111-4111-8111-111111111101',
  '00000000-0000-0000-0000-000000000001',
  'เสื้อบาส Demo'
);

insert into public.product_pickers (id, product_id, name, position, value_order)
values (
  '11111111-1111-4111-8111-111111111201',
  '11111111-1111-4111-8111-111111111101',
  'ไซส์',
  0,
  array['S', 'M', 'L']
);

-- Garment chest/waist are circumference, same units as the body size chart.
-- Size M is ~4 cm roomier than the women's M chart row, which lands in good_fit.
insert into public.garments (
  id, retailer_id, product_id, name, category, photo_url, fit_profile,
  size_label, picks, measurements
) values
(
  '11111111-1111-4111-8111-111111111301',
  '00000000-0000-0000-0000-000000000001',
  '11111111-1111-4111-8111-111111111101',
  'เสื้อบาส Demo',
  'top',
  'http://127.0.0.1:54321/storage/v1/object/public/garment-photos/00000000-0000-0000-0000-000000000001/sample-jersey.png',
  'regular',
  'S',
  '{"11111111-1111-4111-8111-111111111201":"S"}'::jsonb,
  '{"shoulder_cm":40,"chest_cm":86,"waist_cm":68,"length_cm":68,"sleeve_cm":22}'::jsonb
),
(
  '11111111-1111-4111-8111-111111111302',
  '00000000-0000-0000-0000-000000000001',
  '11111111-1111-4111-8111-111111111101',
  'เสื้อบาส Demo',
  'top',
  'http://127.0.0.1:54321/storage/v1/object/public/garment-photos/00000000-0000-0000-0000-000000000001/sample-jersey.png',
  'regular',
  'M',
  '{"11111111-1111-4111-8111-111111111201":"M"}'::jsonb,
  '{"shoulder_cm":41,"chest_cm":91,"waist_cm":73,"length_cm":70,"sleeve_cm":23}'::jsonb
),
(
  '11111111-1111-4111-8111-111111111303',
  '00000000-0000-0000-0000-000000000001',
  '11111111-1111-4111-8111-111111111101',
  'เสื้อบาส Demo',
  'top',
  'http://127.0.0.1:54321/storage/v1/object/public/garment-photos/00000000-0000-0000-0000-000000000001/sample-jersey.png',
  'regular',
  'L',
  '{"11111111-1111-4111-8111-111111111201":"L"}'::jsonb,
  '{"shoulder_cm":42,"chest_cm":96,"waist_cm":78,"length_cm":72,"sleeve_cm":24}'::jsonb
);

insert into public.garment_colours (id, garment_id, hex, name) values
  ('11111111-1111-4111-8111-111111111401', '11111111-1111-4111-8111-111111111301', '#1e3a8a', 'กรมท่า'),
  ('11111111-1111-4111-8111-111111111402', '11111111-1111-4111-8111-111111111301', '#f8fafc', 'ขาว'),
  ('11111111-1111-4111-8111-111111111403', '11111111-1111-4111-8111-111111111301', '#dc2626', 'แดง'),
  ('11111111-1111-4111-8111-111111111404', '11111111-1111-4111-8111-111111111302', '#1e3a8a', 'กรมท่า'),
  ('11111111-1111-4111-8111-111111111405', '11111111-1111-4111-8111-111111111302', '#f8fafc', 'ขาว'),
  ('11111111-1111-4111-8111-111111111406', '11111111-1111-4111-8111-111111111302', '#dc2626', 'แดง'),
  ('11111111-1111-4111-8111-111111111407', '11111111-1111-4111-8111-111111111303', '#1e3a8a', 'กรมท่า'),
  ('11111111-1111-4111-8111-111111111408', '11111111-1111-4111-8111-111111111303', '#f8fafc', 'ขาว'),
  ('11111111-1111-4111-8111-111111111409', '11111111-1111-4111-8111-111111111303', '#dc2626', 'แดง');

insert into public.garment_fabric (
  garment_id, finish, thickness, stretch, feel, composition, notes
) values
  ('11111111-1111-4111-8111-111111111301', 'slight_sheen', 'medium', 'some', 'soft', 'โพลีเอสเตอร์ 100%', 'ผ้าตาข่ายระบายอากาศ'),
  ('11111111-1111-4111-8111-111111111302', 'slight_sheen', 'medium', 'some', 'soft', 'โพลีเอสเตอร์ 100%', 'ผ้าตาข่ายระบายอากาศ'),
  ('11111111-1111-4111-8111-111111111303', 'slight_sheen', 'medium', 'some', 'soft', 'โพลีเอสเตอร์ 100%', 'ผ้าตาข่ายระบายอากาศ');
