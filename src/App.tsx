import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { supabase } from "./lib/supabase";
import { useAuthStore } from "./stores/auth";
import { useWorkspaceStore } from "./stores/workspace";
import Login from "./screens/Login";
import Onboarding from "./screens/Onboarding";
import WorkspaceSetup from "./screens/WorkspaceSetup";
import Widget from "./components/Widget";

function resizeForLogin() {
  invoke("resize_window", { width: 360, height: 420 });
}

function resizeForOnboarding() {
  invoke("resize_window", { width: 360, height: 540 });
}

function resizeForWorkspaceSetup() {
  invoke("resize_window", { width: 360, height: 460 });
}

function resizeForWidget() {
  // Widget her zaman tam boyutlu pencere — collapsed görünüm CSS ile
  invoke("snap_to_right_edge", { windowWidth: 360, windowHeight: 520 });
}

export default function App() {
  const { session, profile, loading: authLoading, setSession, setLoading, fetchProfile } = useAuthStore();
  const { activeWorkspace, loading: wsLoading, fetchWorkspaces } = useWorkspaceStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        fetchProfile(data.session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) fetchProfile(newSession.user.id);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Profil hazır olunca workspace'leri yükle
  useEffect(() => {
    if (profile) fetchWorkspaces(profile.id);
  }, [profile?.id]);

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      resizeForLogin();
    } else if (!profile) {
      resizeForOnboarding();
    } else if (!activeWorkspace) {
      resizeForWorkspaceSetup();
    } else {
      resizeForWidget();
    }
  }, [authLoading, session, profile, activeWorkspace]);

  const loading = authLoading || (!!profile && wsLoading);

  if (loading) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ width: 360, height: 420, background: "var(--color-bg)" }}
      >
        <div
          className="w-6 h-6 rounded-full border-2 animate-spin"
          style={{ borderColor: "var(--color-border)", borderTopColor: "var(--color-accent)" }}
        />
      </div>
    );
  }

  if (!session) return <Login />;
  if (!profile) return <Onboarding />;
  if (!activeWorkspace) return <WorkspaceSetup />;
  return <Widget />;
}
