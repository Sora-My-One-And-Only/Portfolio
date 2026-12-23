-- 表版でうさぎに名乗った訪問者の記録。hardening.sql のあとに、SQL Editor で一度だけ実行する（やり直しても記録は消えない）。
begin;
do $$
begin
  if to_regprocedure('portfolio_private.throttle(text)') is null then
    raise exception 'Run portfolio.sql, admin.sql and hardening.sql first.';
  end if;
end;
$$;

create table if not exists portfolio_private.guests (
  token uuid primary key,
  name text not null default '' check (char_length(name) <= 20),
  origin text not null default '' check (char_length(origin) <= 30),
  country text not null default 'XX',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (name <> '' or origin <> '')
);
alter table portfolio_private.guests enable row level security;
revoke all on portfolio_private.guests from public, anon, authenticated;
create index if not exists guests_created_at on portfolio_private.guests(created_at);

-- 投稿専用。名前を教えたあとに会社名も教えると、同じ行に書き足す。
create or replace function public.portfolio_guest(p_token uuid, p_name text, p_origin text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  region text := coalesce(nullif(current_setting('request.headers',true),'')::jsonb,'{}') ->> 'cf-ipcountry';
begin
  if p_token is null or p_name is null or p_origin is null or (p_name = '' and p_origin = '')
    or char_length(p_name) > 20 or char_length(p_origin) > 30
    or p_name ~ '[[:cntrl:]]' or p_origin ~ '[[:cntrl:]]'
  then raise exception 'Invalid guest' using errcode = '22023';
  end if;
  -- 1 回の訪問で 2 回までしか送らないので、訪問の記録と同じ上限（5 分に 30 回）を分け合う。
  perform portfolio_private.throttle('visit');
  insert into portfolio_private.guests as g (token,name,origin,country)
    values (p_token,p_name,p_origin,case when region ~ '^[A-Z]{2}$' then region else 'XX' end)
    on conflict (token) do update set name=excluded.name, origin=excluded.origin, updated_at=now();
end;
$$;
revoke all on function public.portfolio_guest(uuid,text,text) from public, anon, authenticated;
grant execute on function public.portfolio_guest(uuid,text,text) to anon;

-- 閲覧は、ログイン中の管理者だけ（portfolio_dashboard と同じ条件）。
create or replace function public.portfolio_guests(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from portfolio_private.admin_access a
    join auth.users u on u.id=a.owner_id and lower(u.email)=lower(a.email)
    join auth.sessions s on s.user_id=a.owner_id
    where a.owner_id=auth.uid() and s.id::text=(auth.jwt()->>'session_id')
      and (s.not_after is null or s.not_after>now())
      and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and u.deleted_at is null
      and coalesce(u.banned_until,'-infinity'::timestamptz) < now()
  ) then raise exception 'Owner only' using errcode='42501'; end if;
  if p_days is null or p_days not in (7,30,90) then raise exception 'Invalid period'; end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',g.token,'name',g.name,'origin',g.origin,'country',g.country,'at',g.created_at
    ) order by g.created_at desc),'[]'::jsonb)
    from (
      select * from portfolio_private.guests
      where created_at >= ((now() at time zone 'Asia/Tokyo')::date - (p_days-1))::timestamp at time zone 'Asia/Tokyo'
      order by created_at desc limit 500
    ) g
  );
end;
$$;
revoke all on function public.portfolio_guests(integer) from public, anon, authenticated;
grant execute on function public.portfolio_guests(integer) to authenticated;

-- 画面で伝えているとおり、1 年たった記録は消す（pg_cron は maintenance.sql で有効になる）。
do $$
begin
  if exists (select 1 from pg_extension where extname='pg_cron') then
    perform cron.schedule('portfolio-guest-expiry','30 18 * * *',
      $job$delete from portfolio_private.guests where created_at < now() - interval '1 year'$job$);
  else
    raise notice 'pg_cron is not enabled. Run maintenance.sql, then run this file again.';
  end if;
end;
$$;
commit;
