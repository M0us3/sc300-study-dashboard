create table public.study_records (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  id text not null check (length(id) between 1 and 160),
  kind text not null check (kind in ('lab', 'attempt', 'focus', 'quiz', 'coach')),
  value jsonb not null check (jsonb_typeof(value) = 'object' and octet_length(value::text) <= 24000),
  revision integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create unique index study_one_open_attempt
  on public.study_records (user_id, (value->>'labId'))
  where kind = 'attempt' and value->>'finishedAt' is null;

create unique index study_one_open_focus
  on public.study_records (user_id)
  where kind = 'focus' and value->>'finishedAt' is null;

create function public.study_record_updated() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at := now();
  new.revision := old.revision + 1;
  return new;
end;
$$;

create trigger study_record_updated before update on public.study_records
for each row execute function public.study_record_updated();

alter table public.study_records enable row level security;
revoke all on public.study_records from public, anon, authenticated;
grant select, insert, update (value, revision) on public.study_records to authenticated;
create policy study_record_read on public.study_records for select to authenticated
  using ((select auth.uid()) = user_id);
create policy study_record_insert on public.study_records for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy study_record_update on public.study_records for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table public.study_coach_usage (
  request_id uuid primary key,
  owner_id uuid not null,
  requested_at timestamptz not null default now(),
  reserved_microdollars integer not null check (reserved_microdollars > 0)
);
create index study_coach_usage_owner_time on public.study_coach_usage (owner_id, requested_at);
alter table public.study_coach_usage enable row level security;
revoke all on public.study_coach_usage from public, anon, authenticated;
grant select, insert on public.study_coach_usage to service_role;

create function public.reserve_study_coach(
  owner_uuid uuid, request_uuid uuid, reserve_cost integer, day_cap integer, month_cap integer
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  now_utc timestamp := clock_timestamp() at time zone 'UTC';
  month_start timestamptz := date_trunc('month', now_utc) at time zone 'UTC';
  day_start timestamptz := date_trunc('day', now_utc) at time zone 'UTC';
  used_today bigint;
  used_month bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended(owner_uuid::text, 491));
  if exists (select 1 from public.study_coach_usage where request_id = request_uuid) then
    return 'duplicate';
  end if;
  select count(*) filter (where requested_at >= day_start), coalesce(sum(reserved_microdollars), 0)
    into used_today, used_month
    from public.study_coach_usage where owner_id = owner_uuid and requested_at >= month_start;
  if used_today >= day_cap or used_month + reserve_cost > month_cap then
    return 'limit';
  end if;
  insert into public.study_coach_usage (request_id, owner_id, reserved_microdollars)
    values (request_uuid, owner_uuid, reserve_cost);
  return 'reserved';
end;
$$;

revoke all on function public.reserve_study_coach(uuid, uuid, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.reserve_study_coach(uuid, uuid, integer, integer, integer) to service_role;
