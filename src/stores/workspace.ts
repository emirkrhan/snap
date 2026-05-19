import { create } from "zustand";
import { supabase, type Workspace, type WorkspaceMember } from "../lib/supabase";

type WorkspaceState = {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  members: WorkspaceMember[];
  loading: boolean;
  fetchWorkspaces: (userId: string) => Promise<void>;
  setActiveWorkspace: (w: Workspace) => void;
  fetchMembers: (workspaceId: string) => Promise<void>;
  createWorkspace: (name: string, userId: string) => Promise<Workspace>;
  joinWorkspace: (inviteCode: string, userId: string) => Promise<Workspace>;
};

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspace: null,
  members: [],
  loading: false,

  fetchWorkspaces: async (userId) => {
    set({ loading: true });

    // Önce üye olunan workspace id'lerini al
    const { data: memberRows } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", userId);

    if (!memberRows?.length) {
      set({ workspaces: [], activeWorkspace: null, loading: false });
      return;
    }

    const wsIds = memberRows.map((r) => r.workspace_id);

    // Sonra workspace'leri al
    const { data: wsRows } = await supabase
      .from("workspaces")
      .select("*")
      .in("id", wsIds);

    const workspaces: Workspace[] = wsRows ?? [];
    const prevActive = get().activeWorkspace;
    const active = prevActive
      ? workspaces.find((w) => w.id === prevActive.id) ?? workspaces[0]
      : workspaces[0];

    set({ workspaces, activeWorkspace: active ?? null, loading: false });
  },

  setActiveWorkspace: (w) => set({ activeWorkspace: w }),

  fetchMembers: async (workspaceId) => {
    // Üye user_id'lerini al
    const { data: memberRows } = await supabase
      .from("workspace_members")
      .select("workspace_id, user_id, joined_at")
      .eq("workspace_id", workspaceId);

    if (!memberRows?.length) { set({ members: [] }); return; }

    const userIds = memberRows.map((m) => m.user_id);

    // Profilleri al
    const { data: profiles } = await supabase
      .from("profiles")
      .select("*")
      .in("id", userIds);

    const members: WorkspaceMember[] = memberRows.map((m) => ({
      workspace_id: m.workspace_id,
      user_id: m.user_id,
      joined_at: m.joined_at,
      profile: profiles?.find((p) => p.id === m.user_id),
    }));

    set({ members });
  },

  createWorkspace: async (name, userId) => {
    const { data: ws, error } = await supabase
      .from("workspaces")
      .insert({ name, owner_id: userId })
      .select()
      .single();
    if (error) throw new Error(error.message);

    const { error: memberError } = await supabase
      .from("workspace_members")
      .insert({ workspace_id: ws.id, user_id: userId });
    if (memberError) throw new Error(memberError.message);

    set((s) => ({
      workspaces: [...s.workspaces, ws],
      activeWorkspace: s.activeWorkspace ?? ws,
    }));
    return ws;
  },

  joinWorkspace: async (inviteCode, userId) => {
    const { data: ws, error } = await supabase
      .from("workspaces")
      .select("*")
      .eq("invite_code", inviteCode.trim().toUpperCase())
      .single();
    if (error || !ws) throw new Error("Geçersiz davet kodu");

    const { error: memberError } = await supabase
      .from("workspace_members")
      .insert({ workspace_id: ws.id, user_id: userId });

    if (memberError && memberError.code !== "23505") throw new Error(memberError.message);

    set((s) => ({
      workspaces: s.workspaces.find((w) => w.id === ws.id)
        ? s.workspaces
        : [...s.workspaces, ws],
      activeWorkspace: s.activeWorkspace ?? ws,
    }));
    return ws;
  },
}));
