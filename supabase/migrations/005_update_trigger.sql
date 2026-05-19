-- workspace_id'yi task'e de taşı
create or replace function public.create_task_on_accept()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.status = 'accepted' and (old.status is distinct from 'accepted') then
    insert into public.tasks (
      owner_id,
      notification_id,
      message,
      from_user_id,
      workspace_id
    ) values (
      new.to_user_id,
      new.id,
      new.message,
      new.from_user_id,
      new.workspace_id
    );
  end if;
  return new;
end;
$$;
