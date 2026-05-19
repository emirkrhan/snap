import { supabase, type Notification, type Task } from "./supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

let inboxChannel: RealtimeChannel | null = null;
let sentChannel: RealtimeChannel | null = null;
let tasksChannel: RealtimeChannel | null = null;

export function subscribeToInbox(
  userId: string,
  workspaceId: string,
  onInsert: (n: Notification) => void,
  onUpdate: (n: Notification) => void,
) {
  inboxChannel?.unsubscribe();
  inboxChannel = supabase
    .channel(`inbox:${userId}:${workspaceId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
      },
      (payload) => {
        const n = payload.new as Notification;
        if (n.to_user_id === userId && n.workspace_id === workspaceId) {
          onInsert(n);
        }
      },
    )
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "notifications",
      },
      (payload) => {
        const n = payload.new as Notification;
        if (n.to_user_id === userId && n.workspace_id === workspaceId) {
          onUpdate(n);
        }
      },
    )
    .subscribe((status) => {
      console.log("inbox subscription:", status);
    });
  return inboxChannel;
}

export function subscribeToSent(
  userId: string,
  workspaceId: string,
  onUpdate: (n: Notification) => void,
) {
  sentChannel?.unsubscribe();
  sentChannel = supabase
    .channel(`sent:${userId}:${workspaceId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "notifications",
      },
      (payload) => {
        const n = payload.new as Notification;
        if (n.from_user_id === userId && n.workspace_id === workspaceId) {
          onUpdate(n);
        }
      },
    )
    .subscribe();
  return sentChannel;
}

export function subscribeToTasks(
  userId: string,
  workspaceId: string,
  onInsert: (t: Task) => void,
  onUpdate: (t: Task) => void,
) {
  tasksChannel?.unsubscribe();
  tasksChannel = supabase
    .channel(`tasks:${userId}:${workspaceId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "tasks",
      },
      (payload) => {
        const t = payload.new as Task;
        if (t.owner_id === userId && t.workspace_id === workspaceId) {
          onInsert(t);
        }
      },
    )
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "tasks",
      },
      (payload) => {
        const t = payload.new as Task;
        if (t.owner_id === userId && t.workspace_id === workspaceId) {
          onUpdate(t);
        }
      },
    )
    .subscribe();
  return tasksChannel;
}

export function unsubscribeAll() {
  inboxChannel?.unsubscribe();
  sentChannel?.unsubscribe();
  tasksChannel?.unsubscribe();
  inboxChannel = null;
  sentChannel = null;
  tasksChannel = null;
}
