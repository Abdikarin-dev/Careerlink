-- CareerLink Initial Database Schema
-- Compatible with Supabase PostgreSQL

-- ============================================================================
-- 1. Helper Functions
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. Core Tables
-- ============================================================================

-- Profiles (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  username text unique,
  avatar_url text,
  bio text,
  major text,
  year_of_study text,
  availability text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Auto-create profile when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(coalesce(new.email, 'user'), '@', 1)
    ),
    nullif(trim(new.raw_user_meta_data ->> 'username'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Canonical Skills Catalog
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null,
  created_at timestamptz not null default now()
);

-- Many-to-Many: User Skills (Offered & Wanted)
create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  skill_type text not null check (skill_type in ('offered', 'wanted')),
  proficiency text not null default 'intermediate' check (proficiency in ('beginner', 'intermediate', 'advanced')),
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, skill_id, skill_type)
);

-- Skill Exchange Requests
create table if not exists public.exchange_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  offered_skill_id uuid references public.skills (id) on delete set null,
  requested_skill_id uuid references public.skills (id) on delete set null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create trigger trg_exchange_requests_updated_at
  before update on public.exchange_requests
  for each row
  execute function public.set_updated_at();

-- Request Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.exchange_requests (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

-- Learning Sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.exchange_requests (id) on delete set null,
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  learner_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid references public.skills (id) on delete set null,
  title text not null,
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  meeting_link text,
  notes text,
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (mentor_id <> learner_id)
);

create trigger trg_sessions_updated_at
  before update on public.sessions
  for each row
  execute function public.set_updated_at();

-- Session Ratings & Feedback
create table if not exists public.session_reviews (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  feedback text,
  created_at timestamptz not null default now(),
  unique (session_id, reviewer_id),
  check (reviewer_id <> reviewee_id)
);

-- Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (
    type in (
      'request_received',
      'request_accepted',
      'session_scheduled',
      'session_cancelled',
      'review_received',
      'message'
    )
  ),
  title text not null,
  body text,
  is_read boolean not null default false,
  related_id uuid,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. Indexes
-- ============================================================================

create index if not exists idx_user_skills_user_id on public.user_skills (user_id);
create index if not exists idx_user_skills_skill_id on public.user_skills (skill_id);
create index if not exists idx_user_skills_type on public.user_skills (skill_type);
create index if not exists idx_exchange_requests_sender on public.exchange_requests (sender_id);
create index if not exists idx_exchange_requests_receiver on public.exchange_requests (receiver_id);
create index if not exists idx_messages_request_id on public.messages (request_id);
create index if not exists idx_sessions_mentor on public.sessions (mentor_id);
create index if not exists idx_sessions_learner on public.sessions (learner_id);
create index if not exists idx_session_reviews_reviewee on public.session_reviews (reviewee_id);
create index if not exists idx_notifications_user_unread on public.notifications (user_id, is_read);

-- ============================================================================
-- 4. Matching Algorithm RPC Function
-- ============================================================================

create or replace function public.get_skill_matches(target_user_id uuid)
returns table (
  peer_id uuid,
  full_name text,
  username text,
  avatar_url text,
  major text,
  they_offer_you_want text[],
  they_want_you_offer text[],
  match_score integer
)
language sql
stable
security invoker
as $$
  with my_wanted as (
    select skill_id from public.user_skills
    where user_id = target_user_id and skill_type = 'wanted'
  ),
  my_offered as (
    select skill_id from public.user_skills
    where user_id = target_user_id and skill_type = 'offered'
  ),
  peer_scores as (
    select
      p.id as peer_id,
      p.full_name,
      p.username,
      p.avatar_url,
      p.major,
      coalesce(
        array_agg(distinct s_offer.name) filter (where s_offer.id is not null),
        '{}'::text[]
      ) as they_offer_you_want,
      coalesce(
        array_agg(distinct s_want.name) filter (where s_want.id is not null),
        '{}'::text[]
      ) as they_want_you_offer,
      count(distinct s_offer.id)::integer as offer_match_count,
      count(distinct s_want.id)::integer as want_match_count
    from public.profiles p
    left join public.user_skills us_offer
      on us_offer.user_id = p.id
      and us_offer.skill_type = 'offered'
      and us_offer.skill_id in (select skill_id from my_wanted)
    left join public.skills s_offer
      on s_offer.id = us_offer.skill_id
    left join public.user_skills us_want
      on us_want.user_id = p.id
      and us_want.skill_type = 'wanted'
      and us_want.skill_id in (select skill_id from my_offered)
    left join public.skills s_want
      on s_want.id = us_want.skill_id
    where p.id <> target_user_id
    group by p.id, p.full_name, p.username, p.avatar_url, p.major
  )
  select
    peer_id,
    full_name,
    username,
    avatar_url,
    major,
    they_offer_you_want,
    they_want_you_offer,
    (
      offer_match_count * 2
      + want_match_count * 2
      + case when offer_match_count > 0 and want_match_count > 0 then 3 else 0 end
    )::integer as match_score
  from peer_scores
  where offer_match_count > 0 or want_match_count > 0
  order by match_score desc, full_name asc;
