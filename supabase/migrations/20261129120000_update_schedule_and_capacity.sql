-- Sync experience_applications, book_experience_slot, and apply_for_experience
-- with the 2026-11-29 finalized operations specification:
--   * Operational schedule slots: 11:30 ~ 18:30 (all 8 experiences)
--   * Paid guest capacity: 1 ~ 4 people per booking / session

do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'experience_applications'
      and c.contype = 'c'
      and (
        pg_get_constraintdef(c.oid) ilike '%requested_time%'
        or pg_get_constraintdef(c.oid) ilike '%people%'
      )
  loop
    execute format('alter table public.experience_applications drop constraint if exists %I', constraint_name);
  end loop;
end
$$;

alter table public.experience_applications
  add constraint experience_applications_requested_time_check
    check (
      slot_id is not null
      or requested_time in (
        '10:00', '11:30', '12:00', '13:00', '13:30',
        '14:00', '14:30', '15:00', '15:30', '16:00',
        '16:30', '17:30', '18:00', '18:30'
      )
    ),
  add constraint experience_applications_people_check
    check (people between 1 and 4);

create or replace function public.book_experience_slot(p_slot_id uuid, p_people integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant uuid := auth.uid();
  slot public.experience_slots%rowtype;
  application_id uuid;
begin
  if applicant is null or not exists (select 1 from public.profiles where user_id = applicant) then
    raise exception 'PROFILE_REQUIRED' using errcode = '42501';
  end if;
  if p_people is null or p_people not between 1 and 4 then
    raise exception 'INVALID_PEOPLE' using errcode = '22023';
  end if;

  select * into slot from public.experience_slots where id = p_slot_id for share;
  if not found or not slot.is_open or slot.starts_at <= clock_timestamp()
      or slot.capacity - slot.confirmed_people < p_people then
    raise exception 'SLOT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  insert into public.experience_applications
    (user_id, experience_id, slot_id, requested_date, requested_time, people, meeting_place, meeting_place_ja)
  values (
    applicant,
    slot.experience_id,
    slot.id,
    (slot.starts_at at time zone 'Asia/Seoul')::date,
    (slot.starts_at at time zone 'Asia/Seoul')::time,
    p_people,
    slot.meeting_place,
    slot.meeting_place_ja
  )
  returning id into application_id;
  return application_id;
end;
$$;

create or replace function public.apply_for_experience(
  p_experience_id text,
  p_requested_date date,
  p_requested_time time,
  p_people integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant uuid := auth.uid();
  application_id uuid;
begin
  if applicant is null or not exists (
    select 1 from public.profiles where user_id = applicant
  ) then
    raise exception 'PROFILE_REQUIRED' using errcode = '42501';
  end if;

  if p_requested_date is null or not isfinite(p_requested_date)
     or p_requested_time is null
     or p_requested_time not in (
       '11:30', '12:00', '13:00', '13:30',
       '14:00', '14:30', '15:00', '15:30', '16:00',
       '16:30', '17:30', '18:00', '18:30'
     )
     or ((p_requested_date + p_requested_time) at time zone 'Asia/Seoul') <= statement_timestamp() then
    raise exception 'INVALID_SCHEDULE' using errcode = '22023';
  end if;

  if p_people is null or p_people not between 1 and 4 then
    raise exception 'INVALID_PEOPLE' using errcode = '22023';
  end if;

  if not exists (select 1 from public.experiences where id = p_experience_id) then
    raise exception 'EXPERIENCE_NOT_FOUND' using errcode = '22023';
  end if;

  insert into public.experience_applications (user_id, experience_id, requested_date, requested_time, people)
  values (applicant, p_experience_id, p_requested_date, p_requested_time, p_people)
  returning id into application_id;

  return application_id;
end;
$$;

revoke all on function public.book_experience_slot(uuid, integer) from public, anon, authenticated;
grant execute on function public.book_experience_slot(uuid, integer) to authenticated;

revoke all on function public.apply_for_experience(text, date, time, integer) from public, anon, authenticated;
grant execute on function public.apply_for_experience(text, date, time, integer) to authenticated;
