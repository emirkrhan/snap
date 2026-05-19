import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../stores/auth";
import { onDragStart } from "../lib/drag";

export default function Onboarding() {
  const { session, setProfile } = useAuthStore();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!session) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .insert({
        id: session.user.id,
        username: username.trim().toLowerCase(),
        display_name: displayName.trim(),
      })
      .select()
      .single();

    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        setError("Bu kullanıcı adı alınmış, başka bir tane dene.");
      } else {
        setError(error.message);
      }
      return;
    }
    setProfile(data);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen px-6 gap-6 relative"
      style={{ background: "var(--color-bg)" }}
      onMouseDown={onDragStart}>
      <div className="flex flex-col items-center gap-1">
        <h1 className="text-base font-semibold" style={{ color: "var(--color-text)" }}>
          Profilini oluştur
        </h1>
        <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
          Ekip arkadaşların seni nasıl görecek?
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full">
        <div className="flex flex-col gap-1">
          <label className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Görünen ad
          </label>
          <input
            type="text"
            placeholder="Adın"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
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
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Kullanıcı adı
          </label>
          <input
            type="text"
            placeholder="ornek_kullanici"
            value={username}
            onChange={(e) => setUsername(e.target.value.replace(/[^a-z0-9_]/gi, "").toLowerCase())}
            required
            minLength={3}
            maxLength={30}
            pattern="[a-z0-9_]+"
            className="w-full px-3 py-2 rounded-lg text-sm outline-none"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          />
        </div>
        {error && (
          <p className="text-xs" style={{ color: "var(--color-danger)" }}>{error}</p>
        )}
        <button
          type="submit"
          disabled={loading || !username || !displayName}
          className="w-full py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50"
          style={{ background: "var(--color-accent)", color: "#fff" }}
        >
          {loading ? "Kaydediliyor..." : "Başla"}
        </button>
      </form>
    </div>
  );
}
