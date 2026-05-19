import { useState } from "react";
import { useNotificationsStore } from "../stores/notifications";
import type { Notification } from "../lib/supabase";
import { Avatar } from "./Widget";

export default function NotificationCard({ notification }: { notification: Notification }) {
  const { respond } = useNotificationsStore();
  const [loading, setLoading] = useState<"accepted" | "declined" | null>(null);

  const handle = async (status: "accepted" | "declined") => {
    setLoading(status);
    await respond(notification.id, status);
    setLoading(null);
  };

  const senderName = notification.from_profile?.display_name ?? "Bilinmeyen";
  const timeAgo = formatTimeAgo(notification.created_at);

  return (
    <div
      className="flex flex-col gap-2 p-3 rounded-xl"
      style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
    >
      <div className="flex items-center gap-2">
        <Avatar name={senderName} size={24} />
        <span className="text-xs font-medium flex-1 truncate" style={{ color: "var(--color-text)" }}>
          {senderName}
        </span>
        <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          {timeAgo}
        </span>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: "var(--color-text)" }}>
        {notification.message}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => handle("accepted")}
          disabled={loading !== null}
          className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-opacity disabled:opacity-50"
          style={{ background: "var(--color-accent)", color: "#fff" }}
        >
          {loading === "accepted" ? "..." : "✓ Kabul"}
        </button>
        <button
          onClick={() => handle("declined")}
          disabled={loading !== null}
          className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-opacity disabled:opacity-50"
          style={{
            background: "var(--color-surface-2)",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-muted)",
          }}
        >
          {loading === "declined" ? "..." : "✕ Reddet"}
        </button>
      </div>
    </div>
  );
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "şimdi";
  if (mins < 60) return `${mins}dk`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}sa`;
  return `${Math.floor(hours / 24)}g`;
}
