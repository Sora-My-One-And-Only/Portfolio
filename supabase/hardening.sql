-- Apply after portfolio.sql and admin.sql, once the owner has verified their email.
begin;
set local lock_timeout = '5s';

-- Bind the verified identity as well as the address. Never rebind on reruns.
alter table portfolio_private.admin_access add column if not exists owner_id uuid;
update portfolio_private.admin_access a set owner_id = (
  select id from auth.users where lower(email)=lower(a.email)
    and email_confirmed_at is not null and deleted_at is null
) where owner_id is null;
do $$
begin
  if not exists (select 1 from portfolio_private.admin_access a join auth.users u
    on u.id=a.owner_id and lower(u.email)=lower(a.email) and u.email_confirmed_at is not null)
    then raise exception 'Verified owner required'; end if;
end;
$$;
alter table portfolio_private.admin_access alter column owner_id set not null;

create table if not exists portfolio_private.budgets (
  bucket timestamptz not null, category text not null, client bytea not null,
  hits integer not null, primary key (bucket,category,client)
);
alter table portfolio_private.budgets enable row level security;
create table if not exists portfolio_private.rate_key (
  singleton boolean primary key default true check(singleton),
  salt uuid not null default gen_random_uuid()
);
alter table portfolio_private.rate_key enable row level security;
insert into portfolio_private.rate_key default values on conflict do nothing;

-- Bound concurrent increments. Request identifiers never include a stored IP address.
create or replace function portfolio_private.consume(t timestamptz, kind text, k bytea, cap integer)
returns void language plpgsql set search_path='' as $$
begin
  insert into portfolio_private.budgets as b values (t,kind,k,1)
    on conflict (bucket,category,client) do update set hits=b.hits+1 where b.hits < cap;
  if not found then raise sqlstate 'PT429' using message='Too many requests'; end if;
end;
$$;

create or replace function portfolio_private.throttle(kind text)
returns void language plpgsql set search_path='' as $$
declare
  h jsonb := coalesce(nullif(current_setting('request.headers', true),'')::jsonb,'{}');
  t timestamptz := date_bin(interval '5 minutes',statement_timestamp(),timestamptz '2000-01-01 00:00+00');
  addr inet;
  k bytea;
begin
  if (h->>'origin') is distinct from 'https://sora-my-one-and-only.github.io'
    then raise exception 'Invalid origin' using errcode='42501'; end if;
  begin
    addr := trim(coalesce(nullif(h->>'cf-connecting-ip',''),split_part(h->>'x-forwarded-for',',',1)))::inet;
  exception when invalid_text_representation then addr := null;
  end;
  if family(addr)=6 then addr := network(set_masklen(addr,64)); end if;
  select sha256(convert_to(salt::text || ':' || extract(epoch from t)::text || ':' ||
    coalesce(host(addr),'unknown'),'UTF8')) into strict k from portfolio_private.rate_key;
  perform portfolio_private.consume(t,kind,k,case kind when 'like' then 24 when 'visit' then 30 else 120 end);
  perform portfolio_private.consume(t,'total',''::bytea,1200);
end;
$$;

-- Only the wrappers are accessible through the Data API.
do $$
begin
  if to_regprocedure('portfolio_private.portfolio_record(text,text,uuid,boolean)') is null then
    alter function public.portfolio_record(text,text,uuid,boolean) set schema portfolio_private;
    alter function public.portfolio_visit(uuid,text) set schema portfolio_private;
    alter function public.portfolio_dashboard(integer) set schema portfolio_private;
  end if;
end;
$$;
create or replace function public.portfolio_record(p_item text,p_action text,p_token uuid,p_active boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if p_action is null or p_action not in ('view','finish','like') or octet_length(p_item)>140
    then raise exception 'Invalid event' using errcode='22023'; end if;
  perform portfolio_private.throttle(case when p_action='like' then 'like' else 'read' end);
  perform portfolio_private.portfolio_record(p_item,p_action,p_token,p_active);
end;
$$;
create or replace function public.portfolio_visit(p_token uuid,p_source text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform portfolio_private.throttle('visit');
  perform portfolio_private.portfolio_visit(p_token,p_source);
end;
$$;

create or replace function public.portfolio_dashboard(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not exists (
    select 1 from portfolio_private.admin_access a join auth.sessions s on s.user_id=a.owner_id
    where a.owner_id=auth.uid() and s.id::text=(auth.jwt()->>'session_id')
      and (s.not_after is null or s.not_after>now())
  ) then raise exception 'Owner only' using errcode='42501'; end if;
  return portfolio_private.portfolio_dashboard(p_days);
end;
$$;

revoke all on function public.portfolio_stats() from public, anon, authenticated;
revoke all on function public.portfolio_record(text,text,uuid,boolean),
  public.portfolio_visit(uuid,text), public.portfolio_dashboard(integer) from public, anon, authenticated;
grant execute on function public.portfolio_record(text,text,uuid,boolean),public.portfolio_visit(uuid,text) to anon;
grant execute on function public.portfolio_dashboard(integer) to authenticated;
revoke all on schema portfolio_private from public, anon, authenticated;
revoke all on all tables in schema portfolio_private from public, anon, authenticated;
revoke all on all functions in schema portfolio_private from public, anon, authenticated;
commit;
