-- Aguid@Help: sincronizacao privada dos servicos da demonstracao academica.
-- Execute uma unica vez no SQL Editor do projeto Supabase.
-- Cada conta autenticada ve somente os servicos que ela propria sincronizou.
-- Nao cria acesso publico e nao usa a chave secreta no aplicativo.

create table if not exists public.aguid_demo_services (
  owner_id uuid not null references auth.users(id) on delete cascade,
  service_id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner_id, service_id),
  constraint aguid_demo_services_object check (jsonb_typeof(data) = 'object'),
  constraint aguid_demo_services_id check (data->>'id' = service_id)
);

alter table public.aguid_demo_services enable row level security;
revoke all on public.aguid_demo_services from anon;
grant select, insert, update on public.aguid_demo_services to authenticated;

drop policy if exists aguid_demo_services_owner_select on public.aguid_demo_services;
create policy aguid_demo_services_owner_select on public.aguid_demo_services
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists aguid_demo_services_owner_insert on public.aguid_demo_services;
create policy aguid_demo_services_owner_insert on public.aguid_demo_services
  for insert to authenticated with check (owner_id = (select auth.uid()));

drop policy if exists aguid_demo_services_owner_update on public.aguid_demo_services;
create policy aguid_demo_services_owner_update on public.aguid_demo_services
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
