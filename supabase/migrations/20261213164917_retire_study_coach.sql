-- Retire external inference accounting. Preserve historical rows and all study records.
revoke execute on function public.reserve_study_coach(uuid, uuid, integer, integer, integer) from service_role;
revoke select, insert on public.study_coach_usage from service_role;
