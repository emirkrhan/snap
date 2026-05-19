import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { isPermissionGranted, requestPermission, sendNotification } from "@tauri-apps/plugin-notification";
import { useAuthStore } from "../stores/auth";
import { useNotificationsStore } from "../stores/notifications";
import { useTasksStore } from "../stores/tasks";
import { useWorkspaceStore } from "../stores/workspace";
import { subscribeToInbox, subscribeToSent, subscribeToTasks } from "../lib/realtime";
import { onDragStart, onVerticalDragStart } from "../lib/drag";
import {
  AVATAR_COLORS,
  getSavedColor,
  saveColor,
} from "../lib/avatar";
import Inbox from "./tabs/Inbox";
import Tasks from "./tabs/Tasks";
import Send from "./tabs/Send";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import type { Notification as SnapNotification, Task } from "../lib/supabase";

type Tab = "inbox" | "tasks" | "send";

// Pencere her zaman EXPANDED boyutunda — collapsed görünüm CSS ile simüle edilir
const PANEL_W = 360;
const PANEL_H = 520;

// Collapsed pill boyutları (görsel olarak)
const PILL_W = 44;
const PILL_H = 52;


export default function Widget() {
  const { profile, signOut } = useAuthStore();
  const { unreadCount, fetchInbox, fetchSent, addInbox, updateNotification } = useNotificationsStore();
  const { fetchTasks, addTask, updateTask } = useTasksStore();
  const { activeWorkspace, fetchMembers } = useWorkspaceStore();
  const [expanded, setExpanded] = useState(false);
  const [closing, setClosing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("inbox");
  const [avatarColor, setAvatarColor] = useState<string | null>(getSavedColor);
  const [showAvatarEditor, setShowAvatarEditor] = useState(false);
  const [customColor, setCustomColor] = useState("");
  const avatarEditorRef = useRef<HTMLDivElement>(null);

  const profileId = profile?.id ?? "";
  const workspaceId = activeWorkspace?.id ?? "";


  useEffect(() => {
    if (!showAvatarEditor) return;
    const handler = (e: MouseEvent) => {
      if (avatarEditorRef.current && !avatarEditorRef.current.contains(e.target as Node)) {
        setShowAvatarEditor(false);
      }
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [showAvatarEditor]);

  // İlk mount: pill boyutunda başla
  useEffect(() => {
    const savedY = localStorage.getItem("snap_widget_y");
    if (savedY !== null) {
      invoke("resize_window", { width: PILL_W, height: PILL_H });
      invoke("set_y_position", { y: parseFloat(savedY), windowWidth: PILL_W });
    } else {
      invoke("resize_window", { width: PILL_W, height: PILL_H });
      invoke("snap_to_right_edge", { windowWidth: PILL_W, windowHeight: PILL_H });
    }
  }, []);

  // Workspace değişince collapse et
  useEffect(() => {
    if (!workspaceId) return;
    setExpanded(false);
  }, [workspaceId]);

  useEffect(() => {
    if (!profileId || !workspaceId) return;
    fetchInbox(profileId, workspaceId);
    fetchSent(profileId, workspaceId);
    fetchTasks(profileId, workspaceId);
    fetchMembers(workspaceId);
  }, [profileId, workspaceId]);

  useEffect(() => {
    if (!profileId || !workspaceId) return;
    subscribeToInbox(
      profileId,
      workspaceId,
      async (n: SnapNotification) => {
        addInbox(n);
        playNotificationSound();
        expand("inbox");
        const granted = await isPermissionGranted();
        if (!granted) await requestPermission();
        sendNotification({ title: "Snap", body: n.message, icon: "icons/icon.png" });
      },
      (n: SnapNotification) => updateNotification(n),
    );
    subscribeToSent(profileId, workspaceId, (n: SnapNotification) => updateNotification(n));
    subscribeToTasks(
      profileId,
      workspaceId,
      (t: Task) => addTask(t),
      (t: Task) => updateTask(t),
    );
    return () => { /* unsubscribe on workspace change */ };
  }, [profileId, workspaceId]);

  useEffect(() => {
    const unlisten = listen("toggle-widget", () => {
      if (!expanded) expand("send");
      else if (activeTab === "send") collapse();
      else setActiveTab("send");
    });
    return () => { unlisten.then((f) => f()); };
  }, [expanded, activeTab]);

  const CLOSE_MS = 180;

  const expand = (tab: Tab = "inbox") => {
    setActiveTab(tab);
    invoke("expand_to_right_edge", { windowWidth: PANEL_W, windowHeight: PANEL_H }).then(() => {
      setClosing(false);
      setExpanded(true);
    });
  };

  const collapse = () => {
    setClosing(true);
    setTimeout(() => {
      setExpanded(false);
      setClosing(false);
      invoke("collapse_to_pill", { pillWidth: PILL_W, pillHeight: PILL_H });
    }, CLOSE_MS + 20);
  };

  if (!expanded) {
    return (
      <div
        className="widget-pill flex items-center justify-center cursor-pointer select-none"
        style={{
          width: `${PILL_W}px`,
          height: `${PILL_H}px`,
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRight: "none",
          borderRadius: "12px 0 0 12px",
        }}
        onMouseDown={(e) => {
          onVerticalDragStart(e, PILL_W).then((didDrag) => {
            if (!didDrag) expand();
          });
        }}
      >
        <div className="relative">
          <Avatar name={profile?.display_name ?? "?"} size={28} color={avatarColor} square />
          {unreadCount > 0 && (
            <span
              className="absolute -top-1 -right-1 min-w-4 h-4 rounded-full flex items-center justify-center font-bold px-0.5"
              style={{ background: "#ef4444", color: "#fff", fontSize: 9 }}
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`widget-root flex flex-col overflow-hidden${closing ? " closing" : ""}`}
      data-expanded={expanded}
      style={{
        width: `${PANEL_W}px`,
        height: `${PANEL_H}px`,
        background: "var(--color-bg)",
        border: "1px solid var(--color-border)",
        borderRight: "none",
        borderRadius: "16px 0 0 16px",
        position: "relative",
      }}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div
          className="flex items-center gap-3 px-4 py-3 shrink-0"
          style={{ borderBottom: "1px solid var(--color-border)" }}
          onMouseDown={onDragStart}
        >
          <div className="relative shrink-0" ref={avatarEditorRef}>
            <button
              className="rounded-full hover:opacity-80 transition-opacity"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => setShowAvatarEditor((v) => !v)}
            >
              <Avatar name={profile?.display_name ?? "?"} size={28} color={avatarColor} />
            </button>

            {showAvatarEditor && (
              <div
                className="absolute top-full left-0 mt-2 rounded-xl p-3 flex flex-col gap-2 shadow-lg z-50"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  width: 180,
                }}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <p className="text-xs font-medium" style={{ color: "var(--color-text)" }}>Renk</p>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => { saveColor(c); setAvatarColor(c); setShowAvatarEditor(false); }}
                      className="w-6 h-6 rounded-full transition-transform hover:scale-110"
                      style={{
                        background: c,
                        outline: avatarColor === c ? "2px solid white" : "none",
                        outlineOffset: 1,
                      }}
                    />
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const val = customColor.trim();
                    const hex = val.startsWith("#") ? val : `#${val}`;
                    if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
                      saveColor(hex);
                      setAvatarColor(hex);
                      setCustomColor("");
                      setShowAvatarEditor(false);
                    }
                  }}
                  className="flex gap-1"
                >
                  <input
                    type="text"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    placeholder="#a855f7"
                    maxLength={7}
                    className="flex-1 px-2 py-1 rounded-lg text-xs outline-none"
                    style={{
                      background: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-text)",
                    }}
                  />
                  <button
                    type="submit"
                    className="px-2 py-1 rounded-lg text-xs font-medium"
                    style={{ background: "var(--color-accent)", color: "#fff" }}
                  >
                    ✓
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-medium truncate" style={{ color: "var(--color-text)" }}>
              {profile?.display_name}
            </span>
            <WorkspaceSwitcher />
          </div>
          <button
            onClick={collapse}
            className="w-6 h-6 flex items-center justify-center rounded transition-colors hover:opacity-70"
            style={{ color: "var(--color-text-muted)" }}
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div
          className="flex shrink-0 px-4"
          style={{ borderBottom: "1px solid var(--color-border)" }}
        >
          {(["inbox", "tasks", "send"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="py-2 px-3 text-xs font-medium capitalize relative transition-colors"
              style={{
                color: activeTab === tab ? "var(--color-text)" : "var(--color-text-muted)",
                borderBottom: activeTab === tab ? "2px solid var(--color-accent)" : "2px solid transparent",
              }}
            >
              {tab === "inbox" && unreadCount > 0
                ? `Inbox (${unreadCount})`
                : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
          <div className="flex-1" onMouseDown={onDragStart} />
          <button
            onClick={signOut}
            className="py-2 text-xs transition-colors"
            style={{ color: "var(--color-text-muted)" }}
          >
            Çıkış
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === "inbox" && <Inbox />}
          {activeTab === "tasks" && <Tasks />}
          {activeTab === "send" && <Send onSent={() => setActiveTab("inbox")} />}
        </div>
      </div>
    </div>
  );
}

function playNotificationSound() {
  try {
    const ctx = new AudioContext();
    const t = ctx.currentTime;

    const strike = (freq: number, volume: number, detune: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.setValueAtTime(detune, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      osc.start(t);
      osc.stop(t + 1.2);
      osc.onended = () => ctx.close();
    };

    strike(1318, 0.25, 0);
    strike(659, 0.15, 0);
    strike(1318, 0.08, 8);
  } catch {
    // ses çalamazsa sessizce geç
  }
}

export function Avatar({
  name,
  size = 32,
  color,
  square = false,
}: {
  name: string;
  size?: number;
  color?: string | null;
  square?: boolean;
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const defaultColors = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b"];
  const bg = color ?? defaultColors[name.charCodeAt(0) % defaultColors.length];
  const radius = square ? `${size * 0.22}px` : "50%";

  return (
    <div
      className="flex items-center justify-center text-white font-semibold shrink-0"
      style={{ width: size, height: size, background: bg, fontSize: size * 0.38, borderRadius: radius }}
    >
      {initials}
    </div>
  );
}
