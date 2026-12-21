-- Lumora AI players — TEST ONLY. Additive: new tables/functions with prefixes lumora_ai_ / lumora_t_.
-- Touches no live table (players, seats, rooms, events, clubs, jackpots, coinman, bets).
create table if not exists lumora_ai_players(
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  avatar text not null,
  chips bigint not null check (chips>=0),
  level int not null default 99,
  club bigint check (club is null),           -- AI players never join a club
  is_ai boolean not null default true check (is_ai),
  spins bigint not null default 0, wagered bigint not null default 0, won bigint not null default 0,
  created_at timestamptz not null default now());
create table if not exists lumora_t_rooms(
  id bigserial primary key, slot text not null, room_no int not null, last_tick timestamptz not null default now()-interval '1 hour',
  created_at timestamptz not null default now(), unique(slot,room_no));
create table if not exists lumora_t_seats(
  room_id bigint not null references lumora_t_rooms(id) on delete cascade,
  seat int not null check (seat between 0 and 4),
  player_id uuid not null, is_ai boolean not null,
  joined_at timestamptz not null default now(), last_active timestamptz not null default now(),
  primary key(room_id,seat), unique(player_id));
create table if not exists lumora_t_events(
  id bigserial primary key, room_id bigint not null, player_id uuid not null, is_ai boolean not null,
  kind text not null, bet bigint not null default 0, win bigint not null default 0, created_at timestamptz not null default now());
create index if not exists lumora_t_events_room on lumora_t_events(room_id,id desc);
create table if not exists lumora_t_dist(engine text not null, idx int not null, mult numeric not null, primary key(engine,idx));
alter table lumora_ai_players enable row level security;
alter table lumora_t_rooms enable row level security;
alter table lumora_t_seats enable row level security;
alter table lumora_t_events enable row level security;
alter table lumora_t_dist enable row level security;

create or replace function lumora_t_slot_ok(p text) returns boolean language sql immutable as
$$ select p = any(array['pl','lf','aa','sb','se','eb','mm','es','df','cc','hs','ww','dd','hm','gp','mp','sk','ro','or','cf','vl']) $$;

create or replace function lumora_t_bets() returns bigint[] language sql immutable as
$$ select array[1000,2500,5000,10000,25000,50000,100000,250000]::bigint[] $$;

