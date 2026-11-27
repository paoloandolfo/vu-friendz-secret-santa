-- Secret Santa 2026 · gift swap mode (idea board + "gift wrapped" check-in)
-- Run AFTER 01_schema.sql. Additive only: it adds new tables and functions and changes nothing that
-- existing Secret Santa groups use. Safe to re-run.
--
-- How it works
--   * Everyone can add gift ideas (anonymous) and heart the ones they like.
--   * "I'll buy this" claims an idea: it disappears from the board for everyone else, so the pile stays
--     a surprise. Only the person who claimed it still sees it. One claim per person; claiming another
--     idea puts the previous one back on the board.
--   * Everyone ticks "my gift is wrapped"; the crew sees how many gifts are ready, never what they are.

-- ─────────────────────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────────────────────

alter table public.santa_members add column if not exists gift_ready boolean not null default false;

create table if not exists public.santa_ideas (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid not null references public.santa_events(id) on delete cascade,
  author_id  uuid references public.santa_members(id) on delete set null,
  body       text not null check (char_length(body) between 1 and 120),
  link       text check (link is null or link ~* '^https?://'),
  claimed_by uuid references public.santa_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.santa_idea_hearts (
  idea_id   uuid not null references public.santa_ideas(id) on delete cascade,
  member_id uuid not null references public.santa_members(id) on delete cascade,
  primary key (idea_id, member_id)
);

create index if not exists santa_ideas_event_idx on public.santa_ideas (event_id);
create unique index if not exists santa_ideas_one_claim_idx on public.santa_ideas (claimed_by) where claimed_by is not null;

alter table public.santa_ideas enable row level security;
alter table public.santa_idea_hearts enable row level security;
revoke all on public.santa_ideas, public.santa_idea_hearts from anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- What one member sees
-- ─────────────────────────────────────────────────────────────

create or replace function public.santa_swap_state_json(p_member public.santa_members)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'gift_ready', p_member.gift_ready,
    'my_idea', (
      select jsonb_build_object('id', i.id, 'body', i.body, 'link', i.link)
      from public.santa_ideas i where i.claimed_by = p_member.id
    ),
    'ideas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'body', i.body,
        'link', i.link,
        'mine', i.author_id = p_member.id,
        'hearts', (select count(*) from public.santa_idea_hearts h where h.idea_id = i.id),
        'hearted', exists (select 1 from public.santa_idea_hearts h where h.idea_id = i.id and h.member_id = p_member.id)
      ) order by i.created_at)
      from public.santa_ideas i
      where i.event_id = p_member.event_id and i.claimed_by is null
    ), '[]'::jsonb),
    'claimed_count', (
      select count(*) from public.santa_ideas i where i.event_id = p_member.event_id and i.claimed_by is not null
    ),
    'wrapped', coalesce((
      select jsonb_agg(m.id) from public.santa_members m
      where m.event_id = p_member.event_id and m.gift_ready
    ), '[]'::jsonb)
  )
$$;

revoke execute on function public.santa_swap_state_json(public.santa_members) from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Public API
-- ─────────────────────────────────────────────────────────────

create or replace function public.santa_swap_state(p_token uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  return public.santa_swap_state_json(public.santa_session_member(p_token));
end $$;

create or replace function public.santa_add_idea(p_token uuid, p_body text, p_link text default null, p_claim boolean default false)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m      public.santa_members;
  v_body text := btrim(coalesce(p_body, ''));
  v_link text := nullif(btrim(coalesce(p_link, '')), '');
  v_id   uuid;
begin
  m := public.santa_session_member(p_token);
  if v_body = '' or char_length(v_body) > 120 then
    raise exception 'invalid_idea';
  end if;
  if (select count(*) from public.santa_ideas where author_id = m.id) >= 15 then
    raise exception 'too_many_ideas';
  end if;
  if v_link is not null and v_link !~* '^https?://' then
    v_link := 'https://' || v_link;
  end if;
  if p_claim then
    update public.santa_ideas set claimed_by = null where claimed_by = m.id;
  end if;

  insert into public.santa_ideas (event_id, author_id, body, link, claimed_by)
  values (m.event_id, m.id, v_body, v_link, case when p_claim then m.id end)
  returning id into v_id;

  return public.santa_swap_state_json(m);
end $$;

-- Claim an idea for yourself. It disappears from everyone else's board.
create or replace function public.santa_claim_idea(p_token uuid, p_idea_id uuid)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
  i public.santa_ideas;
begin
  m := public.santa_session_member(p_token);
  select * into i from public.santa_ideas where id = p_idea_id and event_id = m.event_id for update;
  if not found then
    raise exception 'idea_gone';
  end if;
  if i.claimed_by is not null and i.claimed_by <> m.id then
    raise exception 'idea_taken';
  end if;

  update public.santa_ideas set claimed_by = null where claimed_by = m.id and id <> p_idea_id;
  update public.santa_ideas set claimed_by = m.id where id = p_idea_id;
  return public.santa_swap_state_json(m);
end $$;

-- Put your claimed idea back on the board.
create or replace function public.santa_release_idea(p_token uuid)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
begin
  m := public.santa_session_member(p_token);
  update public.santa_ideas set claimed_by = null where claimed_by = m.id;
  return public.santa_swap_state_json(m);
end $$;

-- Authors can delete their own open ideas; the head elf can delete any open idea.
create or replace function public.santa_remove_idea(p_token uuid, p_idea_id uuid)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
  i public.santa_ideas;
begin
  m := public.santa_session_member(p_token);
  select * into i from public.santa_ideas where id = p_idea_id and event_id = m.event_id;
  if not found then
    return public.santa_swap_state_json(m);
  end if;
  if i.claimed_by is not null and i.claimed_by <> m.id then
    raise exception 'idea_taken';
  end if;
  if i.author_id is distinct from m.id and not m.is_admin then
    raise exception 'not_your_idea';
  end if;
  delete from public.santa_ideas where id = p_idea_id;
  return public.santa_swap_state_json(m);
end $$;

create or replace function public.santa_heart_idea(p_token uuid, p_idea_id uuid, p_on boolean)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
begin
  m := public.santa_session_member(p_token);
  if p_on then
    insert into public.santa_idea_hearts (idea_id, member_id)
    select id, m.id from public.santa_ideas where id = p_idea_id and event_id = m.event_id
    on conflict do nothing;
  else
    delete from public.santa_idea_hearts where idea_id = p_idea_id and member_id = m.id;
  end if;
  return public.santa_swap_state_json(m);
end $$;

create or replace function public.santa_set_gift_ready(p_token uuid, p_ready boolean)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
begin
  m := public.santa_session_member(p_token);
  update public.santa_members set gift_ready = coalesce(p_ready, false) where id = m.id
  returning * into m;
  return public.santa_swap_state_json(m);
end $$;

grant execute on function
  public.santa_swap_state(uuid),
  public.santa_add_idea(uuid, text, text, boolean),
  public.santa_claim_idea(uuid, uuid),
  public.santa_release_idea(uuid),
  public.santa_remove_idea(uuid, uuid),
  public.santa_heart_idea(uuid, uuid, boolean),
  public.santa_set_gift_ready(uuid, boolean)
to anon, authenticated;

notify pgrst, 'reload schema';
