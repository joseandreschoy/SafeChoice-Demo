create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('dermatologist', 'patient');
  end if;

  if not exists (select 1 from pg_type where typname = 'prescription_status') then
    create type public.prescription_status as enum ('saved', 'utilized');
  end if;
end
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null,
  full_name text not null,
  email text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.dermatologist_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  slug text not null unique,
  specialty text not null,
  bio text not null,
  credentials text[] not null default '{}',
  years_experience integer not null default 0 check (years_experience >= 0),
  photo_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.patient_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.endorsed_products (
  id uuid primary key default gen_random_uuid(),
  dermatologist_user_id uuid not null references public.dermatologist_profiles (user_id) on delete cascade,
  name text not null,
  description text not null,
  category text not null,
  link text not null,
  image_url text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.treatments (
  id uuid primary key default gen_random_uuid(),
  dermatologist_user_id uuid not null references public.dermatologist_profiles (user_id) on delete cascade,
  title text not null,
  description text not null,
  pdf_url text not null,
  pdf_name text not null,
  condition text not null,
  skin_type text not null,
  severity text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.treatment_products (
  id uuid primary key default gen_random_uuid(),
  treatment_id uuid not null references public.treatments (id) on delete cascade,
  name text not null,
  description text not null,
  link text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.patient_prescriptions (
  id uuid primary key default gen_random_uuid(),
  patient_user_id uuid not null references public.patient_profiles (user_id) on delete cascade,
  treatment_id uuid not null references public.treatments (id) on delete cascade,
  status public.prescription_status not null default 'saved',
  saved_at timestamptz not null default timezone('utc', now()),
  utilized_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (patient_user_id, treatment_id)
);

create table if not exists public.patient_basket_items (
  id uuid primary key default gen_random_uuid(),
  patient_user_id uuid not null references public.patient_profiles (user_id) on delete cascade,
  treatment_product_id uuid references public.treatment_products (id) on delete cascade,
  endorsed_product_id uuid references public.endorsed_products (id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (
    (treatment_product_id is not null and endorsed_product_id is null)
    or (treatment_product_id is null and endorsed_product_id is not null)
  )
);

create unique index if not exists patient_basket_items_patient_treatment_product_unique
on public.patient_basket_items (patient_user_id, treatment_product_id)
where treatment_product_id is not null;

create unique index if not exists patient_basket_items_patient_endorsed_product_unique
on public.patient_basket_items (patient_user_id, endorsed_product_id)
where endorsed_product_id is not null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists dermatologist_profiles_set_updated_at on public.dermatologist_profiles;
create trigger dermatologist_profiles_set_updated_at
before update on public.dermatologist_profiles
for each row execute function public.set_updated_at();

drop trigger if exists patient_profiles_set_updated_at on public.patient_profiles;
create trigger patient_profiles_set_updated_at
before update on public.patient_profiles
for each row execute function public.set_updated_at();

drop trigger if exists treatments_set_updated_at on public.treatments;
create trigger treatments_set_updated_at
before update on public.treatments
for each row execute function public.set_updated_at();

drop trigger if exists patient_prescriptions_set_updated_at on public.patient_prescriptions;
create trigger patient_prescriptions_set_updated_at
before update on public.patient_prescriptions
for each row execute function public.set_updated_at();

drop trigger if exists patient_basket_items_set_updated_at on public.patient_basket_items;
create trigger patient_basket_items_set_updated_at
before update on public.patient_basket_items
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.dermatologist_profiles enable row level security;
alter table public.patient_profiles enable row level security;
alter table public.endorsed_products enable row level security;
alter table public.treatments enable row level security;
alter table public.treatment_products enable row level security;
alter table public.patient_prescriptions enable row level security;
alter table public.patient_basket_items enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "dermatologist_profiles_public_read" on public.dermatologist_profiles;
create policy "dermatologist_profiles_public_read"
on public.dermatologist_profiles for select
using (true);

drop policy if exists "dermatologist_profiles_insert_own" on public.dermatologist_profiles;
create policy "dermatologist_profiles_insert_own"
on public.dermatologist_profiles for insert
with check (auth.uid() = user_id);

drop policy if exists "dermatologist_profiles_update_own" on public.dermatologist_profiles;
create policy "dermatologist_profiles_update_own"
on public.dermatologist_profiles for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "patient_profiles_select_own" on public.patient_profiles;
create policy "patient_profiles_select_own"
on public.patient_profiles for select
using (auth.uid() = user_id);

drop policy if exists "patient_profiles_insert_own" on public.patient_profiles;
create policy "patient_profiles_insert_own"
on public.patient_profiles for insert
with check (auth.uid() = user_id);

drop policy if exists "patient_profiles_update_own" on public.patient_profiles;
create policy "patient_profiles_update_own"
on public.patient_profiles for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "endorsed_products_public_read" on public.endorsed_products;
create policy "endorsed_products_public_read"
on public.endorsed_products for select
using (true);

drop policy if exists "endorsed_products_manage_own" on public.endorsed_products;
create policy "endorsed_products_manage_own"
on public.endorsed_products for all
using (auth.uid() = dermatologist_user_id)
with check (auth.uid() = dermatologist_user_id);

drop policy if exists "treatments_public_read" on public.treatments;
create policy "treatments_public_read"
on public.treatments for select
using (true);

drop policy if exists "treatments_manage_own" on public.treatments;
create policy "treatments_manage_own"
on public.treatments for all
using (auth.uid() = dermatologist_user_id)
with check (auth.uid() = dermatologist_user_id);

drop policy if exists "treatment_products_public_read" on public.treatment_products;
create policy "treatment_products_public_read"
on public.treatment_products for select
using (true);

drop policy if exists "treatment_products_manage_own" on public.treatment_products;
create policy "treatment_products_manage_own"
on public.treatment_products for all
using (
  exists (
    select 1
    from public.treatments
    where public.treatments.id = treatment_products.treatment_id
      and public.treatments.dermatologist_user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.treatments
    where public.treatments.id = treatment_products.treatment_id
      and public.treatments.dermatologist_user_id = auth.uid()
  )
);

drop policy if exists "patient_prescriptions_select_own" on public.patient_prescriptions;
create policy "patient_prescriptions_select_own"
on public.patient_prescriptions for select
using (auth.uid() = patient_user_id);

drop policy if exists "patient_prescriptions_manage_own" on public.patient_prescriptions;
create policy "patient_prescriptions_manage_own"
on public.patient_prescriptions for all
using (auth.uid() = patient_user_id)
with check (auth.uid() = patient_user_id);

drop policy if exists "patient_basket_items_select_own" on public.patient_basket_items;
create policy "patient_basket_items_select_own"
on public.patient_basket_items for select
using (auth.uid() = patient_user_id);

drop policy if exists "patient_basket_items_manage_own" on public.patient_basket_items;
create policy "patient_basket_items_manage_own"
on public.patient_basket_items for all
using (auth.uid() = patient_user_id)
with check (auth.uid() = patient_user_id);

insert into storage.buckets (id, name, public)
values ('dermatologist-assets', 'dermatologist-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('treatment-documents', 'treatment-documents', true)
on conflict (id) do nothing;