$$;

-- ============================================================================
-- 5. Row-Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.user_skills enable row level security;
alter table public.exchange_requests enable row level security;
alter table public.messages enable row level security;
alter table public.sessions enable row level security;
alter table public.session_reviews enable row level security;
alter table public.notifications enable row level security;

-- Profiles
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Skills catalog (readable by everyone, insertable by authenticated users)
create policy "Skills are readable by everyone"
  on public.skills for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can add skills"
  on public.skills for insert
  to authenticated
  with check (true);

-- User skills
create policy "User skills are viewable by authenticated users"
  on public.user_skills for select
  to authenticated
  using (true);

create policy "Users can manage their own skills"
  on public.user_skills for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own skills"
  on public.user_skills for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own skills"
  on public.user_skills for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Exchange requests
create policy "Participants can view their exchange requests"
  on public.exchange_requests for select
  to authenticated
  using ((select auth.uid()) in (sender_id, receiver_id));

create policy "Users can send exchange requests"
  on public.exchange_requests for insert
  to authenticated
  with check ((select auth.uid()) = sender_id);

create policy "Participants can update their exchange requests"
  on public.exchange_requests for update
  to authenticated
  using ((select auth.uid()) in (sender_id, receiver_id))
  with check ((select auth.uid()) in (sender_id, receiver_id));

-- Messages
create policy "Request participants can view messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1
      from public.exchange_requests r
      where r.id = request_id
        and (select auth.uid()) in (r.sender_id, r.receiver_id)
    )
  );

create policy "Request participants can send messages"
  on public.messages for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_id
    and exists (
      select 1
      from public.exchange_requests r
      where r.id = request_id
        and (select auth.uid()) in (r.sender_id, r.receiver_id)
    )
  );

-- Sessions
create policy "Session participants can view sessions"
  on public.sessions for select
  to authenticated
  using ((select auth.uid()) in (mentor_id, learner_id));

create policy "Session participants can create sessions"
  on public.sessions for insert
  to authenticated
  with check ((select auth.uid()) in (mentor_id, learner_id));

create policy "Session participants can update sessions"
  on public.sessions for update
  to authenticated
  using ((select auth.uid()) in (mentor_id, learner_id))
  with check ((select auth.uid()) in (mentor_id, learner_id));

-- Session reviews
create policy "Authenticated users can view reviews"
  on public.session_reviews for select
  to authenticated
  using (true);

create policy "Session participants can submit reviews"
  on public.session_reviews for insert
  to authenticated
  with check (
    (select auth.uid()) = reviewer_id
    and exists (
      select 1
      from public.sessions s
      where s.id = session_id
        and s.status = 'completed'
        and (select auth.uid()) in (s.mentor_id, s.learner_id)
        and reviewee_id in (s.mentor_id, s.learner_id)
    )
  );

-- Notifications
create policy "Users can view their own notifications"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can update their own notifications"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 6. Automatic Notification Triggers
-- ============================================================================

create or replace function public.notify_on_exchange_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, type, title, body, related_id)
    values (
      new.receiver_id,
      'request_received',
      'New Skill Exchange Request',
      coalesce(nullif(trim(new.message), ''), 'You received a new skill exchange request.'),
      new.id
    );
  elsif tg_op = 'UPDATE' and new.status = 'accepted' and old.status <> 'accepted' then
    insert into public.notifications (user_id, type, title, body, related_id)
    values (
      new.sender_id,
      'request_accepted',
      'Exchange Request Accepted',
      'Your skill exchange request was accepted!',
      new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_exchange_request on public.exchange_requests;
create trigger trg_notify_exchange_request
  after insert or update of status on public.exchange_requests
  for each row
  execute function public.notify_on_exchange_request();

create or replace function public.notify_on_session_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, type, title, body, related_id)
    values
      (new.mentor_id, 'session_scheduled', 'Session Scheduled', new.title, new.id),
      (new.learner_id, 'session_scheduled', 'Session Scheduled', new.title, new.id);
  elsif tg_op = 'UPDATE' and new.status = 'cancelled' and old.status <> 'cancelled' then
    insert into public.notifications (user_id, type, title, body, related_id)
    values
      (new.mentor_id, 'session_cancelled', 'Session Cancelled', new.title, new.id),
      (new.learner_id, 'session_cancelled', 'Session Cancelled', new.title, new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_session_change on public.sessions;
create trigger trg_notify_session_change
  after insert or update of status on public.sessions
  for each row
  execute function public.notify_on_session_change();

create or replace function public.notify_on_review_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, type, title, body, related_id)
  values (
    new.reviewee_id,
    'review_received',
    'New Session Feedback',
    format('You received a %s/5 rating.', new.rating),
    new.session_id
  );
  return new;
end;
$$;

drop trigger if exists trg_notify_review_created on public.session_reviews;
create trigger trg_notify_review_created
  after insert on public.session_reviews
  for each row
  execute function public.notify_on_review_created();
