begin;
-- Only aggregate queue health is exposed. Recipients and message bodies stay private.
create or replace function public.staff_notification_status()
returns table(pending bigint, exhausted bigint, accepted bigint, oldest_pending_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (select backend_private.staff_has_permission('staff:manage')) then
    raise exception 'Administrator access required' using errcode='42501';
  end if;
  return query select
    count(*) filter (where j.completed_at is null and j.attempts < 5),
    count(*) filter (where j.completed_at is null and j.attempts >= 5),
    count(*) filter (where j.completed_at is not null),
    min(j.created_at) filter (where j.completed_at is null)
  from backend_private.notification_jobs j;
end;
$$;
revoke all on function public.staff_notification_status() from public, anon;
grant execute on function public.staff_notification_status() to authenticated;
commit;
