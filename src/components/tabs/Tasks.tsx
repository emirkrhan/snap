import { useTasksStore } from "../../stores/tasks";
import TaskRow from "../TaskRow";

export default function Tasks() {
  const { tasks } = useTasksStore();

  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const visible = tasks.filter((t) => {
    if (!t.completed) return true;
    return new Date(t.completed_at!).getTime() > cutoff;
  });

  const active = visible.filter((t) => !t.completed);
  const done = visible.filter((t) => t.completed);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {active.length === 0 && done.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 py-8">
            <span className="text-2xl">✅</span>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Aktif görev yok
            </p>
          </div>
        ) : (
          <>
            {active.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
            {done.length > 0 && (
              <>
                <div
                  className="px-4 py-1.5 text-xs"
                  style={{ color: "var(--color-text-muted)", background: "var(--color-surface)" }}
                >
                  Tamamlananlar
                </div>
                {done.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
