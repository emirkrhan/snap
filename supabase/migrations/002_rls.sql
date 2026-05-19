-- idempotent RLS policies

alter table public.profiles enable row level security;
alter table public.notifications enable row level security;
alter table public.tasks enable row level security;

-- profiles: anyone can read, only owner can update
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (true);

drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles
  for insert with check (id = auth.uid());

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles
  for update using (id = auth.uid());

-- notifications: sender or receiver can read
drop policy if exists "notifications_select" on public.notifications;
create policy "notifications_select" on public.notifications
  for select using (
    from_user_id = auth.uid() or to_user_id = auth.uid()
  );

-- only authenticated users can send
drop policy if exists "notifications_insert" on public.notifications;
create policy "notifications_insert" on public.notifications
  for insert with check (from_user_id = auth.uid());

-- only recipient can update status
drop policy if exists "notifications_update" on public.notifications;
create policy "notifications_update" on public.notifications
  for update using (to_user_id = auth.uid())
  with check (to_user_id = auth.uid());

-- tasks: only owner can see/update
drop policy if exists "tasks_select" on public.tasks;
create policy "tasks_select" on public.tasks
  for select using (owner_id = auth.uid());

drop policy if exists "tasks_update" on public.tasks;
create policy "tasks_update" on public.tasks
  for update using (owner_id = auth.uid());
