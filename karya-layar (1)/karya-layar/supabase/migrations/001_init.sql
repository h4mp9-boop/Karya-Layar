-- =====================================================================
-- Karya Layar — initial schema
-- Run in Supabase SQL Editor (or `supabase db push`).
-- =====================================================================
create extension if not exists "pgcrypto";

-- ---------- Profiles & roles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'customer' check (role in ('admin','customer')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email, 'customer');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- Categories (parent_id lets admins nest, e.g. Website UI > Landing Page) ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete set null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Products ----------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  short_description text not null default '',
  description text not null default '',
  features text[] not null default '{}',
  included_files text[] not null default '{}',
  compatibility text not null default '',
  license text not null default '',
  price integer not null check (price >= 0),            -- IDR, set independently per product
  original_price integer check (original_price is null or original_price >= 0),
  status text not null default 'draft' check (status in ('draft','published')),
  thumbnail_path text,
  video_path text,
  live_preview_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (status, created_at desc);
create index on public.products (category_id);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  path text not null,
  sort_order int not null default 0
);

-- kind: main | additional | documentation | preview_pdf
-- main/additional/documentation live in the PRIVATE bucket; preview_pdf lives in the public media bucket.
create table public.product_files (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  kind text not null check (kind in ('main','additional','documentation','preview_pdf')),
  path text not null,
  file_name text not null,
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);
create index on public.product_files (product_id);

-- ---------- Orders ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled')),
  total integer not null check (total >= 0),
  payment_provider text not null default 'midtrans',
  midtrans_order_id text unique,
  snap_token text,
  redirect_url text,
  payment_type text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.orders (user_id, created_at desc);
create index on public.orders (status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,   -- snapshot at purchase time
  price integer not null        -- snapshot at purchase time
);
create index on public.order_items (order_id);
create index on public.order_items (product_id);

-- ---------- Site settings (contact info etc., editable in admin) ----------
create table public.site_settings (
  key text primary key,
  value text not null default ''
);
insert into public.site_settings (key, value) values
  ('whatsapp', '6281234567890'),
  ('email', 'halo@karyalayar.id'),
  ('instagram', 'https://instagram.com/karyalayar'),
  ('behance', 'https://behance.net/karyalayar'),
  ('dribbble', 'https://dribbble.com/karyalayar')
on conflict do nothing;

-- ---------- Does this user own this product? (paid order) ----------
create or replace function public.owns_product(pid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.product_id = pid and o.user_id = auth.uid() and o.status = 'paid'
  );
$$;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.product_files  enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.site_settings  enable row level security;

-- profiles: read own (admins read all). Users may update ONLY full_name (column grant below).
create policy "profiles read own/admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles update own"     on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (full_name) on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated, anon;

-- categories: public read, admin write
create policy "categories read"  on public.categories for select using (true);
create policy "categories admin" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- products: public sees published only; admin sees/writes all
create policy "products read published" on public.products for select using (status = 'published' or public.is_admin());
create policy "products admin write"    on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "images read" on public.product_images for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.is_admin()))
);
create policy "images admin" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

-- product_files metadata: buyers + admins only. Preview PDFs are visible for published products.
create policy "files read entitled" on public.product_files for select using (
  public.is_admin() or public.owns_product(product_id)
  or (kind = 'preview_pdf' and exists (select 1 from public.products p where p.id = product_id and p.status = 'published'))
);
create policy "files admin" on public.product_files for all using (public.is_admin()) with check (public.is_admin());

-- orders: customers read their own. NO client-side insert/update — only the server (service role) writes orders.
create policy "orders read own/admin" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "order_items read own/admin" on public.order_items for select using (
  public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);

-- settings: public read, admin write
create policy "settings read"  on public.site_settings for select using (true);
create policy "settings admin" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- Storage
-- product-media : PUBLIC  (thumbnails, previews, video, preview PDF)
-- product-files : PRIVATE (paid templates; served only via short-lived signed URLs from the server)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('product-media', 'product-media', true, 104857600)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit)
values ('product-files', 'product-files', false, 524288000)
on conflict (id) do nothing;

create policy "media public read" on storage.objects for select using (bucket_id = 'product-media');
create policy "media admin write" on storage.objects for insert with check (bucket_id = 'product-media' and public.is_admin());
create policy "media admin update" on storage.objects for update using (bucket_id = 'product-media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'product-media' and public.is_admin());

-- No SELECT policy on product-files => nobody can read it with the anon/user key.
create policy "files admin write"  on storage.objects for insert with check (bucket_id = 'product-files' and public.is_admin());
create policy "files admin update" on storage.objects for update using (bucket_id = 'product-files' and public.is_admin());
create policy "files admin delete" on storage.objects for delete using (bucket_id = 'product-files' and public.is_admin());

-- =====================================================================
-- Make yourself the first admin AFTER registering through the site:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- =====================================================================

-- ---------- Contact form messages (written by the server only) ----------
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "contact admin read" on public.contact_messages for select using (public.is_admin());
create policy "contact admin delete" on public.contact_messages for delete using (public.is_admin());
