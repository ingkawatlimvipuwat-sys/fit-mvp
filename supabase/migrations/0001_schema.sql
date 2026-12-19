-- =============================================================
-- Fit MVP schema. One file: the current tables, views, indexes,
-- and row-level security. Local `setup:local` / `db:reset` apply
-- this to an empty database. Do not run it against the hosted
-- project — that database already has this schema.
-- =============================================================

-- ---------- retailers ----------
create table public.retailers (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  shop_name   text not null,
  shop_slug   text not null unique,
  created_at  timestamptz not null default now()
);

alter table public.retailers enable row level security;

create policy "retailers_self_read"
  on public.retailers for select
  using (auth.uid() = id);

create policy "retailers_self_insert"
  on public.retailers for insert
  with check (auth.uid() = id);

create policy "retailers_self_update"
  on public.retailers for update
  using (auth.uid() = id);

-- Public shop directory: the `shops` view is the anon-facing surface over
-- `retailers`. It exposes ONLY (id, shop_name, shop_slug). By default Postgres
-- views run with the owner's privileges, so they bypass `retailers` RLS.
-- This is INTENTIONAL: every registered shop is enumerable to anon.
create view public.shops as
  select id, shop_name, shop_slug from public.retailers;
grant select on public.shops to anon;

-- ---------- fit rules ----------
create table public.fit_rulesets (
  id           uuid primary key default gen_random_uuid(),
  retailer_id  uuid not null references public.retailers(id) on delete cascade,
  name         text not null,
  rule         jsonb not null,
  created_at   timestamptz not null default now()
);

create index fit_rulesets_retailer_id_idx on public.fit_rulesets(retailer_id);

alter table public.fit_rulesets enable row level security;

create policy "fit_rulesets_owner_all"
  on public.fit_rulesets for all
  using (auth.uid() = retailer_id)
  with check (auth.uid() = retailer_id);

-- ---------- catalogue ----------
create table public.folders (
  id          uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers(id) on delete cascade,
  parent_id   uuid references public.folders(id),
  name        text not null check (char_length(name) between 1 and 60),
  created_at  timestamptz not null default now()
);

create table public.products (
  id          uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers(id) on delete cascade,
  folder_id   uuid references public.folders(id) on delete set null,
  name        text not null check (char_length(name) between 1 and 120),
  created_at  timestamptz not null default now()
);
create index products_retailer_id_idx on public.products(retailer_id);

create table public.product_pickers (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 30),
  position    int  not null,
  value_order text[] not null default '{}',
  unique (product_id, position)
);

create table public.tags (
  id          uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 30),
  created_at  timestamptz not null default now()
);
create unique index tags_retailer_lower_name_idx on public.tags(retailer_id, lower(name));

create table public.product_tags (
  product_id uuid not null references public.products(id) on delete cascade,
  tag_id     uuid not null references public.tags(id) on delete cascade,
  primary key (product_id, tag_id)
);

alter table public.folders enable row level security;
create policy "folders_owner_all" on public.folders for all
  using (retailer_id = auth.uid()) with check (retailer_id = auth.uid());

alter table public.products enable row level security;
create policy "products_owner_all" on public.products for all
  using (retailer_id = auth.uid()) with check (retailer_id = auth.uid());

alter table public.tags enable row level security;
create policy "tags_owner_all" on public.tags for all
  using (retailer_id = auth.uid()) with check (retailer_id = auth.uid());

alter table public.product_pickers enable row level security;
create policy "product_pickers_owner_all" on public.product_pickers for all
  using      (exists (select 1 from public.products p where p.id = product_id and p.retailer_id = auth.uid()))
  with check (exists (select 1 from public.products p where p.id = product_id and p.retailer_id = auth.uid()));

alter table public.product_tags enable row level security;
create policy "product_tags_owner_all" on public.product_tags for all
  using      (exists (select 1 from public.products p where p.id = product_id and p.retailer_id = auth.uid()))
  with check (exists (select 1 from public.products p where p.id = product_id and p.retailer_id = auth.uid()));

