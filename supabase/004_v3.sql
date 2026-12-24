begin;
create table if not exists public.cms_release_history (version text primary key, applied_at timestamptz not null default now());
alter table public.cms_release_history enable row level security;
revoke all on public.cms_release_history from anon, authenticated;
insert into public.cms_release_history(version) values ('V3') on conflict do nothing;
commit;
