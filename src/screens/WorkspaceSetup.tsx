import { useState } from "react";
import { useWorkspaceStore } from "../stores/workspace";
import { useAuthStore } from "../stores/auth";
import { onDragStart } from "../lib/drag";

type Mode = "choose" | "create" | "join";

type Props = { onDone?: () => void };

export default function WorkspaceSetup({ onDone }: Props) {
  const { profile } = useAuthStore();
  const { createWorkspace, joinWorkspace } = useWorkspaceStore();
  const [mode, setMode] = useState<Mode>("choose");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError("");
    setLoading(true);
    try {
      await createWorkspace(name.trim(), profile.id);
      onDone?.();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : JSON.stringify(e));
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError("");
    setLoading(true);
    try {
      await joinWorkspace(code.trim(), profile.id);
      onDone?.();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Geçersiz kod");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center h-screen px-6 gap-5"
      style={{ background: "var(--color-bg)" }}
      onMouseDown={onDragStart}
    >
      <div className="flex flex-col items-center gap-1">
        <h1 className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
          Workspace
        </h1>
        <p className="text-xs text-center" style={{ color: "var(--color-text-muted)" }}>
          Ekibinle çalışmak için bir workspace oluştur veya mevcut birine katıl
        </p>
      </div>

      {mode === "choose" && (
        <div className="flex flex-col gap-2 w-full">
          <button
            onClick={() => setMode("create")}
            className="w-full py-2.5 rounded-lg text-sm font-medium"
            style={{ background: "var(--color-accent)", color: "#fff" }}
          >
            Yeni workspace oluştur
          </button>
          <button
            onClick={() => setMode("join")}
            className="w-full py-2.5 rounded-lg text-sm font-medium"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          >
            Davet koduyla katıl
          </button>
        </div>
      )}

      {mode === "create" && (
        <form onSubmit={handleCreate} className="flex flex-col gap-2 w-full">
          <input
            type="text"
            placeholder="Workspace adı (ör: Acme, Yan Proje)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            maxLength={50}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          />
          {error && <p className="text-xs" style={{ color: "var(--color-danger)" }}>{error}</p>}
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full py-2 rounded-lg text-sm font-medium disabled:opacity-40"
            style={{ background: "var(--color-accent)", color: "#fff" }}
          >
            {loading ? "Oluşturuluyor..." : "Oluştur"}
          </button>
          <button
            type="button"
            onClick={() => { setMode("choose"); setError(""); }}
            className="text-xs text-center"
            style={{ color: "var(--color-text-muted)" }}
          >
            Geri
          </button>
        </form>
      )}

      {mode === "join" && (
        <form onSubmit={handleJoin} className="flex flex-col gap-2 w-full">
          <input
            type="text"
            placeholder="Davet kodu (ör: AB12CD34)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
            autoFocus
            maxLength={8}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none text-center tracking-widest font-mono uppercase"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          />
          {error && <p className="text-xs" style={{ color: "var(--color-danger)" }}>{error}</p>}
          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="w-full py-2 rounded-lg text-sm font-medium disabled:opacity-40"
            style={{ background: "var(--color-accent)", color: "#fff" }}
          >
            {loading ? "Katılınıyor..." : "Katıl"}
          </button>
          <button
            type="button"
            onClick={() => { setMode("choose"); setError(""); }}
            className="text-xs text-center"
            style={{ color: "var(--color-text-muted)" }}
          >
            Geri
          </button>
        </form>
      )}
    </div>
  );
}
