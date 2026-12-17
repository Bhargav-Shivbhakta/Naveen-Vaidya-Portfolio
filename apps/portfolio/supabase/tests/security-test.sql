-- Checks that the Row Level Security rules in schema.sql do what docs/security/README.md says.
-- Run after supabase-stand-ins.sql and schema.sql. Any failed check stops with an error.
\set ON_ERROR_STOP 1

insert into public.site_content (id, content) values
  ('published', '{"lab":{"join":{"form":{"daysBetween":"2"}}}}'),
  ('draft', '{"note":"draft only"}')
on conflict (id) do update set content = excluded.content;

create or replace function pg_temp.expect_error(sql text, what text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FAILED: % was allowed', what;
exception when others then
  if sqlerrm like 'FAILED:%' then raise; end if;
end $$;

create or replace function pg_temp.check(ok boolean, what text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'FAILED: %', what; end if;
end $$;

-- A visitor
set role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', false);
select pg_temp.check((select count(*) = 1 from public.site_content where id = 'published'), 'visitor reads the published site');
select pg_temp.check((select count(*) = 0 from public.site_content where id = 'draft'), 'visitor cannot read the draft');
select pg_temp.expect_error($$update public.site_content set content = '{}' where id = 'published'$$, 'visitor changing the site');
select pg_temp.expect_error($$select count(*) from public.messages$$, 'visitor reading messages');
select pg_temp.expect_error($$select count(*) from public.settings$$, 'visitor reading settings');
insert into public.messages (topic, name, email, subject, body) values ('t', 'A', 'a@example.org', 's', 'A test message that is long enough.');
insert into public.messages (topic, name, email, subject, body) select 't', 'B', 'b@example.org', 's', 'A test message that is long enough.' from generate_series(1, 5);
select pg_temp.expect_error($$insert into public.messages (topic, name, email, subject, body) values ('t', 'B', 'B@example.org', 's', 'A sixth message in one hour.')$$, 'a sixth message in an hour from one email');
insert into public.join_requests (id, path, name, email) values (gen_random_uuid(), 'ug', 'Student', 'student@example.org');
select pg_temp.expect_error($$insert into public.join_requests (id, path, name, email) values (gen_random_uuid(), 'ug', 'Student', 'STUDENT@example.org')$$, 'a second request from the same email within the days he set');
select pg_temp.expect_error($$insert into public.join_requests (id, path, name, email, link) values (gen_random_uuid(), 'ug', 'X', 'x@example.org', 'javascript:alert(1)')$$, 'a link that is not https');
select pg_temp.expect_error($$insert into public.join_requests (id, path, name, email) values (gen_random_uuid(), 'boss', 'X', 'y@example.org')$$, 'an unknown path');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('cvs', 'x.pdf')$$, 'a visitor storing a CV file');
select pg_temp.expect_error($$insert into storage.objects (bucket_id, name) values ('photos', 'x.jpg')$$, 'a visitor storing a photo');
insert into public.join_requests (id, path, name, email, cv_path) values (gen_random_uuid(), 'ms', 'Filer', 'filer@example.org', 'anything.pdf');
reset role;

-- Someone signed in who is not the owner
set role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"someone@example.org"}', false);
select pg_temp.check((select count(*) = 0 from public.messages), 'a stranger sees no messages');
select pg_temp.check((select count(*) = 0 from public.join_requests), 'a stranger sees no join requests');
select pg_temp.check((select count(*) = 0 from public.site_content where id = 'draft'), 'a stranger cannot read the draft');
update public.site_content set content = '{"changed":true}' where id = 'published';
reset role;
select pg_temp.check((select not (content ? 'changed') from public.site_content where id = 'published'), 'a stranger cannot change the site');

-- The owner, whatever the capital letters in his email
set role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"NVaidya@SDSU.edu"}', false);
select pg_temp.check((select count(*) = 6 from public.messages), 'the owner reads messages');
select pg_temp.check((select count(*) = 2 from public.join_requests), 'the owner reads join requests');
select pg_temp.check((select count(*) = 0 from public.join_requests where cv_path <> ''), 'a request cannot point at a file');
update public.site_content set content = jsonb_set(content, '{edited}', 'true') where id = 'published';
reset role;
select pg_temp.check((select content ? 'edited' from public.site_content where id = 'published'), 'the owner changes the site');

-- An editor added by the owner has the same rights. Someone not listed still has none.
insert into public.settings (key, value) values ('editor_email_1', 'helper@example.org');
set role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","email":"Helper@Example.org"}', false);
select pg_temp.check((select count(*) = 6 from public.messages), 'an editor reads messages');
select set_config('request.jwt.claims', '{"role":"authenticated","email":"editor_email_1@example.org"}', false);
select pg_temp.check((select count(*) = 0 from public.messages), 'a stranger named like the setting sees nothing');
reset role;
delete from public.settings where key = 'editor_email_1';

select 'All database security checks passed' as result;
