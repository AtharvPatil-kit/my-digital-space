create table if not exists public.our_space_submissions (
  id bigint generated always as identity primary key,
  answer text null check (answer in ('YES', 'NO')),
  feelings text null check (char_length(feelings) <= 5000),
  submitted_at timestamptz not null default now(),
  constraint our_space_submissions_has_content
    check (answer is not null or (feelings is not null and length(btrim(feelings)) > 0))
);

alter table public.our_space_submissions enable row level security;
revoke all on public.our_space_submissions from anon, authenticated;
grant all on public.our_space_submissions to service_role;
