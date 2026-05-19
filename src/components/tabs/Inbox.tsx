import { useState } from "react";
import { useNotificationsStore } from "../../stores/notifications";
import NotificationCard from "../NotificationCard";

export default function Inbox() {
  const { inbox, sent } = useNotificationsStore();
  const [showSent, setShowSent] = useState(false);

  const pending = sent.filter((n) => n.status === "pending").length;
  const accepted = sent.filter((n) => n.status === "accepted").length;
  const declined = sent.filter((n) => n.status === "declined").length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Inbox list */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {inbox.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 py-8">
            <span className="text-2xl">🎯</span>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Yeni bildirim yok
            </p>
          </div>
        ) : (
          inbox.map((n) => <NotificationCard key={n.id} notification={n} />)
        )}
      </div>

      {/* Sent summary */}
      <div
        className="shrink-0"
        style={{ borderTop: "1px solid var(--color-border)" }}
      >
        <button
          onClick={() => setShowSent(!showSent)}
          className="w-full px-4 py-2 flex items-center justify-between text-xs transition-colors"
          style={{ color: "var(--color-text-muted)" }}
        >
          <span>Gönderilenler</span>
          <div className="flex items-center gap-3">
            <span style={{ color: "var(--color-text-muted)" }}>{pending} bekliyor</span>
            <span style={{ color: "var(--color-success)" }}>{accepted} kabul</span>
            <span style={{ color: "var(--color-danger)" }}>{declined} red</span>
            <span>{showSent ? "▲" : "▼"}</span>
          </div>
        </button>

        {showSent && (
          <div
            className="overflow-y-auto flex flex-col gap-1 px-3 pb-3"
            style={{ maxHeight: "160px" }}
          >
            {sent.length === 0 ? (
              <p className="text-xs text-center py-3" style={{ color: "var(--color-text-muted)" }}>
                Henüz bir şey göndermedin
              </p>
            ) : (
              sent.map((n) => (
                <div
                  key={n.id}
                  className="flex items-start gap-2 py-1.5"
                  style={{ borderBottom: "1px solid var(--color-border)" }}
                >
                  <StatusDot status={n.status} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs truncate" style={{ color: "var(--color-text)" }}>
                      {n.to_profile?.display_name ?? "?"}
                    </p>
                    <p className="text-xs truncate" style={{ color: "var(--color-text-muted)" }}>
                      {n.message}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const color =
    status === "accepted"
      ? "var(--color-success)"
      : status === "declined"
      ? "var(--color-danger)"
      : "var(--color-text-muted)";
  return (
    <div
      className="w-2 h-2 rounded-full mt-1 shrink-0"
      style={{ background: color }}
    />
  );
}
