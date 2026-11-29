begin;
-- Public beta: protected grants and global events. No client writes to these tables.
create table if not exists public.rng_beta_grants(uid uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.rng_beta_events(id bigint generated always as identity primary key, kind text not null, payload text not null default '', starts_at timestamptz not null default now(), ends_at timestamptz not null);
create table if not exists public.rng_beta_cooldowns(kind text primary key, until_at timestamptz not null);
alter table public.rng_beta_grants enable row level security;
alter table public.rng_beta_events enable row level security;
alter table public.rng_beta_cooldowns enable row level security;
revoke all on public.rng_beta_grants,public.rng_beta_events,public.rng_beta_cooldowns from public,anon,authenticated;
grant select on public.rng_beta_grants,public.rng_beta_events,public.rng_beta_cooldowns to authenticated;
drop policy if exists beta_grant_read on public.rng_beta_grants;
create policy beta_grant_read on public.rng_beta_grants for select to authenticated using(uid=auth.uid() or auth.uid()='f4ce8a9d-4c39-4a26-9ad7-60470952a874');
drop policy if exists beta_event_read on public.rng_beta_events;
create policy beta_event_read on public.rng_beta_events for select to authenticated using(true);
drop policy if exists beta_cd_read on public.rng_beta_cooldowns;
create policy beta_cd_read on public.rng_beta_cooldowns for select to authenticated using(true);
create or replace function public.rng_beta_action(action text, target text default '') returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); dev boolean; t timestamptz; cd int; dur int; k text:=action;
begin
 if u is null then raise exception 'Sign in required'; end if;
 dev:=u='f4ce8a9d-4c39-4a26-9ad7-60470952a874';
 if action in ('grant','revoke') then
  if not dev then raise exception 'Developer only';end if;
  if action='grant' then insert into public.rng_beta_grants values(target::uuid) on conflict do nothing;else delete from public.rng_beta_grants where uid=target::uuid;end if;return;
 end if;
 if action='realm' then
  if not dev then raise exception 'Developer only';end if;
  dur:=case target when 'Normal' then 1 when 'Factory' then 300 when 'Prison' then 300 when 'Cognitohazard' then 240 when 'Abyss' then 240 when 'Blood' then 180 when 'Ethereal' then 180 when 'Purgatory' then 180 when 'Void' then 120 when 'Divinity' then 120 when 'Oblivion' then 300 when 'UNDEFINED' then 120 else null end;cd:=10;
 else
  if not dev and not exists(select 1 from public.rng_beta_grants where uid=u) then raise exception 'Card required';end if;
  cd:=case action when 'luck' then 900 when 'mutation' then 900 when 'speed' then 600 when 'merchant' then 1200 when 'undefined' then 1800 when 'overload' then 3600 else null end;
  dur:=case action when 'merchant' then 300 when 'undefined' then 120 when 'overload' then 8 else 60 end;
  target:='';if action='undefined' then k:='realm';target:='UNDEFINED';end if;
 end if;
 if cd is null or dur is null then raise exception 'Invalid event';end if;
 perform pg_advisory_xact_lock(913742);
 t:=clock_timestamp();
 if exists(select 1 from public.rng_beta_cooldowns where kind=action and until_at>t) then raise exception 'Ability on cooldown';end if;
 if k='realm' then update public.rng_beta_events set ends_at=t where kind='realm' and ends_at>t;end if;
 insert into public.rng_beta_cooldowns values(action,t+make_interval(secs=>cd)) on conflict(kind) do update set until_at=excluded.until_at;
 insert into public.rng_beta_events(kind,payload,starts_at,ends_at) values(k,target,t,t+make_interval(secs=>dur));
end $$;
revoke all on function public.rng_beta_action(text,text) from public,anon;
grant execute on function public.rng_beta_action(text,text) to authenticated;
do $$ begin if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='rng_beta_events') then alter publication supabase_realtime add table public.rng_beta_events;end if;end $$;
-- No untrusted client scores are published. Future authoritative leaderboard rows must use this exclusion.
create or replace function public.rng_beta_rank_eligible(player uuid) returns boolean language sql immutable as $$ select player is not null and player <> 'f4ce8a9d-4c39-4a26-9ad7-60470952a874'::uuid $$;

