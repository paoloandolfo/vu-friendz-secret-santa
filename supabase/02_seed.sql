-- Secret Santa 2026 · Amsterdam VU Friendz · starting data
-- The database itself (01_schema.sql) is already set up in this Supabase project, so only this file needs to run:
-- Supabase → SQL Editor → New query → paste → Run. Safe to re-run. It does not touch any other group.
-- Paolo is the head elf. Budget, date, access code and keep-apart pairs can be changed later in Elf HQ.

insert into public.santa_events (slug, title, budget, exchange_date)
values ('vu-friendz-2026', 'Amsterdam VU Friendz', '€30', '2026-12-12')
on conflict (slug) do nothing;

insert into public.santa_members (event_id, name, avatar_url, is_admin)
select e.id, v.name, v.avatar_url, v.is_admin
from public.santa_events e
cross join (values
  ('Paolo', '/avatars/paolo.jpg', true),
  ('Frenkie', '/avatars/frenkie.jpg', false),
  ('Philip', '/avatars/philip.jpg', false),
  ('Kat', '/avatars/kat.jpg', false),
  ('Lasse', '/avatars/lasse.jpg', false),
  ('Gabi', '/avatars/gabi.jpg', false),
  ('Gui', '/avatars/gui.jpg', false),
  ('Nikki', '/avatars/nikki.jpg', false),
  ('Sander', '/avatars/sander.jpg', false),
  ('Sophie', '/avatars/sophie.jpg', false),
  ('Ivana', '/avatars/ivana.jpg', false),
  ('Max', '/avatars/max.jpg', false)
) as v(name, avatar_url, is_admin)
where e.slug = 'vu-friendz-2026'
on conflict (event_id, name) do update set avatar_url = excluded.avatar_url, is_admin = excluded.is_admin;

-- Couples: these pairs never draw each other (in either direction).
insert into public.santa_exclusions (event_id, member_a, member_b)
select e.id, least(a.id, b.id), greatest(a.id, b.id)
from public.santa_events e
join (values ('Paolo', 'Frenkie'), ('Sander', 'Ivana'), ('Sophie', 'Gui'), ('Philip', 'Nikki'), ('Lasse', 'Gabi'), ('Max', 'Kat')) as c(name_a, name_b) on true
join public.santa_members a on a.event_id = e.id and a.name = c.name_a
join public.santa_members b on b.event_id = e.id and b.name = c.name_b
where e.slug = 'vu-friendz-2026'
on conflict do nothing;
