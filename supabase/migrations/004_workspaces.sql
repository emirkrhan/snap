-- idempotent

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 50),
  invite_code text unique not null default upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now() not null
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz default now() not null,
  primary key (workspace_id, user_id)
);

-- notifications ve tasks'e workspace_id ekle
alter table public.notifications
  add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

alter table public.tasks
  add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

-- indexes
create index if not exists workspace_members_user_id_idx on public.workspace_members(user_id);
create index if not exists workspace_members_workspace_id_idx on public.workspace_members(workspace_id);
create index if not exists notifications_workspace_id_idx on public.notifications(workspace_id);
create index if not exists tasks_workspace_id_idx on public.tasks(workspace_id);

-- RLS
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

-- workspaces: üye olanlar okuyabilir
drop policy if exists "workspaces_select" on public.workspaces;
create policy "workspaces_select" on public.workspaces
  for select using (
    id in (
      select workspace_id from public.workspace_members where user_id = auth.uid()
    )
  );

drop policy if exists "workspaces_insert" on public.workspaces;
create policy "workspaces_insert" on public.workspaces
  for insert with check (owner_id = auth.uid());

drop policy if exists "workspaces_update" on public.workspaces;
create policy "workspaces_update" on public.workspaces
  for update using (owner_id = auth.uid());

-- workspace_members: kendi üyeliğini ve aynı workspace'deki üyeleri görebilir
drop policy if exists "workspace_members_select" on public.workspace_members;
create policy "workspace_members_select" on public.workspace_members
  for select using (
    workspace_id in (
      select workspace_id from public.workspace_members where user_id = auth.uid()
    )
  );

drop policy if exists "workspace_members_insert" on public.workspace_members;
create policy "workspace_members_insert" on public.workspace_members
  for insert with check (user_id = auth.uid());

drop policy if exists "workspace_members_delete" on public.workspace_members;
create policy "workspace_members_delete" on public.workspace_members
  for delete using (user_id = auth.uid());

-- invite code ile workspace bulma (herkes okuyabilir, sadece id+name+invite_code)
drop policy if exists "workspaces_select_by_invite" on public.workspaces;
create policy "workspaces_select_by_invite" on public.workspaces
  for select using (true);
