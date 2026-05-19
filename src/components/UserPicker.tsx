import { useEffect, useRef, useState } from "react";
import type { Profile } from "../lib/supabase";
import { Avatar } from "./Widget";

type Props = {
  value: Profile | null;
  onChange: (p: Profile | null) => void;
  candidates: Profile[]; // workspace üyeleri
};

export default function UserPicker({ value, onChange, candidates }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = candidates.filter((p) =>
    query ? p.display_name.toLowerCase().includes(query.toLowerCase()) : true
  );

  return (
    <div ref={ref} className="relative">
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-text"
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
        onClick={() => !value && setOpen(true)}
      >
        {value ? (
          <>
            <Avatar name={value.display_name} size={20} />
            <span className="flex-1 text-sm" style={{ color: "var(--color-text)" }}>
              {value.display_name}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onChange(null); setQuery(""); }}
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              ✕
            </button>
          </>
        ) : (
          <input
            type="text"
            placeholder={candidates.length === 0 ? "Workspace'te başka üye yok" : "Kişi seç..."}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            disabled={candidates.length === 0}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: "var(--color-text)" }}
          />
        )}
      </div>

      {open && !value && filtered.length > 0 && (
        <div
          className="absolute left-0 right-0 top-full mt-1 rounded-lg overflow-hidden z-50"
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            maxHeight: "160px",
            overflowY: "auto",
          }}
        >
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => { onChange(p); setQuery(""); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-left hover:opacity-80"
              style={{ color: "var(--color-text)" }}
            >
              <Avatar name={p.display_name} size={20} />
              <span className="text-sm">{p.display_name}</span>
              <span className="text-xs ml-auto" style={{ color: "var(--color-text-muted)" }}>
                @{p.username}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
