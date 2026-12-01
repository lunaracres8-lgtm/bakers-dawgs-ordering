-- Store unpaid checkout attempts outside the staff order queue.
create table public.square_checkout_attempts (
  order_id uuid primary key,
  order_snapshot jsonb not null check (jsonb_typeof(order_snapshot) = 'object'),
  total_cents integer not null check (total_cents > 0),
  square_location_id text not null,
  square_order_id text unique,
  square_payment_id text unique,
  checkout_url text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check ((square_order_id is null) = (checkout_url is null)),
  check ((completed_at is null) = (square_payment_id is null)),
  check (completed_at is null or square_order_id is not null)
);

alter table public.square_checkout_attempts enable row level security;
revoke all on public.square_checkout_attempts from public, anon, authenticated;
grant select, insert, update on public.square_checkout_attempts to service_role;

-- A retry returns the same ticket. The row lock prevents duplicate fulfillment.
create function public.complete_square_checkout(p_order_id uuid, p_square_order_id text, p_payment_id text)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  attempt public.square_checkout_attempts%rowtype;
begin
  select * into strict attempt
  from public.square_checkout_attempts
  where order_id = p_order_id and square_order_id = p_square_order_id
  for update;

  if attempt.completed_at is not null then
    if attempt.square_payment_id is distinct from p_payment_id then
      raise exception 'This checkout already has a different payment';
    end if;
    return attempt.order_id;
  end if;

  insert into public.orders (id, customer_name, phone, pickup_time, notes, items, total, status, payment_method)
  values (attempt.order_id, attempt.order_snapshot->>'customer_name', attempt.order_snapshot->>'phone',
    attempt.order_snapshot->>'pickup_time', attempt.order_snapshot->>'notes', attempt.order_snapshot->'items',
    attempt.total_cents::numeric / 100, 'New', 'Square — Online');

  update public.square_checkout_attempts
  set square_payment_id = p_payment_id, completed_at = now()
  where order_id = attempt.order_id;

  return attempt.order_id;
end;
$$;

revoke all on function public.complete_square_checkout(uuid, text, text) from public, anon, authenticated;
grant execute on function public.complete_square_checkout(uuid, text, text) to service_role;
