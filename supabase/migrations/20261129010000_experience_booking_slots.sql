create table public.experience_slots (
  id uuid primary key default gen_random_uuid(),
  experience_id text not null references public.experiences (id),
  starts_at timestamptz not null check (isfinite(starts_at)),
  ends_at timestamptz not null check (isfinite(ends_at) and ends_at > starts_at),
  meeting_place text not null check (btrim(meeting_place) <> ''),
  meeting_place_ja text check (btrim(meeting_place_ja) <> ''),
  capacity integer not null check (capacity > 0),
  confirmed_people integer not null default 0 check (confirmed_people between 0 and capacity),
  is_open boolean not null default false,
  unique (experience_id, starts_at),
  unique (id, experience_id)
);

alter table public.experience_slots enable row level security;
revoke all on public.experience_slots from public, anon, authenticated;
grant select, insert, update, delete on public.experience_slots to service_role;

alter table public.experience_applications
  add column slot_id uuid,
  add column meeting_place text,
  add column meeting_place_ja text,
  add foreign key (slot_id, experience_id) references public.experience_slots (id, experience_id),
  add constraint booking_meeting_place check (slot_id is null or nullif(btrim(meeting_place), '') is not null),
  drop constraint experience_applications_status_check,
  add check (status in ('pending', 'confirmed', 'declined', 'cancelled')),
  drop constraint experience_applications_requested_time_check,
  add check (slot_id is not null or requested_time in ('10:00', '14:00', '18:00'));

drop index public.one_active_application_per_slot;
create unique index one_active_legacy_application_per_time
  on public.experience_applications (user_id, experience_id, requested_date, requested_time)
  where slot_id is null and status in ('pending', 'confirmed');
create unique index one_active_booking_per_slot
  on public.experience_applications (slot_id, user_id)
  where slot_id is not null and status in ('pending', 'confirmed');
create index applications_slot on public.experience_applications (slot_id) where slot_id is not null;

create function public.keep_experience_slot_schedule()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if row(new.experience_id, new.starts_at, new.ends_at)
      is distinct from row(old.experience_id, old.starts_at, old.ends_at) then
    raise exception 'SLOT_SCHEDULE_FIXED' using errcode = '22023';
  end if;
  if row(new.meeting_place, new.meeting_place_ja) is distinct from row(old.meeting_place, old.meeting_place_ja)
      and exists (select 1 from public.experience_applications where slot_id = old.id and status in ('pending', 'confirmed')) then
    raise exception 'SLOT_MEETING_PLACE_FIXED' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger keep_experience_slot_schedule
  before update of experience_id, starts_at, ends_at, meeting_place, meeting_place_ja on public.experience_slots
  for each row execute function public.keep_experience_slot_schedule();

create function public.update_experience_slot_capacity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.slot_id is not null and new.status <> 'pending' then
      raise exception 'INVALID_BOOKING_STATUS' using errcode = '22023';
    end if;
    return new;
  end if;

  if tg_op = 'DELETE' then
    if old.slot_id is not null and old.status = 'confirmed' then
      update public.experience_slots
      set confirmed_people = confirmed_people - old.people
      where id = old.slot_id;
    end if;
    return old;
  end if;

  if new.slot_id is distinct from old.slot_id then
    raise exception 'BOOKING_SLOT_FIXED' using errcode = '22023';
  end if;
  if new.slot_id is null then
    return new;
  end if;
  if row(new.id, new.user_id, new.experience_id, new.requested_date, new.requested_time, new.people,
         new.meeting_place, new.meeting_place_ja)
      is distinct from row(old.id, old.user_id, old.experience_id, old.requested_date, old.requested_time,
                           old.people, old.meeting_place, old.meeting_place_ja) then
    raise exception 'BOOKING_DETAILS_FIXED' using errcode = '22023';
  end if;
  if new.status = old.status then
    return new;
  end if;

  if old.status = 'pending' and new.status = 'confirmed' then
    -- Updating the slot row serializes approvals and tests against the latest count.
    update public.experience_slots
    set confirmed_people = confirmed_people + new.people
    where id = new.slot_id and is_open and starts_at > clock_timestamp()
      and capacity - confirmed_people >= new.people;
    if not found then
      raise exception 'SLOT_UNAVAILABLE' using errcode = 'P0001';
    end if;
  elsif old.status = 'confirmed' and new.status = 'cancelled' then
    update public.experience_slots
    set confirmed_people = confirmed_people - old.people
    where id = old.slot_id;
  elsif old.status <> 'pending' or new.status not in ('declined', 'cancelled') then
    raise exception 'INVALID_BOOKING_STATUS' using errcode = '22023';
  end if;
  return new;
end;
$$;

create trigger update_experience_slot_capacity
  before insert or update or delete on public.experience_applications
  for each row execute function public.update_experience_slot_capacity();

create function public.list_experience_slots(p_experience_id text, p_from date, p_to date)
returns table (id uuid, starts_at timestamptz, ends_at timestamptz, remaining integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.starts_at, s.ends_at, s.capacity - s.confirmed_people
  from public.experience_slots s
  where s.experience_id = p_experience_id and s.is_open
    and case when isfinite(p_from) and isfinite(p_to) then p_to - p_from between 1 and 31 else false end
    and s.starts_at >= (p_from::timestamp at time zone 'Asia/Seoul')
    and s.starts_at < (p_to::timestamp at time zone 'Asia/Seoul')
    and s.starts_at > statement_timestamp()
  order by s.starts_at;
$$;

create function public.book_experience_slot(p_slot_id uuid, p_people integer)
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
  if p_people is null or p_people not in (1, 2) then
    raise exception 'INVALID_PEOPLE' using errcode = '22023';
  end if;

  select * into slot from public.experience_slots where id = p_slot_id for share;
  if not found or not slot.is_open or slot.starts_at <= clock_timestamp()
      or slot.capacity - slot.confirmed_people < p_people then
    raise exception 'SLOT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  insert into public.experience_applications
    (user_id, experience_id, slot_id, requested_date, requested_time, people, meeting_place, meeting_place_ja)
  values (applicant, slot.experience_id, slot.id,
    (slot.starts_at at time zone 'Asia/Seoul')::date, (slot.starts_at at time zone 'Asia/Seoul')::time,
    p_people, slot.meeting_place, slot.meeting_place_ja)
  returning id into application_id;
  return application_id;
end;
$$;

create function public.cancel_experience_booking(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  applicant uuid := auth.uid();
begin
  update public.experience_applications a set status = 'cancelled'
  from public.experience_slots s
  where a.id = p_application_id and a.user_id = applicant and a.slot_id = s.id
    and a.status in ('pending', 'confirmed') and s.starts_at > clock_timestamp();

  if not found and not exists (
    select 1 from public.experience_applications
    where id = p_application_id and user_id = applicant and slot_id is not null and status = 'cancelled'
  ) then
    raise exception 'BOOKING_NOT_CANCELLABLE' using errcode = 'P0001';
  end if;
end;
$$;

revoke all on function public.keep_experience_slot_schedule() from public, anon, authenticated;
revoke all on function public.update_experience_slot_capacity() from public, anon, authenticated;
revoke all on function public.list_experience_slots(text, date, date) from public, anon, authenticated;
revoke all on function public.book_experience_slot(uuid, integer) from public, anon, authenticated;
revoke all on function public.cancel_experience_booking(uuid) from public, anon, authenticated;
grant execute on function public.list_experience_slots(text, date, date) to anon, authenticated;
grant execute on function public.book_experience_slot(uuid, integer), public.cancel_experience_booking(uuid)
  to authenticated;
