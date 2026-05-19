import { useState } from "react";
import { useWorkspaceStore } from "../stores/workspace";
import { useAuthStore } from "../stores/auth";
import WorkspaceSetup from "../screens/WorkspaceSetup";

export default function WorkspaceSwitcher() {
  const { workspaces, activeWorkspace, setActiveWorkspace } = useWorkspaceStore();
  const { profile } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  if (showSetup) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "var(--color-bg)" }}>
        <button
          onClick={() => setShowSetup(false)}
          className="text-xs px-4 pt-3 text-left"
          style={{ color: "var(--color-text-muted)" }}
        >
          ← Geri
        </button>
        <WorkspaceSetup onDone={() => setShowSetup(false)} />
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium max-w-32 transition-opacity hover:opacity-70"
        style={{
          background: "var(--color-surface-2)",
          color: "var(--color-text)",
        }}
      >
        <span className="truncate">{activeWorkspace?.name ?? "..."}</span>
        <span style={{ color: "var(--color-text-muted)", fontSize: 8 }}>▼</span>
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-1 rounded-lg overflow-hidden z-50 min-w-40"
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          {workspaces.map((ws) => (
            <button
              key={ws.id}
              onClick={() => { setActiveWorkspace(ws); setOpen(false); }}
              className="w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:opacity-70"
              style={{
                color: ws.id === activeWorkspace?.id ? "var(--color-accent)" : "var(--color-text)",
                background: ws.id === activeWorkspace?.id ? "var(--color-surface-2)" : "transparent",
              }}
            >
              <span className="truncate">{ws.name}</span>
              {ws.owner_id === profile?.id && (
                <span style={{ color: "var(--color-text-muted)", fontSize: 9 }}>owner</span>
              )}
            </button>
          ))}
          <div style={{ borderTop: "1px solid var(--color-border)" }}>
            <button
              onClick={() => { setOpen(false); setShowSetup(true); }}
              className="w-full px-3 py-2 text-xs text-left hover:opacity-70"
              style={{ color: "var(--color-accent)" }}
            >
              + Workspace ekle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
