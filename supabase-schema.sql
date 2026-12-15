-- Exchango schema for Supabase
-- Apply this in the SQL editor after creating a project.
-- Local demo mode does not need this file. Sample students are seeded in the browser.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  university text not null default '',
  department text not null default '',
  avatar_url text,
  bio text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (
    category in (
      'Programming',
      'Graphic Design',
      'Web Development',
      'Video Editing',
      'Digital Marketing',
      'UI/UX Design',
      'Content Writing',
      'Photography',
      'Business',
      'Other'
    )
  )
);

create unique index if not exists skills_name_lower_idx on public.skills (lower(name));

create table if not exists public.student_skills (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete restrict,
  skill_type text not null check (skill_type in ('offered', 'desired')),
  created_at timestamptz not null default now(),
  unique (student_id, skill_id, skill_type)
);

create index if not exists student_skills_student_idx on public.student_skills (student_id);
create index if not exists student_skills_skill_idx on public.student_skills (skill_id);
create index if not exists student_skills_type_idx on public.student_skills (skill_type);

create table if not exists public.exchange_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  offered_skill_id uuid not null references public.skills (id) on delete restrict,
  requested_skill_id uuid not null references public.skills (id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create index if not exists exchange_requests_sender_idx on public.exchange_requests (sender_id);
create index if not exists exchange_requests_receiver_idx on public.exchange_requests (receiver_id);
create index if not exists exchange_requests_status_idx on public.exchange_requests (status);

create unique index if not exists exchange_requests_active_trade_idx
  on public.exchange_requests (sender_id, receiver_id, offered_skill_id, requested_skill_id)
  where status in ('pending', 'accepted');

create table if not exists public.exchanges (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique references public.exchange_requests (id) on delete cascade,
  student_a_id uuid not null references public.profiles (id) on delete cascade,
  student_b_id uuid not null references public.profiles (id) on delete cascade,
  student_a_teaches uuid not null references public.skills (id) on delete restrict,
  student_b_teaches uuid not null references public.skills (id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check (student_a_id <> student_b_id)
);

create index if not exists exchanges_student_a_idx on public.exchanges (student_a_id);
create index if not exists exchanges_student_b_idx on public.exchanges (student_b_id);
create index if not exists exchanges_status_idx on public.exchanges (status);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, university, department)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'university', ''),
    coalesce(new.raw_user_meta_data ->> 'department', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.student_skills enable row level security;
alter table public.exchange_requests enable row level security;
alter table public.exchanges enable row level security;

drop policy if exists "Profiles are publicly readable" on public.profiles;
create policy "Profiles are publicly readable"
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "Users insert their own profile" on public.profiles;
create policy "Users insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Skills are publicly readable" on public.skills;
create policy "Skills are publicly readable"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can add skills" on public.skills;
create policy "Authenticated users can add skills"
  on public.skills for insert
  to authenticated
  with check (true);

drop policy if exists "Student skills are publicly readable" on public.student_skills;
create policy "Student skills are publicly readable"
  on public.student_skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Students add their own skills" on public.student_skills;
create policy "Students add their own skills"
  on public.student_skills for insert
  to authenticated
  with check (auth.uid() = student_id);

drop policy if exists "Students remove their own skills" on public.student_skills;
create policy "Students remove their own skills"
  on public.student_skills for delete
  to authenticated
  using (auth.uid() = student_id);

drop policy if exists "Participants read their requests" on public.exchange_requests;
create policy "Participants read their requests"
  on public.exchange_requests for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

drop policy if exists "Senders create requests" on public.exchange_requests;
create policy "Senders create requests"
  on public.exchange_requests for insert
  to authenticated
  with check (auth.uid() = sender_id);

drop policy if exists "Receivers respond to requests" on public.exchange_requests;
create policy "Receivers respond to requests"
  on public.exchange_requests for update
  to authenticated
  using (auth.uid() = receiver_id)
  with check (auth.uid() = receiver_id);

drop policy if exists "Participants read their exchanges" on public.exchanges;
create policy "Participants read their exchanges"
  on public.exchanges for select
  to authenticated
  using (auth.uid() = student_a_id or auth.uid() = student_b_id);

drop policy if exists "Receivers open an exchange" on public.exchanges;
create policy "Receivers open an exchange"
  on public.exchanges for insert
  to authenticated
  with check (auth.uid() = student_b_id);

drop policy if exists "Participants update their exchanges" on public.exchanges;
create policy "Participants update their exchanges"
  on public.exchanges for update
  to authenticated
  using (auth.uid() = student_a_id or auth.uid() = student_b_id)
  with check (auth.uid() = student_a_id or auth.uid() = student_b_id);

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.skills, public.student_skills to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert on public.skills to authenticated;
grant insert, delete on public.student_skills to authenticated;
grant select, insert, update on public.exchange_requests to authenticated;
grant select, insert, update on public.exchanges to authenticated;

create table if not exists public.lesson_plans (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges (id) on delete cascade,
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  learner_id uuid not null references public.profiles (id) on delete cascade,
  skill_name text not null,
  skill_category text not null,
  mode text not null default 'in_person' check (mode in ('in_person', 'online')),
  place text not null default '',
  meeting_link text not null default '',
  scheduled_at timestamptz,
  updated_at timestamptz,
  updated_by uuid references public.profiles (id),
  unique (exchange_id, teacher_id),
  check (teacher_id <> learner_id),
  check (char_length(place) <= 120)
);

create index if not exists lesson_plans_exchange_idx on public.lesson_plans (exchange_id);

create table if not exists public.lesson_messages (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists lesson_messages_exchange_idx on public.lesson_messages (exchange_id, created_at);

alter table public.lesson_plans enable row level security;
alter table public.lesson_messages enable row level security;

drop policy if exists "Participants read lesson plans" on public.lesson_plans;
create policy "Participants read lesson plans"
  on public.lesson_plans for select
  to authenticated
  using (
    exists (
      select 1 from public.exchanges
      where exchanges.id = lesson_plans.exchange_id
        and (auth.uid() = exchanges.student_a_id or auth.uid() = exchanges.student_b_id)
    )
  );

drop policy if exists "Participants create lesson plans" on public.lesson_plans;
create policy "Participants create lesson plans"
  on public.lesson_plans for insert
  to authenticated
  with check (
    exists (
      select 1 from public.exchanges
      where exchanges.id = lesson_plans.exchange_id
        and exchanges.status = 'active'
        and (auth.uid() = exchanges.student_a_id or auth.uid() = exchanges.student_b_id)
        and teacher_id in (exchanges.student_a_id, exchanges.student_b_id)
        and learner_id in (exchanges.student_a_id, exchanges.student_b_id)
    )
  );

drop policy if exists "Participants update lesson plans" on public.lesson_plans;
create policy "Participants update lesson plans"
  on public.lesson_plans for update
  to authenticated
  using (
    exists (
      select 1 from public.exchanges
      where exchanges.id = lesson_plans.exchange_id
        and exchanges.status = 'active'
        and (auth.uid() = exchanges.student_a_id or auth.uid() = exchanges.student_b_id)
    )
  )
  with check (
    exists (
      select 1 from public.exchanges
      where exchanges.id = lesson_plans.exchange_id
        and exchanges.status = 'active'
        and (auth.uid() = exchanges.student_a_id or auth.uid() = exchanges.student_b_id)
    )
  );

drop policy if exists "Participants read lesson messages" on public.lesson_messages;
create policy "Participants read lesson messages"
  on public.lesson_messages for select
  to authenticated
  using (
    exists (
      select 1 from public.exchanges
      where exchanges.id = lesson_messages.exchange_id
        and (auth.uid() = exchanges.student_a_id or auth.uid() = exchanges.student_b_id)
    )
  );

drop policy if exists "Participants send lesson messages" on public.lesson_messages;
create policy "Participants send lesson messages"
  on public.lesson_messages for insert
  to authenticated
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.exchanges
      where exchanges.id = lesson_messages.exchange_id
        and exchanges.status = 'active'
        and (auth.uid() = exchanges.student_a_id or auth.uid() = exchanges.student_b_id)
    )
  );

