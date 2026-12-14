create table if not exists public.our_space_visitors (
  visitor_id uuid primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_count integer not null default 1 check (visit_count > 0)
);
alter table public.our_space_visitors enable row level security;
revoke all on public.our_space_visitors from anon, authenticated;
grant all on public.our_space_visitors to service_role;

create or replace function public.record_our_space_visit(p_visitor_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.our_space_visitors(visitor_id)
  values (p_visitor_id)
  on conflict (visitor_id) do update
    set last_seen_at = now(),
        visit_count = public.our_space_visitors.visit_count + 1;
$$;
revoke all on function public.record_our_space_visit(uuid) from public, anon, authenticated;
grant execute on function public.record_our_space_visit(uuid) to service_role;