-- ---------- garments (one row = one product version) ----------
create table public.garments (
  id                     uuid primary key default gen_random_uuid(),
  retailer_id            uuid not null references public.retailers(id) on delete cascade,
  product_id             uuid not null references public.products(id) on delete cascade,
  name                   text not null,
  category               text not null check (category in ('top','bottom','dress')),
  photo_url              text not null,
  true_colour_photo_url  text,
  fit_profile            text not null default 'regular' check (fit_profile in ('regular','slim','relaxed')),
  size_label             text check (size_label in ('XS','S','M','L','XL','XXL','FREE')),
  fit_ruleset_id         uuid references public.fit_rulesets(id) on delete set null,
  fit_rule_override      jsonb,
  measurements           jsonb not null default '{}'::jsonb,
  picks                  jsonb not null default '{}'::jsonb,
  created_at             timestamptz not null default now()
);

create index garments_retailer_id_idx on public.garments(retailer_id);
create index garments_product_id_idx on public.garments(product_id);

alter table public.garments enable row level security;

create policy "garments_owner_all"
  on public.garments for all
  using (auth.uid() = retailer_id)
  with check (auth.uid() = retailer_id);

create policy "garments_public_read"
  on public.garments for select
  to anon
  using (true);

-- ---------- colour & fabric ----------
create table public.garment_colours (
  id          uuid primary key default gen_random_uuid(),
  garment_id  uuid not null references public.garments(id) on delete cascade,
  hex         text not null check (hex ~ '^#[0-9a-fA-F]{6}$'),
  name        text not null check (char_length(name) between 1 and 40),
  created_at  timestamptz not null default now()
);

create index garment_colours_garment_id_idx on public.garment_colours(garment_id);

alter table public.garment_colours enable row level security;

create policy "garment_colours_owner_all"
  on public.garment_colours for all
  using      (exists (select 1 from public.garments g
                      where g.id = garment_id and g.retailer_id = auth.uid()))
  with check (exists (select 1 from public.garments g
                      where g.id = garment_id and g.retailer_id = auth.uid()));

create policy "garment_colours_public_read"
  on public.garment_colours for select to anon using (true);

create table public.garment_fabric (
  garment_id       uuid primary key references public.garments(id) on delete cascade,
  finish           text check (finish in ('matte','slight_sheen','glossy')),
  thickness        text check (thickness in ('thin','medium','thick')),
  stretch          text check (stretch in ('none','some','high')),
  feel             text check (feel in ('soft','crisp','rough')),
  composition      text,
  weight_gsm       integer check (weight_gsm between 1 and 2000),
  construction     text,
  thread_count     integer check (thread_count between 1 and 2000),
  pore_size_mm     numeric(6,3) check (pore_size_mm > 0),
  notes            text,
  fabric_photo_url text,
  updated_at       timestamptz not null default now()
);

alter table public.garment_fabric enable row level security;

create policy "garment_fabric_owner_all"
  on public.garment_fabric for all
  using      (exists (select 1 from public.garments g
                      where g.id = garment_id and g.retailer_id = auth.uid()))
  with check (exists (select 1 from public.garments g
                      where g.id = garment_id and g.retailer_id = auth.uid()));

create policy "garment_fabric_public_read"
  on public.garment_fabric for select to anon using (true);

-- ---------- fit sessions ----------
create table public.fit_sessions (
  id                     uuid primary key default gen_random_uuid(),
  garment_id             uuid not null references public.garments(id) on delete cascade,
  customer_token         text,
  customer_measurements  jsonb not null,
  result                 jsonb not null,
  applied_rule           jsonb,
  created_at             timestamptz not null default now()
);

create index fit_sessions_garment_id_idx on public.fit_sessions(garment_id);
create index fit_sessions_customer_token_idx on public.fit_sessions(customer_token);
create index fit_sessions_created_at_idx on public.fit_sessions(created_at);

alter table public.fit_sessions enable row level security;

create policy "fit_sessions_public_insert"
  on public.fit_sessions for insert
  to anon
  with check (true);

create policy "fit_sessions_retailer_read"
  on public.fit_sessions for select
  using (
    exists (
      select 1 from public.garments g
      where g.id = fit_sessions.garment_id and g.retailer_id = auth.uid()
    )
  );
