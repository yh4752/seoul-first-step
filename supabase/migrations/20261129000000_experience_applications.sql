create table public.experiences (
  id text primary key
);

insert into public.experiences (id) values
  ('pc'), ('meal'), ('key'), ('sport'), ('market'), ('picnic'),
  ('photo'), ('pottery'), ('bakery'), ('book'), ('beads'), ('noodle');

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 20),
  language text not null check (language in ('한국어 + 日本語', '한국어 중심', '日本語 중심')),
  interest text not null check (interest in ('먹고 즐기는 경험', '동네 산책', '만들기와 취미')),
  adult_confirmed boolean not null check (adult_confirmed)
);

create table public.experience_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  experience_id text not null references public.experiences (id),
  requested_date date not null check (isfinite(requested_date)),
  requested_time time not null check (requested_time in ('10:00', '14:00', '18:00')),
  people integer not null check (people in (1, 2)),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

create unique index one_active_application_per_slot
  on public.experience_applications (user_id, experience_id, requested_date, requested_time)
  where status <> 'cancelled';

create index applications_user_recent
  on public.experience_applications (user_id, created_at desc, id desc);

alter table public.experiences enable row level security;
alter table public.profiles enable row level security;
alter table public.experience_applications enable row level security;

revoke all on public.experiences, public.profiles, public.experience_applications
  from public, anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.experience_applications to authenticated;

create policy own_profile on public.profiles
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy own_applications on public.experience_applications
  for select to authenticated
  using (user_id = (select auth.uid()));

create function public.apply_for_experience(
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
     or p_requested_time is null or p_requested_time not in ('10:00', '14:00', '18:00')
     or ((p_requested_date + p_requested_time) at time zone 'Asia/Seoul') <= statement_timestamp() then
    raise exception 'INVALID_SCHEDULE' using errcode = '22023';
  end if;

  if p_people is null or p_people not in (1, 2) then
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

revoke all on function public.apply_for_experience(text, date, time, integer)
  from public, anon, authenticated;
grant execute on function public.apply_for_experience(text, date, time, integer)
  to authenticated;
