-- idempotent: run this as many times as needed

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  created_at timestamptz default now() not null
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references public.profiles(id) on delete cascade,
  to_user_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) <= 280),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz default now() not null,
  responded_at timestamptz
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  notification_id uuid not null references public.notifications(id) on delete cascade,
  message text not null,
  from_user_id uuid not null references public.profiles(id) on delete cascade,
  completed boolean default false not null,
  created_at timestamptz default now() not null,
  completed_at timestamptz
);

-- indexes
create index if not exists notifications_to_user_id_idx on public.notifications(to_user_id);
create index if not exists notifications_from_user_id_idx on public.notifications(from_user_id);
create index if not exists tasks_owner_id_idx on public.tasks(owner_id);