grant select, insert, update on public.lesson_plans to authenticated;
grant select, insert on public.lesson_messages to authenticated;

create table if not exists public.exchange_reviews (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.profiles (id) on delete cascade,
  skill_name text not null default '',
  body text not null check (char_length(btrim(body)) between 8 and 140),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exchange_id, author_id),
  check (author_id <> subject_id)
);

create index if not exists exchange_reviews_subject_idx on public.exchange_reviews (subject_id, created_at desc);

alter table public.exchange_reviews enable row level security;

drop policy if exists "Students read reviews" on public.exchange_reviews;
create policy "Students read reviews"
  on public.exchange_reviews for select
  to authenticated
  using (true);

drop policy if exists "Participants write a review" on public.exchange_reviews;
create policy "Participants write a review"
  on public.exchange_reviews for insert
  to authenticated
  with check (
    auth.uid() = author_id
    and exists (
      select 1 from public.exchanges
      where exchanges.id = exchange_reviews.exchange_id
        and exchanges.status = 'completed'
        and (
          (auth.uid() = exchanges.student_a_id and exchange_reviews.subject_id = exchanges.student_b_id)
          or (auth.uid() = exchanges.student_b_id and exchange_reviews.subject_id = exchanges.student_a_id)
        )
    )
  );

drop policy if exists "Authors update their review" on public.exchange_reviews;
create policy "Authors update their review"
  on public.exchange_reviews for update
  to authenticated
  using (auth.uid() = author_id)
  with check (
    auth.uid() = author_id
    and exists (
      select 1 from public.exchanges
      where exchanges.id = exchange_reviews.exchange_id
        and exchanges.status = 'completed'
        and (
          (auth.uid() = exchanges.student_a_id and exchange_reviews.subject_id = exchanges.student_b_id)
          or (auth.uid() = exchanges.student_b_id and exchange_reviews.subject_id = exchanges.student_a_id)
        )
    )
  );

grant select, insert, update on public.exchange_reviews to authenticated;

insert into public.skills (name, category)
select seed.name, seed.category
from (
  values
    ('Graphic Designing', 'Graphic Design'),
    ('Python Programming', 'Programming'),
    ('Web Development', 'Web Development'),
    ('UI/UX Design', 'UI/UX Design'),
    ('Video Editing', 'Video Editing'),
    ('Photography', 'Photography'),
    ('Content Writing', 'Content Writing'),
    ('Digital Marketing', 'Digital Marketing'),
    ('Business Strategy', 'Business'),
    ('Public Speaking', 'Other')
) as seed(name, category)
where not exists (
  select 1 from public.skills existing where lower(existing.name) = lower(seed.name)
);
