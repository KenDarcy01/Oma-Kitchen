-- Production readiness: daily caps on the Claude/Gemini helpers, and support for deleting a cookbook account.
-- Only oma_ objects are created here. The Family Quiz / gift / turncloak tables are read (never written)
-- by oma_user_in_other_apps(), to avoid deleting a sign-in that another app still uses.

-- One row per paid AI call, so the Edge Functions can stop runaway costs.
create table public.oma_ai_calls (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  kind text not null check (kind in ('tidy', 'picture')),
  created_at timestamptz not null default now()
);
create index oma_ai_calls_user_idx on public.oma_ai_calls (user_id, kind, created_at desc);
create index oma_ai_calls_created_idx on public.oma_ai_calls (created_at desc);
alter table public.oma_ai_calls enable row level security;
-- No policies: only oma_take_ai_quota() (security definer) reads and writes it.

-- Records one call and returns true if the signed-in editor is still under today's caps.
-- Per person per 24 hours: 40 tidy-ups, 30 pictures. For everyone together: 150 of each.
create or replace function public.oma_take_ai_quota(p_kind text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  per_user int := case p_kind when 'tidy' then 40 when 'picture' then 30 else 0 end;
  overall int := 150;
begin
  if uid is null or not public.oma_is_editor() or per_user = 0 then return false; end if;
  if (select count(*) from public.oma_ai_calls
      where user_id = uid and kind = p_kind and created_at > now() - interval '24 hours') >= per_user then
    return false;
  end if;
  if (select count(*) from public.oma_ai_calls
      where kind = p_kind and created_at > now() - interval '24 hours') >= overall then
    return false;
  end if;
  insert into public.oma_ai_calls (user_id, kind) values (uid, p_kind);
  delete from public.oma_ai_calls where created_at < now() - interval '30 days';
  return true;
end $$;
revoke execute on function public.oma_take_ai_quota(text) from public, anon;
grant execute on function public.oma_take_ai_quota(text) to authenticated;

-- True when the user has rows in any other app's table that points at auth.users.
-- Used before deleting a sign-in, because deleting it would cascade into those apps' data.
-- Only the service role (the oma-delete-account Edge Function) may call it.
create or replace function public.oma_user_in_other_apps(p_user uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  r record;
  found boolean;
begin
  for r in
    select c.conrelid::regclass as tbl, a.attname as col
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confrelid = 'auth.users'::regclass
      and c.connamespace not in ('auth'::regnamespace, 'storage'::regnamespace)
      and c.conrelid::regclass::text not like 'oma\_%' and c.conrelid::regclass::text not like '%.oma\_%'
  loop
    execute format('select exists (select 1 from %s where %I = $1)', r.tbl, r.col) into found using p_user;
    if found then return true; end if;
  end loop;
  return false;
end $$;
revoke execute on function public.oma_user_in_other_apps(uuid) from public, anon, authenticated;
grant execute on function public.oma_user_in_other_apps(uuid) to service_role;

-- Deleting a photo through the storage API also needs SELECT on it, so editors can tidy up the photos
-- of a recipe they delete. (Everyone can already view photos by their public URL.)
create policy "oma-photos editors read" on storage.objects
  for select to authenticated using (bucket_id = 'oma-photos' and (select public.oma_is_editor()));
