import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !key) {
  throw new Error("VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in .env");
}

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
};

export type Workspace = {
  id: string;
  name: string;
  invite_code: string;
  owner_id: string;
  created_at: string;
};

export type WorkspaceMember = {
  workspace_id: string;
  user_id: string;
  joined_at: string;
  profile?: Profile;
};

export type Notification = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  message: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  responded_at: string | null;
  workspace_id: string;
  from_profile?: Profile;
  to_profile?: Profile;
};

export type Task = {
  id: string;
  owner_id: string;
  notification_id: string;
  message: string;
  from_user_id: string;
  completed: boolean;
  created_at: string;
  completed_at: string | null;
  workspace_id: string;
  from_profile?: Profile;
};
