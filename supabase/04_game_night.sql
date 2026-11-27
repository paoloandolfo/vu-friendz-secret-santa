-- Secret Santa 2026 · game night (open-or-steal gift swap)
-- Run AFTER 01_schema.sql. Additive only: new tables and functions. Safe to re-run.
--
-- The rules this enforces
--   * The head elf shuffles the players into a random turn order.
--   * On a turn you either OPEN a new gift from the pile or STEAL a gift that's already open.
--     The very first turn can only open (nothing to steal yet).
--   * A gift can be stolen max_steals times (2). After that it's locked with whoever holds it.
--   * If your gift is stolen you go straight away: open a new one, or steal a different gift
--     (not the one just taken from you).
--   * After someone opens a gift, the turn passes to the next person in the order.
--   * The game ends when every gift is open. Everyone keeps what they hold.
-- Only the head elf can make moves; everyone else can watch the live state.

-- ─────────────────────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────────────────────

create table if not exists public.santa_games (
  event_id       uuid primary key references public.santa_events(id) on delete cascade,
  status         text not null default 'playing' check (status in ('playing', 'done')),
  turn_order     uuid[] not null,
  next_index     int not null default 2,     -- 1-based position in turn_order of the next fresh turn
  current_member uuid,                       -- whose turn it is now (null when done)
  blocked_gift   uuid,                       -- the gift the current player may not steal back
  max_steals     int not null default 2,
  version        int not null default 1,
  started_at     timestamptz not null default now(),
  finished_at    timestamptz
);

create table if not exists public.santa_game_gifts (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid not null references public.santa_events(id) on delete cascade,
  seq        int not null,
  label      text not null check (char_length(label) between 1 and 60),
  opened_by  uuid,
  holder     uuid,
  steals     int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.santa_game_log (
  id         bigserial primary key,
  event_id   uuid not null references public.santa_events(id) on delete cascade,
  kind       text not null check (kind in ('open', 'steal')),
  actor      uuid,
  victim     uuid,
  gift_id    uuid,
  label      text,
  snapshot   jsonb not null,             -- game + gifts as they were before this move (for undo)
  created_at timestamptz not null default now()
);

create index if not exists santa_game_gifts_event_idx on public.santa_game_gifts (event_id);
create index if not exists santa_game_log_event_idx on public.santa_game_log (event_id, id);

alter table public.santa_games enable row level security;
alter table public.santa_game_gifts enable row level security;
alter table public.santa_game_log enable row level security;
revoke all on public.santa_games, public.santa_game_gifts, public.santa_game_log from anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Helpers (not callable from the browser)
-- ─────────────────────────────────────────────────────────────

create or replace function public.santa_game_person(p_member uuid)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select case when p_member is null then null else coalesce(
    (select jsonb_build_object('id', m.id, 'name', m.name, 'avatar_url', m.avatar_url)
       from public.santa_members m where m.id = p_member),
    jsonb_build_object('id', p_member, 'name', 'Someone', 'avatar_url', null)
  ) end
$$;

create or replace function public.santa_game_json(p_event_id uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  g public.santa_games;
begin
  select * into g from public.santa_games where event_id = p_event_id;
  if not found then
    return jsonb_build_object('status', 'none');
  end if;

  return jsonb_build_object(
    'status', g.status,
    'version', g.version,
    'max_steals', g.max_steals,
    'started_at', g.started_at,
    'finished_at', g.finished_at,
    'total', array_length(g.turn_order, 1),
    'next_index', g.next_index,
    'current', public.santa_game_person(g.current_member),
    'blocked_gift', g.blocked_gift,
    'order', (
      select coalesce(jsonb_agg(public.santa_game_person(o.id) order by o.n), '[]'::jsonb)
      from unnest(g.turn_order) with ordinality as o(id, n)
    ),
    'gifts', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', x.id,
        'seq', x.seq,
        'label', x.label,
        'steals', x.steals,
        'locked', x.steals >= g.max_steals,
        'opened_by', public.santa_game_person(x.opened_by),
        'holder', public.santa_game_person(x.holder)
      ) order by x.seq), '[]'::jsonb)
      from public.santa_game_gifts x where x.event_id = p_event_id
    ),
    'log', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', l.id,
        'kind', l.kind,
        'label', l.label,
        'gift_id', l.gift_id,
        'actor', public.santa_game_person(l.actor),
        'victim', public.santa_game_person(l.victim),
        'at', l.created_at
      ) order by l.id desc), '[]'::jsonb)
      from (select * from public.santa_game_log where event_id = p_event_id order by id desc limit 100) l
    )
  );
end $$;

-- Locks the game row and checks it can take a move.
create or replace function public.santa_game_for_move(p_event_id uuid, p_version int)
returns public.santa_games
language plpgsql volatile security definer set search_path = public
as $$
declare
  g public.santa_games;
begin
  select * into g from public.santa_games where event_id = p_event_id for update;
  if not found then
    raise exception 'no_game';
  end if;
  if g.status <> 'playing' then
    raise exception 'game_over';
  end if;
  if p_version is not null and g.version <> p_version then
    raise exception 'game_changed';
  end if;
  return g;
end $$;

create or replace function public.santa_game_snapshot(g public.santa_games)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'game', to_jsonb(g),
    'gifts', coalesce((select jsonb_agg(to_jsonb(x)) from public.santa_game_gifts x where x.event_id = g.event_id), '[]'::jsonb)
  )
$$;

revoke execute on function
  public.santa_game_person(uuid),
  public.santa_game_json(uuid),
  public.santa_game_for_move(uuid, int),
  public.santa_game_snapshot(public.santa_games)
from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Public API
-- ─────────────────────────────────────────────────────────────

