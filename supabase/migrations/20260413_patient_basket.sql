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

drop trigger if exists patient_basket_items_set_updated_at on public.patient_basket_items;
create trigger patient_basket_items_set_updated_at
before update on public.patient_basket_items
for each row execute function public.set_updated_at();

alter table public.patient_basket_items enable row level security;

drop policy if exists "patient_basket_items_select_own" on public.patient_basket_items;
create policy "patient_basket_items_select_own"
on public.patient_basket_items for select
using (auth.uid() = patient_user_id);

drop policy if exists "patient_basket_items_manage_own" on public.patient_basket_items;
create policy "patient_basket_items_manage_own"
on public.patient_basket_items for all
using (auth.uid() = patient_user_id)
with check (auth.uid() = patient_user_id);