-- Human joins a test room. Humans have priority: if every seat is taken, an AI player gives up its seat.
create or replace function lumora_t_join(p_token text, p_slot text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid := lumora_me(p_token); v_room lumora_t_rooms; v_seat int; v_no int; v_ai uuid;
begin
  if v_id is null then raise exception 'auth'; end if;
  if not lumora_t_slot_ok(p_slot) then raise exception 'not_a_test_room'; end if;
  perform pg_advisory_xact_lock(hashtext('lumora_t_join:'||p_slot));
  delete from lumora_t_seats where player_id=v_id;
  delete from lumora_t_seats where not is_ai and last_active < now()-interval '15 minutes';
  select r.* into v_room from lumora_t_rooms r
   where r.slot=p_slot and (select count(*) from lumora_t_seats s where s.room_id=r.id and not s.is_ai)<5
   order by (select count(*) from lumora_t_seats s where s.room_id=r.id and not s.is_ai) desc, r.id limit 1 for update;
  if v_room.id is null then
    select coalesce(max(room_no),0)+1 into v_no from lumora_t_rooms where slot=p_slot;
    insert into lumora_t_rooms(slot,room_no) values(p_slot,v_no) returning * into v_room;
  end if;
  select min(g) into v_seat from generate_series(0,4) g where g not in (select seat from lumora_t_seats where room_id=v_room.id);
  if v_seat is null then  -- full: the AI player who joined last makes room
    select seat,player_id into v_seat,v_ai from lumora_t_seats where room_id=v_room.id and is_ai order by joined_at desc limit 1;
    delete from lumora_t_seats where room_id=v_room.id and seat=v_seat;
    insert into lumora_t_events(room_id,player_id,is_ai,kind) values(v_room.id,v_ai,true,'leave_for_human');
  end if;
  insert into lumora_t_seats(room_id,seat,player_id,is_ai) values(v_room.id,v_seat,v_id,false);
  insert into lumora_t_events(room_id,player_id,is_ai,kind) values(v_room.id,v_id,false,'join');
  return jsonb_build_object('room',v_room.id,'room_no',v_room.room_no,'slot',v_room.slot,'seat',v_seat);
end $$;

create or replace function lumora_t_leave(p_token text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid := lumora_me(p_token); r bigint;
begin
  if v_id is null then return; end if;
  delete from lumora_t_seats where player_id=v_id returning room_id into r;
  if r is not null then insert into lumora_t_events(room_id,player_id,is_ai,kind) values(r,v_id,false,'leave'); end if;
end $$;

-- Advances AI behaviour in the caller's room (at most every 2 s) and returns the room state.
create or replace function lumora_t_tick(p_token text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid := lumora_me(p_token); v_room lumora_t_rooms; s record; a record; g int; v_bet bigint; v_win bigint; v_eng text; v_last bigint;
begin
  if v_id is null then raise exception 'auth'; end if;
  update lumora_t_seats set last_active=now() where player_id=v_id;
  select r.* into v_room from lumora_t_rooms r join lumora_t_seats x on x.room_id=r.id where x.player_id=v_id;
  if v_room.id is null then raise exception 'not_seated'; end if;
  select max(id) into v_last from lumora_t_events where room_id=v_room.id;
  -- only one caller advances the room per 2 s; others just read
  update lumora_t_rooms set last_tick=now() where id=v_room.id and last_tick < now()-interval '2 seconds' returning * into v_room;
  if v_room.id is not null then
    v_eng := case when v_room.slot='vl' then 'vl' else 'test' end;
    -- AI players leave now and then (never during the first minute)
    for s in select * from lumora_t_seats where room_id=v_room.id and is_ai and joined_at < now()-interval '60 seconds' loop
      if random()<0.04 then delete from lumora_t_seats where room_id=v_room.id and seat=s.seat;
        insert into lumora_t_events(room_id,player_id,is_ai,kind) values(v_room.id,s.player_id,true,'leave'); end if;
    end loop;
    -- empty seats fill slowly with idle AI players
    for g in select x from generate_series(0,4) x where x not in (select seat from lumora_t_seats where room_id=v_room.id) loop
      if random()<0.35 then
        select p.* into a from lumora_ai_players p where not exists(select 1 from lumora_t_seats z where z.player_id=p.id) and p.chips>=1000
          order by random() limit 1 for update skip locked;
        if a.id is not null then
          insert into lumora_t_seats(room_id,seat,player_id,is_ai) values(v_room.id,g,a.id,true) on conflict do nothing;
          if found then insert into lumora_t_events(room_id,player_id,is_ai,kind) values(v_room.id,a.id,true,'join'); end if;
        end if;
      end if;
    end loop;
    -- seated AI players spin with the same odds as the room (sampled from the simulated win distribution)
    for s in select * from lumora_t_seats where room_id=v_room.id and is_ai loop
      if random()<0.7 then
        select p.* into a from lumora_ai_players p where p.id=s.player_id for update;
        select b into v_bet from unnest(lumora_t_bets()) b where b <= greatest(a.chips/40,1000) order by random() limit 1;
        v_bet := coalesce(v_bet,1000);
        if a.chips < v_bet then
          delete from lumora_t_seats where room_id=v_room.id and seat=s.seat;
          update lumora_ai_players set chips=50000+floor(random()*2000000)::bigint where id=a.id;   -- virtual refill, no purchase
          insert into lumora_t_events(room_id,player_id,is_ai,kind) values(v_room.id,a.id,true,'leave');
        else
          select round(v_bet*mult) into v_win from lumora_t_dist where engine=v_eng and idx=floor(random()*10000)::int;
          update lumora_ai_players set chips=chips-v_bet+v_win, spins=spins+1, wagered=wagered+v_bet, won=won+v_win where id=a.id;
          insert into lumora_t_events(room_id,player_id,is_ai,kind,bet,win) values(v_room.id,a.id,true,'spin',v_bet,v_win);
        end if;
      end if;
    end loop;
  end if;
  return lumora_t_state(v_id);
end $$;

create or replace function lumora_t_state(p_id uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with me as (select room_id from lumora_t_seats where player_id=p_id)
  select jsonb_build_object(
    'room',(select jsonb_build_object('id',r.id,'slot',r.slot,'no',r.room_no) from lumora_t_rooms r where r.id=(select room_id from me)),
    'seats',coalesce((select jsonb_agg(jsonb_build_object('seat',s.seat,'id',s.player_id,'me',s.player_id=p_id,'ai',s.is_ai,
        'name',coalesce(a.name,p.name),'avatar',a.avatar,'level',case when s.is_ai then a.level end,'chips',case when s.is_ai then a.chips end) order by s.seat)
      from lumora_t_seats s left join lumora_ai_players a on a.id=s.player_id and s.is_ai left join lumora_players p on p.id=s.player_id and not s.is_ai
      where s.room_id=(select room_id from me)),'[]'::jsonb),
    'events',coalesce((select jsonb_agg(e order by e.id) from (select id,player_id,kind,bet,win from lumora_t_events
      where room_id=(select room_id from me) and created_at>now()-interval '6 seconds' order by id desc limit 20) e),'[]'::jsonb)) $$;

revoke all on function lumora_t_state(uuid) from public, anon, authenticated;
grant execute on function lumora_t_join(text,text), lumora_t_leave(text), lumora_t_tick(text) to anon, authenticated;