-- Anyone signed in can watch.
create or replace function public.santa_game_state(p_token uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  return public.santa_game_json((public.santa_session_member(p_token)).event_id);
end $$;

-- Head elf: shuffle the given players into a random order and start (or restart) the game.
create or replace function public.santa_admin_game_start(p_token uuid, p_players uuid[])
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m       public.santa_members;
  v_order uuid[];
begin
  m := public.santa_admin_member(p_token);

  select array_agg(id order by random()) into v_order
  from public.santa_members
  where event_id = m.event_id and id = any(p_players);

  if coalesce(array_length(v_order, 1), 0) < 2 then
    raise exception 'not_enough_players';
  end if;

  delete from public.santa_game_log where event_id = m.event_id;
  delete from public.santa_game_gifts where event_id = m.event_id;
  delete from public.santa_games where event_id = m.event_id;

  insert into public.santa_games (event_id, turn_order, next_index, current_member)
  values (m.event_id, v_order, 2, v_order[1]);

  return public.santa_game_json(m.event_id);
end $$;

-- Head elf: the current player unwraps a new gift from the pile.
create or replace function public.santa_admin_game_open(p_token uuid, p_version int, p_label text)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m       public.santa_members;
  g       public.santa_games;
  v_seq   int;
  v_label text;
  v_total int;
begin
  m := public.santa_admin_member(p_token);
  g := public.santa_game_for_move(m.event_id, p_version);
  v_total := array_length(g.turn_order, 1);

  select count(*) + 1 into v_seq from public.santa_game_gifts where event_id = m.event_id;
  v_label := left(coalesce(nullif(btrim(coalesce(p_label, '')), ''), 'Gift #' || v_seq), 60);

  insert into public.santa_game_log (event_id, kind, actor, label, snapshot)
  values (m.event_id, 'open', g.current_member, v_label, public.santa_game_snapshot(g));

  insert into public.santa_game_gifts (event_id, seq, label, opened_by, holder)
  values (m.event_id, v_seq, v_label, g.current_member, g.current_member);

  if v_seq >= v_total then
    update public.santa_games
       set status = 'done', current_member = null, blocked_gift = null, finished_at = now(), version = version + 1
     where event_id = m.event_id;
  else
    update public.santa_games
       set current_member = turn_order[next_index], next_index = next_index + 1, blocked_gift = null, version = version + 1
     where event_id = m.event_id;
  end if;

  return public.santa_game_json(m.event_id);
end $$;

-- Head elf: the current player steals an opened gift. The robbed person plays next.
create or replace function public.santa_admin_game_steal(p_token uuid, p_version int, p_gift_id uuid)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
  g public.santa_games;
  x public.santa_game_gifts;
begin
  m := public.santa_admin_member(p_token);
  g := public.santa_game_for_move(m.event_id, p_version);

  select * into x from public.santa_game_gifts where id = p_gift_id and event_id = m.event_id for update;
  if not found then
    raise exception 'no_such_gift';
  end if;
  if x.holder = g.current_member then
    raise exception 'own_gift';
  end if;
  if x.steals >= g.max_steals then
    raise exception 'gift_locked';
  end if;
  if x.id = g.blocked_gift then
    raise exception 'no_steal_back';
  end if;

  insert into public.santa_game_log (event_id, kind, actor, victim, gift_id, label, snapshot)
  values (m.event_id, 'steal', g.current_member, x.holder, x.id, x.label, public.santa_game_snapshot(g));

  update public.santa_game_gifts set holder = g.current_member, steals = steals + 1 where id = x.id;
  update public.santa_games
     set current_member = x.holder, blocked_gift = x.id, version = version + 1
   where event_id = m.event_id;

  return public.santa_game_json(m.event_id);
end $$;

-- Head elf: take back the last move.
create or replace function public.santa_admin_game_undo(p_token uuid)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m      public.santa_members;
  g      public.santa_games;
  l      public.santa_game_log;
  v_prev public.santa_games;
begin
  m := public.santa_admin_member(p_token);
  select * into g from public.santa_games where event_id = m.event_id for update;
  if not found then
    raise exception 'no_game';
  end if;
  select * into l from public.santa_game_log where event_id = m.event_id order by id desc limit 1;
  if not found then
    raise exception 'nothing_to_undo';
  end if;

  v_prev := jsonb_populate_record(null::public.santa_games, l.snapshot -> 'game');
  delete from public.santa_game_gifts where event_id = m.event_id;
  insert into public.santa_game_gifts
  select * from jsonb_populate_recordset(null::public.santa_game_gifts, l.snapshot -> 'gifts');

  update public.santa_games
     set status = v_prev.status, turn_order = v_prev.turn_order, next_index = v_prev.next_index,
         current_member = v_prev.current_member, blocked_gift = v_prev.blocked_gift,
         finished_at = v_prev.finished_at, version = g.version + 1
   where event_id = m.event_id;
  delete from public.santa_game_log where id = l.id;

  return public.santa_game_json(m.event_id);
end $$;

-- Head elf: wipe the game and go back to the start screen.
create or replace function public.santa_admin_game_reset(p_token uuid)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare
  m public.santa_members;
begin
  m := public.santa_admin_member(p_token);
  delete from public.santa_game_log where event_id = m.event_id;
  delete from public.santa_game_gifts where event_id = m.event_id;
  delete from public.santa_games where event_id = m.event_id;
  return public.santa_game_json(m.event_id);
end $$;

grant execute on function
  public.santa_game_state(uuid),
  public.santa_admin_game_start(uuid, uuid[]),
  public.santa_admin_game_open(uuid, int, text),
  public.santa_admin_game_steal(uuid, int, uuid),
  public.santa_admin_game_undo(uuid),
  public.santa_admin_game_reset(uuid)
to anon, authenticated;

notify pgrst, 'reload schema';