-- Authoritative beta economy; no browser save imports.
create table if not exists public.rng_beta_players(uid uuid primary key references auth.users(id) on delete cascade, rolls bigint not null default 0, fragments bigint not null default 0, next_roll timestamptz not null default now(), items jsonb not null default '{}');
create table if not exists public.rng_beta_cards(id bigint generated always as identity primary key, uid uuid not null references auth.users(id) on delete cascade, name text not null, odds bigint not null, mutation text not null, art text);
alter table public.rng_beta_players enable row level security;
alter table public.rng_beta_cards enable row level security;
revoke all on public.rng_beta_players,public.rng_beta_cards from public,anon,authenticated;
grant select on public.rng_beta_players,public.rng_beta_cards to authenticated;
drop policy if exists beta_player_read on public.rng_beta_players;
create policy beta_player_read on public.rng_beta_players for select to authenticated using(uid=auth.uid());
drop policy if exists beta_card_read on public.rng_beta_cards;
create policy beta_card_read on public.rng_beta_cards for select to authenticated using(uid=auth.uid());
create or replace function public.rng_beta_tick() returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare t timestamptz; r double precision; i int; names text[]:=array['Factory','Prison','Cognitohazard','Abyss','Blood','Ethereal','Purgatory','Void','Divinity','Oblivion']; odds int[]:=array[5,8,15,25,40,75,150,350,1000,50000]; durations int[]:=array[300,300,240,240,180,180,180,120,120,300];
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 perform pg_advisory_xact_lock(913742); t:=clock_timestamp();
 if exists(select 1 from public.rng_beta_cooldowns where kind='natural' and until_at>t) then return; end if;
 insert into public.rng_beta_cooldowns values('natural',t+interval '3 minutes') on conflict(kind) do update set until_at=excluded.until_at;
 if exists(select 1 from public.rng_beta_events where kind='realm' and ends_at>t) then return;end if;
 r:=random();for i in reverse 10..1 loop r:=r-1.0/odds[i];if r<0 then insert into public.rng_beta_events(kind,payload,starts_at,ends_at) values('realm',names[i],t,t+make_interval(secs=>durations[i]));exit;end if;end loop;
