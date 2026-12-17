-- Database for the Naveen Vaidya website.
-- Run this whole file once in Supabase: SQL Editor, New query, paste, Run.
-- Running it again is safe: it only adds what is missing and resets the rules.

-- 1. Settings: who owns the site ------------------------------------------------
create table if not exists public.settings (
  key   text primary key,
  value text not null
);

insert into public.settings (key, value)
values ('owner_email', 'nvaidya@sdsu.edu')
on conflict (key) do nothing;

-- To change the owner later:
-- update public.settings set value = 'new.address@example.edu' where key = 'owner_email';

-- To let someone else edit with the same rights as the owner (for example the person who looks
-- after the site), add one row per person. Their email is kept here in Supabase, never in the code:
-- insert into public.settings (key, value) values ('editor_email_1', 'their.address@example.edu');
-- To take it away again:
-- delete from public.settings where key = 'editor_email_1';

-- True when the signed in person is the owner or an editor. Used by every rule below and by the admin.
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    lower(auth.jwt() ->> 'email') in (select lower(value) from public.settings where key = 'owner_email' or key like 'editor\_email\_%')
    and coalesce((auth.jwt() -> 'user_metadata' ->> 'email_verified')::boolean, true),
    false
  );
$$;

grant execute on function public.is_owner() to anon, authenticated;

-- 2. Site content: one row for the draft, one for the live copy ---------------------
create table if not exists public.site_content (
  id         text primary key check (id in ('draft', 'published')),
  content    jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. History: every saved and published change, with what was there before -----
create table if not exists public.history (
  id       text primary key default gen_random_uuid()::text,
  at       timestamptz not null default now(),
  what     text not null default '' check (char_length(what) <= 300),
  before   jsonb not null default '{}'::jsonb,
  after    jsonb not null default '{}'::jsonb,
  state    text not null default 'Draft' check (state in ('Draft', 'Live', 'Undone')),
  was_live boolean
);
create index if not exists history_at_idx on public.history (at desc);

-- 4. Messages from the contact form ------------------------------------------------
create table if not exists public.messages (
  id      text primary key default gen_random_uuid()::text,
  at      timestamptz not null default now(),
  topic   text not null default '' check (char_length(topic)   <= 80),
  name    text not null default '' check (char_length(name)    <= 120),
  email   text not null default '' check (char_length(email)   <= 200),
  org     text not null default '' check (char_length(org)     <= 200),
  role    text not null default '' check (char_length(role)    <= 120),
  fields  jsonb not null default '{}'::jsonb check (pg_column_size(fields) <= 8000),
  subject text not null default '' check (char_length(subject) <= 200),
  body    text not null default '' check (char_length(body)    <= 5000),
  read    boolean not null default false
);
create index if not exists messages_at_idx on public.messages (at desc);

-- 5. Row Level Security ------------------------------------------------------------
alter table public.settings     enable row level security;
alter table public.site_content enable row level security;
alter table public.history      enable row level security;
alter table public.messages     enable row level security;

drop policy if exists "owner reads settings"     on public.settings;
drop policy if exists "owner writes settings"    on public.settings;
create policy "owner reads settings"  on public.settings for select using (public.is_owner());
create policy "owner writes settings" on public.settings for all    using (public.is_owner()) with check (public.is_owner());

-- Anyone can read the live copy. Only the owner can read the draft or change anything.
drop policy if exists "public reads published"  on public.site_content;
drop policy if exists "owner reads all content" on public.site_content;
drop policy if exists "owner writes content"    on public.site_content;
create policy "public reads published"  on public.site_content for select using (id = 'published');
create policy "owner reads all content" on public.site_content for select using (public.is_owner());
create policy "owner writes content"    on public.site_content for all    using (public.is_owner()) with check (public.is_owner());

drop policy if exists "owner manages history" on public.history;
create policy "owner manages history" on public.history for all using (public.is_owner()) with check (public.is_owner());

-- Anyone can send a message (short fields only, always unread). Only the owner can read them.
drop policy if exists "public sends messages"  on public.messages;
drop policy if exists "owner reads messages"   on public.messages;
drop policy if exists "owner updates messages" on public.messages;
drop policy if exists "owner deletes messages" on public.messages;
create policy "public sends messages" on public.messages for insert to anon, authenticated
  with check (
    read = false
    and char_length(body) between 1 and 5000
    and (email = '' or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
  );
create policy "owner reads messages"   on public.messages for select using (public.is_owner());
create policy "owner updates messages" on public.messages for update using (public.is_owner()) with check (public.is_owner());
create policy "owner deletes messages" on public.messages for delete using (public.is_owner());

-- Slow down floods: at most 20 messages a minute for the whole site, and 5 an hour from one email.
create or replace function public.messages_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.messages where at > now() - interval '1 minute') >= 20 then
    raise exception 'Too many messages right now. Please try again in a minute.';
  end if;
  if new.email <> '' and (select count(*) from public.messages where lower(email) = lower(new.email) and at > now() - interval '1 hour') >= 5 then
    raise exception 'You have sent several messages in the last hour. Please wait a little before you send another.';
  end if;
  new.at := now();
  new.read := false;
  return new;
end;
$$;

drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.messages_rate_limit();

-- Table privileges (RLS above decides which rows)
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant select, insert, update, delete on public.history to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant select, insert, update, delete on public.settings to authenticated;

-- 6. Photo storage -----------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "public reads photos"   on storage.objects;
drop policy if exists "owner adds photos"     on storage.objects;
drop policy if exists "owner changes photos"  on storage.objects;
drop policy if exists "owner removes photos"  on storage.objects;
create policy "public reads photos"  on storage.objects for select using (bucket_id = 'photos');
create policy "owner adds photos"    on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_owner());
create policy "owner changes photos" on storage.objects for update to authenticated using (bucket_id = 'photos' and public.is_owner());
create policy "owner removes photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_owner());

