import { create } from "zustand";
import { supabase, type Notification } from "../lib/supabase";

type NotificationsState = {
  inbox: Notification[];
  sent: Notification[];
  unreadCount: number;
  loading: boolean;
  fetchInbox: (userId: string, workspaceId: string) => Promise<void>;
  fetchSent: (userId: string, workspaceId: string) => Promise<void>;
  addInbox: (n: Notification) => void;
  updateNotification: (n: Notification) => void;
  respond: (id: string, status: "accepted" | "declined") => Promise<void>;
  send: (fromId: string, toId: string, message: string, workspaceId: string) => Promise<void>;
};

export const useNotificationsStore = create<NotificationsState>((set) => ({
  inbox: [],
  sent: [],
  unreadCount: 0,
  loading: false,

  fetchInbox: async (userId, workspaceId) => {
    set({ loading: true });
    const { data } = await supabase
      .from("notifications")
      .select("*, from_profile:profiles!from_user_id(*), to_profile:profiles!to_user_id(*)")
      .eq("to_user_id", userId)
      .eq("workspace_id", workspaceId)
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    const inbox = data ?? [];
    set({ inbox, unreadCount: inbox.length, loading: false });
  },

  fetchSent: async (userId, workspaceId) => {
    const { data } = await supabase
      .from("notifications")
      .select("*, from_profile:profiles!from_user_id(*), to_profile:profiles!to_user_id(*)")
      .eq("from_user_id", userId)
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(50);
    set({ sent: data ?? [] });
  },

  addInbox: (n) => set((s) => ({ inbox: [n, ...s.inbox], unreadCount: s.unreadCount + 1 })),

  updateNotification: (updated) => {
    set((s) => ({
      inbox: s.inbox.filter((n) => n.id !== updated.id || updated.status === "pending"),
      sent: s.sent.map((n) => (n.id === updated.id ? { ...n, ...updated } : n)),
      unreadCount: updated.status !== "pending"
        ? Math.max(0, s.unreadCount - 1)
        : s.unreadCount,
    }));
  },

  respond: async (id, status) => {
    await supabase
      .from("notifications")
      .update({ status, responded_at: new Date().toISOString() })
      .eq("id", id);
    set((s) => ({
      inbox: s.inbox.filter((n) => n.id !== id),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  send: async (fromId, toId, message, workspaceId) => {
    console.log("send", { fromId, toId, message, workspaceId });
    const { data, error } = await supabase
      .from("notifications")
      .insert({ from_user_id: fromId, to_user_id: toId, message, workspace_id: workspaceId })
      .select("*, from_profile:profiles!from_user_id(*), to_profile:profiles!to_user_id(*)")
      .single();
    console.log("send result", { data, error });
    if (error) throw error;
    set((s) => ({ sent: [data, ...s.sent] }));
  },
}));
