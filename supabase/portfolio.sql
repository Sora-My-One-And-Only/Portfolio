-- Supabase SQL Editor で一度実行。管理者の UUID は別途登録する。
begin;
do $$
begin
  if to_regprocedure('portfolio_private.throttle(text)') is not null then
    raise exception 'Already hardened. Use incremental migrations, not bootstrap scripts.';
  end if;
end;
$$;
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public, anon, authenticated;

create table if not exists portfolio_private.owners (
  id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists portfolio_private.events (
  item text not null,
  action text not null check (action in ('view','finish','like','helpful','play','curious')),
  token uuid not null,
  created_at timestamptz not null default now(),
  primary key (item, action, token)
);
alter table portfolio_private.owners enable row level security;
alter table portfolio_private.events enable row level security;
revoke all on portfolio_private.owners, portfolio_private.events from public, anon, authenticated;

-- 投稿専用。匿名の呼び出しには集計や既存データを返さない。
create or replace function public.portfolio_record(p_item text, p_action text, p_token uuid, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_item is null or length(p_item) > 140 or p_token is null or p_active is null
    or p_item !~ '^((work|analysis|deck):[a-z0-9-]+|idea:[0-9-]+|photo:interests/(photo|travel|mountain)/[a-zA-Z0-9_-]+[.]webp)$'
    or p_action is null or p_action not in ('view','finish','like')
    or (p_action = 'view' and p_item !~ '^(analysis|deck|work):')
    or (p_action = 'finish' and p_item !~ '^(analysis|deck):')
    or (p_action in ('view','finish') and not p_active)
    or (p_action not in ('view','finish') and p_item like 'deck:%')
  then raise exception 'Invalid event' using errcode = '22023';
  end if;
  if p_active then
    -- 最終ページ到達の通信が先に届いても閲覧数を重複させない。
    if p_action = 'finish' then
      insert into portfolio_private.events(item,action,token)
        values (p_item, 'view', p_token) on conflict do nothing;
    end if;
    insert into portfolio_private.events(item,action,token)
      values (p_item, p_action, p_token) on conflict do nothing;
  else
    delete from portfolio_private.events where item=p_item and action=p_action and token=p_token;
  end if;
end;
$$;
revoke all on function public.portfolio_record(text,text,uuid,boolean) from public, anon, authenticated;
grant execute on function public.portfolio_record(text,text,uuid,boolean) to anon;

create or replace function public.portfolio_stats()
returns table (item text, views bigint, finished bigint, "like" bigint, helpful bigint, play bigint, curious bigint)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from portfolio_private.owners o where o.id = auth.uid()) then
    raise exception 'Owner only' using errcode = '42501';
  end if;
  return query select e.item,
    count(*) filter (where e.action='view'),
    count(*) filter (where e.action='finish'),
    count(*) filter (where e.action='like'),
    count(*) filter (where e.action='helpful'),
    count(*) filter (where e.action='play'),
    count(*) filter (where e.action='curious')
  from portfolio_private.events e group by e.item order by 2 desc;
end;
$$;
revoke all on function public.portfolio_stats() from public, anon, authenticated;
grant execute on function public.portfolio_stats() to authenticated;
commit;
