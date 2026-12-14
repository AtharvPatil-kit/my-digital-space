create table if not exists public.our_space_responses (
  id smallint primary key check (id = 1),
  answer text not null check (answer in ('YES', 'NO')),
  submitted_at timestamptz not null default now()
);
alter table public.our_space_responses enable row level security;
-- No anon or authenticated policies are intentionally created.
-- Only server-side code using the Supabase service-role key can read/write.
revoke all on public.our_space_responses from anon, authenticated;
grant all on public.our_space_responses to service_role;
