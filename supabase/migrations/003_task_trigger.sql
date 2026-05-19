-- idempotent: trigger that auto-creates a task when notification is accepted

create or replace function public.create_task_on_accept()
returns trigger
language plpgsql
security definer
as $$
begin
  -- only fire when transitioning from non-accepted → accepted
  if new.status = 'accepted' and (old.status is distinct from 'accepted') then
    insert into public.tasks (
      owner_id,
      notification_id,
      message,
      from_user_id
    ) values (
      new.to_user_id,      -- the accepter owns the task
      new.id,
      new.message,
      new.from_user_id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_notification_accepted on public.notifications;
create trigger on_notification_accepted
  after update on public.notifications
  for each row execute function public.create_task_on_accept();
