-- Run after portfolio.sql. Only the database owner can set the allowed address.
begin;
do $$
begin
  if to_regprocedure('portfolio_private.throttle(text)') is not null then
    raise exception 'Already hardened. Use incremental migrations, not bootstrap scripts.';
  end if;
end;
$$;
create table if not exists portfolio_private.admin_access (
  singleton boolean primary key default true check (singleton),
  email text not null,
  traffic_url text check (traffic_url like 'https://dash.cloudflare.com/%')
);
create table if not exists portfolio_private.visits (
  token uuid primary key,
  started_at timestamptz not null default now(),
  source text not null,
  country text not null
);
alter table portfolio_private.admin_access enable row level security;
alter table portfolio_private.visits enable row level security;
revoke all on portfolio_private.admin_access, portfolio_private.visits from public, anon, authenticated;
create index if not exists visits_started_at on portfolio_private.visits(started_at);
create index if not exists events_created_at on portfolio_private.events(created_at);

-- Keep old rows but restrict new reactions to likes.
create or replace function portfolio_private.check_event()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.action not in ('like','view','finish') then
    raise exception 'Unsupported action' using errcode='22023';
  end if;
  return new;
end;
$$;
create or replace trigger check_event before insert on portfolio_private.events
for each row execute function portfolio_private.check_event();

create or replace function public.portfolio_visit(p_token uuid, p_source text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  region text := current_setting('request.headers',true)::jsonb ->> 'cf-ipcountry';
begin
  if p_source not in ('direct','github','search','social','other','qr') or p_source is null then
    raise exception 'Invalid source' using errcode = '22023';
  end if;
  insert into portfolio_private.visits(token,source,country)
    values(p_token,p_source,case when region ~ '^[A-Z]{2}$' then region else 'XX' end)
    on conflict do nothing;
end;
$$;
revoke all on function public.portfolio_visit(uuid,text) from public, anon, authenticated;
grant execute on function public.portfolio_visit(uuid,text) to anon;

create or replace function public.portfolio_dashboard(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  since_day date;
  since_ts timestamptz;
  traffic text;
begin
  if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid period'; end if;
  select a.traffic_url into traffic
  from portfolio_private.admin_access a
  join auth.users u on lower(u.email)=lower(a.email)
  where u.id=auth.uid() and u.email_confirmed_at is not null
    and not coalesce(u.is_anonymous,false) and u.deleted_at is null
    and coalesce(u.banned_until, '-infinity'::timestamptz) < now();
  if not found then raise exception 'Owner only' using errcode='42501'; end if;
  since_day := (now() at time zone 'Asia/Tokyo')::date - (p_days-1);
  since_ts := since_day::timestamp at time zone 'Asia/Tokyo';
  return (
    with sessions as (
      select (started_at at time zone 'Asia/Tokyo')::date as day, source, country
      from portfolio_private.visits where started_at >= since_ts
    ), activity as (
      select e.item, e.action, (e.created_at at time zone 'Asia/Tokyo')::date as day,
        e.action='view' and exists (
          select 1 from portfolio_private.events f
          where f.item=e.item and f.token=e.token and f.action='finish'
        ) as finished
      from portfolio_private.events e
      where e.created_at >= since_ts and e.action in ('view','like')
    ), items as (
      select item, count(*) filter (where action='view') as views,
        count(*) filter (where finished) as finished,
        count(*) filter (where action='like') as likes
      from activity group by item
    ), daily as (
      select d.day, coalesce(s.visits,0) as visits, coalesce(a.views,0) as views, coalesce(a.likes,0) as likes
      from (select since_day+i as day from generate_series(0,p_days-1) i) d
      left join (select day,count(*) as visits from sessions group by day) s using(day)
      left join (select day,count(*) filter (where action='view') as views,
        count(*) filter (where action='like') as likes from activity group by day) a using(day)
    )
    select jsonb_build_object(
      'updated',now(),'traffic',traffic,
      'first_visit',(select min(started_at) from portfolio_private.visits),
      'daily',(select jsonb_agg(d order by d.day) from daily d),
      'items',coalesce((select jsonb_agg(i order by i.views desc,i.likes desc) from items i),'[]'::jsonb),
      'sources',coalesce((select jsonb_object_agg(source,n) from (select source,count(*) n from sessions group by source) x),'{}'::jsonb),
      'regions',coalesce((select jsonb_object_agg(country,n) from (select country,count(*) n from sessions group by country) x),'{}'::jsonb)
    )
  );
end;
$$;
revoke all on function public.portfolio_dashboard(integer) from public, anon, authenticated;
grant execute on function public.portfolio_dashboard(integer) to authenticated;
commit;