-- 7. DiMoLab join requests -------------------------------------------------------------
-- Anyone can send a request from the Join page. Only the owner can read, change or delete them.
create table if not exists public.join_requests (
  id uuid primary key,
  at timestamptz not null default now(),
  read boolean not null default false,
  status text not null default 'new' check (status in ('new', 'replied', 'accepted', 'declined')),
  notes text not null default '',
  path text not null check (path in ('ug', 'ms', 'phd')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and email like '%@%'),
  major text not null default '' check (char_length(major) <= 200),
  level text not null default '' check (char_length(level) <= 80),
  program text not null default '' check (char_length(program) <= 120),
  hours text not null default '' check (char_length(hours) <= 60),
  start text not null default '' check (char_length(start) <= 60),
  areas text[] not null default '{}' check (cardinality(areas) <= 12),
  skills text[] not null default '{}' check (cardinality(skills) <= 20),
  why text not null default '' check (char_length(why) <= 2000),
  link text not null default '' check (link = '' or (link like 'https://%' and char_length(link) <= 300)),
  cv_path text not null default ''
);
create index if not exists join_requests_email_at on public.join_requests (lower(email), at desc);

alter table public.join_requests enable row level security;
drop policy if exists "anyone sends join requests" on public.join_requests;
drop policy if exists "owner reads join requests" on public.join_requests;
drop policy if exists "owner updates join requests" on public.join_requests;
drop policy if exists "owner deletes join requests" on public.join_requests;
create policy "anyone sends join requests" on public.join_requests for insert to anon, authenticated with check (true);
create policy "owner reads join requests" on public.join_requests for select using (public.is_owner());
create policy "owner updates join requests" on public.join_requests for update using (public.is_owner());
create policy "owner deletes join requests" on public.join_requests for delete using (public.is_owner());

-- One request per email every 30 days, and at most 10 requests a minute for the whole site.
create or replace function public.join_requests_rules()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  wait_days int := 30;
  raw text;
begin
  -- Days between two requests from the same email: the professor sets this in the editor
  -- (Join the lab, Rules). Read from the published content, kept between 1 and 365.
  select content #>> '{lab,join,form,daysBetween}' into raw from public.site_content where id = 'published';
  if raw ~ '^[0-9]{1,3}$' then wait_days := greatest(1, least(365, raw::int)); end if;
  if exists (select 1 from public.join_requests where lower(email) = lower(new.email) and at > now() - make_interval(days => wait_days)) then
    raise exception 'We already have a recent request from this email.';
  end if;
  if (select count(*) from public.join_requests where at > now() - interval '1 minute') >= 10 then
    raise exception 'Too many requests right now. Please try again in a minute.';
  end if;
  new.at := now();
  new.read := false;
  new.status := 'new';
  new.notes := '';
  new.email := lower(new.email);
  new.cv_path := ''; -- visitors share a CV as a link; files are no longer accepted
  return new;
end;
$$;
drop trigger if exists join_requests_rules on public.join_requests;
create trigger join_requests_rules before insert on public.join_requests
  for each row execute function public.join_requests_rules();

grant insert on public.join_requests to anon, authenticated;
grant select, update, delete on public.join_requests to authenticated;

-- Visitors used to attach a CV file. They now share a link instead, so nobody but the owner
-- can put a file in the cvs bucket. Older CVs stay private and readable by the owner only.
drop policy if exists "anyone adds a cv" on storage.objects;
drop function if exists public.cv_slot_open(text);

-- 8. Private CV storage for requests sent before CVs became links (PDF only, 5 MB) ------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 5242880, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['application/pdf'];

drop policy if exists "owner reads cvs"     on storage.objects;
drop policy if exists "owner removes cvs"   on storage.objects;
create policy "owner reads cvs"   on storage.objects for select to authenticated using (bucket_id = 'cvs' and public.is_owner());
create policy "owner removes cvs" on storage.objects for delete to authenticated using (bucket_id = 'cvs' and public.is_owner());

-- 9. Paper PDFs (public, owner uploads) -------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('papers', 'papers', true, 20971520, array['application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 20971520, allowed_mime_types = array['application/pdf'];

drop policy if exists "public reads papers"   on storage.objects;
drop policy if exists "owner adds papers"     on storage.objects;
drop policy if exists "owner removes papers"  on storage.objects;
create policy "public reads papers"  on storage.objects for select using (bucket_id = 'papers');
create policy "owner adds papers"    on storage.objects for insert to authenticated with check (bucket_id = 'papers' and public.is_owner());
create policy "owner removes papers" on storage.objects for delete to authenticated using (bucket_id = 'papers' and public.is_owner());