end $$;
create or replace function public.rng_beta_play(op text, arg text default '') returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); p public.rng_beta_players; c public.rng_beta_cards; t timestamptz; realm text; l record; chosen record; luck double precision; speed double precision; q double precision; remaining double precision:=1; r double precision; m text:='Normal'; w double precision[]; total double precision; boost double precision; i int; price int; target text; dur int; names text[]:=array['Normal','Shiny','Golden','Corrupted','Ethereal','Void'];
begin
 if u is null then raise exception 'Sign in required';end if;
 perform pg_advisory_xact_lock(913742); t:=clock_timestamp();
 insert into public.rng_beta_players(uid) values(u) on conflict do nothing;
 select * into p from public.rng_beta_players where uid=u for update;
 select payload into realm from public.rng_beta_events where kind='realm' and ends_at>t order by id desc limit 1;realm:=coalesce(realm,'Normal');
 if op='roll' then
  if p.next_roll>t then raise exception 'Roll cooldown';end if;
  if (select count(*) from public.rng_beta_cards where uid=u)>=25 then raise exception 'Inventory full';end if;
  luck:=case realm when 'Abyss' then 2 when 'Blood' then 2 when 'Ethereal' then 1.5 when 'Void' then 2 when 'Divinity' then 25 when 'Oblivion' then 25 when 'UNDEFINED' then 100 else 1 end;
  if exists(select 1 from public.rng_beta_events where kind='luck' and ends_at>t) then luck:=luck*100;end if;
  if (p.rolls+1)%(case realm when 'Factory' then 7 when 'Oblivion' then 5 when 'UNDEFINED' then 3 else 10 end)=0 then luck:=luck*2*(case realm when 'Prison' then 3 when 'Cognitohazard' then 2 else 1 end);end if;
  if realm='Cognitohazard' then r:=random();luck:=luck*(case when r<.1 then .5 when r<.6 then 1 when r<.9 then 2 when r<.99 then 5 else 25 end);end if;
  if realm='UNDEFINED' and random()<.01 then luck:=luck*100;end if;
  if realm='Oblivion' and exists(select 1 from public.rng_beta_events where kind='realm' and payload='Oblivion' and ends_at>t and ends_at<=t+interval '30 seconds') then luck:=luck*2;end if;
  r:=random();
  for l in select a.name,a.image_url,coalesce((jsonb_build_object('i can count',2,'natsuki v2',3,'union ii',5,'lemon juice',8,'union',12,'reunion',18,'deviate neverclear',25,'canahine hp',35,'memory haze',50,'turix',75,'n4na',100,'katilic struggle',150,'arret',250,'how to make level 2026',400,'corrupted circles',600,'seasons',900,'phonk kirklex ii',1200,'diabolicstep',1800,'sakupen druski',2500,'union iii',10000,'heartline',15000,'berserk',20000,'sayonara sayori',30000,'faithless',35000,'mania',50000,'sever',65000,'sociopathy',85000,'the panopticon',100000,'pulverize',250000,'omniwave',2500000,'torture',10000000,'lethargy',8000)->>lower(a.name))::bigint,greatest(2,round((case when b.slug='impossible' then 2500000.0 else 10000.0 end)/greatest(1,a.position)^2)::bigint)) as odds,b.slug from public.levels a join public.lists b on a.list_id=b.id where upper(a.name)<>'ZER0ZER0ZER0' order by odds desc,a.name loop
   chosen:=l; q:=luck/l.odds; q:=q*case when realm='Factory' and lower(l.name)='pulverize' then 15 when realm='Prison' and lower(l.name)='the panopticon' then 20 when realm='Cognitohazard' and lower(l.name)='sociopathy' then 20 when realm='Cognitohazard' and lower(l.name)='mania' then 15 when realm='Abyss' and lower(l.name)='omniwave' then 30 when realm='Abyss' and l.odds>=10000 then 2 when realm='Purgatory' and lower(l.name)='torture' then 50 when realm='Purgatory' and lower(l.name)='omniwave' then 5 when realm='Oblivion' then (case when l.odds>=10000 then 5 else 1 end)*(case when l.slug='impossible' then 5 else 1 end) when realm='UNDEFINED' and l.odds>=10000 then 10 else 1 end;
   if q>0.1 then q:=0.1+0.8*(q-0.1)/(q+0.7);end if;q:=least(remaining*.95,q);r:=r-q;remaining:=remaining-q;exit when r<0;
  end loop;
  if not found then raise exception 'No levels';end if;
  boost:=case when exists(select 1 from public.rng_beta_events where kind='mutation' and ends_at>t) then 100 else 1 end;
  w:=array[.01,.002,.0004,.0001,.00001]::double precision[];
  for i in 1..5 loop w[i]:=w[i]*boost*case realm when 'UNDEFINED' then 100 when 'Abyss' then 2 when 'Oblivion' then (array[10,15,25,50,100])[i] when 'Blood' then case when i=3 then 25 else 1 end when 'Ethereal' then case when i=4 then 50 when i=1 then 3 else 1 end when 'Void' then case when i=5 then 100 when i=4 then 5 else 1 end when 'Divinity' then case when i=2 then 15 else 1 end when 'Purgatory' then case when i=3 then 10 else 1 end when 'Cognitohazard' then case when i=3 then 3 else 1 end else 1 end;end loop;
  select sum(x) into total from unnest(w) x;r:=random();if r<(case when total<=.01251 then total else least(.85,total/(.98749+total)) end) then r:=random()*total;for i in 1..5 loop r:=r-w[i];if r<0 then m:=names[i+1];exit;end if;end loop;end if;
  speed:=case realm when 'Factory' then 2 when 'Divinity' then 1.5 when 'Oblivion' then 4 when 'UNDEFINED' then 10 else 1 end;if exists(select 1 from public.rng_beta_events where kind='speed' and ends_at>t) then speed:=speed*10;end if;
  insert into public.rng_beta_cards(uid,name,odds,mutation,art) values(u,chosen.name,chosen.odds,m,chosen.image_url) returning * into c;
  update public.rng_beta_players set rolls=rolls+1,next_roll=t+make_interval(secs=>greatest(.1,2/speed)) where uid=u;return to_jsonb(c);
 elsif op='discard' then
  delete from public.rng_beta_cards where uid=u and id=arg::bigint returning * into c;if not found then raise exception 'Card not owned';end if;
  update public.rng_beta_players set fragments=fragments+floor((case when c.odds>=10000 then c.odds*.025 else greatest(1,round(sqrt(c.odds))) end)*(case c.mutation when 'Shiny' then 2 when 'Golden' then 5 when 'Corrupted' then 15 when 'Ethereal' then 35 when 'Void' then 100 else 1 end)*(case realm when 'Oblivion' then 10 when 'UNDEFINED' then 25 when 'Divinity' then 3 when 'Blood' then 2 when 'Factory' then 1.5 when 'Prison' then 1.5 else 1 end)*(case when realm='Blood' and c.mutation='Corrupted' then 3 when realm='Ethereal' and c.mutation='Ethereal' then 2 when realm='Void' and c.mutation='Void' then 2 when realm='Purgatory' and exists(select 1 from public.levels a join public.lists b on a.list_id=b.id where a.name=c.name and b.slug='impossible') then 3 else 1 end))::bigint where uid=u;
 elsif op='buy' then
  price:=case arg when 'Industrial Core' then 2500 when 'Prison Key' then 5000 when 'Cognitive Fragment' then 10000 when 'Infernal Heart' then 25000 when 'Void Singularity' then 100000 when 'Divine Intervention' then 250000 else null end;
  if price is null then raise exception 'Unknown item';end if;if realm='Divinity' then price:=floor(price*.75);end if;if p.fragments<price then raise exception 'Insufficient fragments';end if;
  update public.rng_beta_players set fragments=fragments-price,items=jsonb_set(items,array[arg],to_jsonb(coalesce((items->>arg)::int,0)+1)) where uid=u;
 elsif op='use' then
  target:=case arg when 'Industrial Core' then 'Factory' when 'Prison Key' then 'Prison' when 'Cognitive Fragment' then 'Cognitohazard' when 'Infernal Heart' then 'Purgatory' when 'Void Singularity' then 'Void' when 'Divine Intervention' then 'Divinity' else null end;
  if target is null or coalesce((p.items->>arg)::int,0)<1 or realm in ('Oblivion','UNDEFINED',target) then raise exception 'Item unavailable';end if;
  if exists(select 1 from public.rng_beta_cooldowns where kind in ('realm-item',arg) and until_at>t) then raise exception 'Realm cooldown';end if;
  dur:=case target when 'Factory' then 300 when 'Prison' then 300 when 'Cognitohazard' then 240 when 'Purgatory' then 180 else 120 end;
  update public.rng_beta_players set items=jsonb_set(items,array[arg],to_jsonb((items->>arg)::int-1)) where uid=u;
  update public.rng_beta_events set ends_at=t where kind='realm' and ends_at>t;
  insert into public.rng_beta_events(kind,payload,starts_at,ends_at) values('realm',target,t,t+make_interval(secs=>dur));
  insert into public.rng_beta_cooldowns values('realm-item',t+interval '2 minutes'),(arg,t+make_interval(secs=>case target when 'Void' then 600 when 'Divinity' then 900 else 300 end)) on conflict(kind) do update set until_at=excluded.until_at;
 elsif op<>'init' then raise exception 'Invalid operation';end if;
 return '{}'::jsonb;
end $$;
create or replace function public.rng_beta_leaderboard() returns table(player uuid,rolls bigint,collection numeric,rarest bigint) language sql security definer set search_path=public,pg_temp as $$ select p.uid,p.rolls,coalesce(sum(c.odds::numeric*case c.mutation when 'Shiny' then 2 when 'Golden' then 5 when 'Corrupted' then 15 when 'Ethereal' then 35 when 'Void' then 100 else 1 end),0),coalesce(max(c.odds),0) from public.rng_beta_players p left join public.rng_beta_cards c on c.uid=p.uid where auth.uid() is not null and public.rng_beta_rank_eligible(p.uid) group by p.uid,p.rolls order by p.rolls desc limit 100 $$;
revoke all on function public.rng_beta_tick(),public.rng_beta_play(text,text),public.rng_beta_leaderboard() from public,anon;
grant execute on function public.rng_beta_tick(),public.rng_beta_play(text,text),public.rng_beta_leaderboard() to authenticated;

commit;
