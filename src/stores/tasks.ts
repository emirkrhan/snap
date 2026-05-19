import { create } from "zustand";
import { supabase, type Task } from "../lib/supabase";

type TasksState = {
  tasks: Task[];
  loading: boolean;
  fetchTasks: (userId: string, workspaceId: string) => Promise<void>;
  addTask: (t: Task) => void;
  updateTask: (t: Task) => void;
  markDone: (id: string) => Promise<void>;
};

export const useTasksStore = create<TasksState>((set) => ({
  tasks: [],
  loading: false,

  fetchTasks: async (userId, workspaceId) => {
    set({ loading: true });
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data } = await supabase
      .from("tasks")
      .select("*, from_profile:profiles!from_user_id(*)")
      .eq("owner_id", userId)
      .eq("workspace_id", workspaceId)
      .or(`completed.eq.false,completed_at.gt.${cutoff}`)
      .order("created_at", { ascending: false });
    set({ tasks: data ?? [], loading: false });
  },

  addTask: (t) => set((s) => ({ tasks: [t, ...s.tasks] })),

  updateTask: (updated) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === updated.id ? { ...t, ...updated } : t)),
    })),

  markDone: async (id) => {
    const now = new Date().toISOString();
    await supabase
      .from("tasks")
      .update({ completed: true, completed_at: now })
      .eq("id", id);
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, completed: true, completed_at: now } : t,
      ),
    }));
  },
}));
