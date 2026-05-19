import { useTasksStore } from "../stores/tasks";
import type { Task } from "../lib/supabase";
import { Avatar } from "./Widget";

export default function TaskRow({ task }: { task: Task }) {
  const { markDone } = useTasksStore();
  const fromName = task.from_profile?.display_name ?? "?";

  return (
    <div
      className="flex items-start gap-3 px-4 py-3 transition-opacity"
      style={{
        opacity: task.completed ? 0.4 : 1,
        borderBottom: "1px solid var(--color-border)",
      }}
    >
      <button
        onClick={() => !task.completed && markDone(task.id)}
        disabled={task.completed}
        className="mt-0.5 w-4 h-4 rounded shrink-0 flex items-center justify-center border transition-colors"
        style={{
          borderColor: task.completed ? "var(--color-success)" : "var(--color-border)",
          background: task.completed ? "var(--color-success)" : "transparent",
          color: "#fff",
          cursor: task.completed ? "default" : "pointer",
        }}
      >
        {task.completed && <span style={{ fontSize: 10 }}>✓</span>}
      </button>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm leading-snug"
          style={{
            color: "var(--color-text)",
            textDecoration: task.completed ? "line-through" : "none",
          }}
        >
          {task.message}
        </p>
        <div className="flex items-center gap-1.5 mt-1">
          <Avatar name={fromName} size={14} />
          <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            {fromName}
          </span>
        </div>
      </div>
    </div>
  );
}
