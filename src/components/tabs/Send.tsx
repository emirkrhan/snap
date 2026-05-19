import { useState } from "react";
import { useAuthStore } from "../../stores/auth";
import { useNotificationsStore } from "../../stores/notifications";
import { useWorkspaceStore } from "../../stores/workspace";
import type { Profile } from "../../lib/supabase";
import UserPicker from "../UserPicker";

const MAX_CHARS = 280;

type Props = { onSent?: () => void };

export default function Send({ onSent }: Props) {
  const { profile } = useAuthStore();
  const { send } = useNotificationsStore();
  const { activeWorkspace, members } = useWorkspaceStore();
  const [recipient, setRecipient] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    if (!profile || !recipient || !message.trim() || !activeWorkspace) return;
    setError("");
    setLoading(true);
    try {
      await send(profile.id, recipient.id, message.trim(), activeWorkspace.id);
      setRecipient(null);
      setMessage("");
      onSent?.();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Gönderme hatası");
    } finally {
      setLoading(false);
    }
  };

  // Workspace üyeleri — kendini de dahil et (test için)
  const memberProfiles = members
    .map((m) => m.profile)
    .filter((p): p is Profile => !!p);

  const remaining = MAX_CHARS - message.length;

  return (
    <div className="flex flex-col gap-3 p-4 h-full">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          Kime
        </label>
        <UserPicker
          value={recipient}
          onChange={setRecipient}
          candidates={memberProfiles}
        />
      </div>

      <div className="flex flex-col gap-1.5 flex-1">
        <label className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          Mesaj
        </label>
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX_CHARS))}
            placeholder="Ne yapmasını istiyorsun?"
            className="w-full h-full resize-none p-3 rounded-lg text-sm outline-none"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
              minHeight: "120px",
            }}
          />
          <span
            className="absolute bottom-2 right-3 text-xs"
            style={{ color: remaining < 20 ? "var(--color-danger)" : "var(--color-text-muted)" }}
          >
            {remaining}
          </span>
        </div>
      </div>

      {error && <p className="text-xs" style={{ color: "var(--color-danger)" }}>{error}</p>}

      <button
        onClick={handleSend}
        disabled={loading || !recipient || !message.trim()}
        className="w-full py-2.5 rounded-lg text-sm font-medium transition-opacity disabled:opacity-40"
        style={{ background: "var(--color-accent)", color: "#fff" }}
      >
        {loading ? "Gönderiliyor..." : "Gönder"}
      </button>
    </div>
  );
}
