create table if not exists public.square_webhook_configuration (
  id boolean primary key default true check (id),
  signature_key text not null
);
alter table public.square_webhook_configuration enable row level security;
revoke all on public.square_webhook_configuration from public, anon, authenticated;
grant select, insert, update on public.square_webhook_configuration to service_role;
