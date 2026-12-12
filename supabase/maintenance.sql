-- Local recovery copies of reader data only. No login credentials or configuration.
begin;
create extension if not exists pg_cron;
create table if not exists portfolio_private.reader_snapshots (
  day date primary key, captured_at timestamptz not null default now(),
  events jsonb not null, visits jsonb not null
);
alter table portfolio_private.reader_snapshots enable row level security;
revoke all on portfolio_private.reader_snapshots from public, anon, authenticated;
create or replace function portfolio_private.snapshot_readers()
returns void language plpgsql set search_path='' as $$
declare
  today date := (now() at time zone 'Asia/Tokyo')::date;
  event_data jsonb;
  visit_data jsonb;
begin
  if exists(select 1 from portfolio_private.reader_snapshots where day=today) then return; end if;
  if pg_table_size('portfolio_private.events') + pg_table_size('portfolio_private.visits') > 32*1024*1024
    then raise exception 'Review snapshot storage capacity'; end if;
  select coalesce((select jsonb_agg(e) from portfolio_private.events e),'[]'::jsonb),
    coalesce((select jsonb_agg(v) from portfolio_private.visits v),'[]'::jsonb)
    into event_data, visit_data;
  if pg_column_size(event_data) + pg_column_size(visit_data) > 12*1024*1024
    then raise exception 'Review snapshot storage capacity'; end if;
  insert into portfolio_private.reader_snapshots(day,events,visits)
    values(today,event_data,visit_data) on conflict do nothing;
  delete from portfolio_private.reader_snapshots where day<today-6;
end;
$$;
revoke all on function portfolio_private.snapshot_readers() from public, anon, authenticated;
select portfolio_private.snapshot_readers();
select cron.schedule('portfolio-reader-nightly','15 18 * * *','select portfolio_private.snapshot_readers()');
select cron.schedule('portfolio-limit-cleanup','*/15 * * * *',
  $job$delete from portfolio_private.budgets where bucket < now() - interval '15 minutes'$job$);
commit;
