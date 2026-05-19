import { useState } from "react";
import { supabase } from "../lib/supabase";
import { onDragStart } from "../lib/drag";

type Mode = "login" | "register" | "loading";

export default function Login() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMode("loading");

    const fn = mode === "register"
      ? supabase.auth.signUp({ email: email.trim(), password })
      : supabase.auth.signInWithPassword({ email: email.trim(), password });

    const { error } = await fn;
    if (error) {
      setError(error.message);
      setMode(mode === "loading" ? "login" : mode);
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center h-screen px-6 gap-5"
      style={{ background: "var(--color-bg)" }}
      onMouseDown={onDragStart}
    >
      <div className="flex flex-col items-center gap-1.5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold text-white"
          style={{ background: "var(--color-accent)" }}
        >
          S
        </div>
        <h1 className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
          {mode === "register" ? "Hesap oluştur" : "Snap'e giriş yap"}
        </h1>
      </div>

      {mode === "loading" ? (
        <div
          className="w-5 h-5 rounded-full border-2 animate-spin"
          style={{ borderColor: "var(--color-border)", borderTopColor: "var(--color-accent)" }}
        />
      ) : (
        <form onSubmit={handle} className="flex flex-col gap-2 w-full">
          <input
            type="email"
            placeholder="E-posta"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            className="w-full px-3 py-2 rounded-lg text-sm outline-none"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          />
          <input
            type="password"
            placeholder="Şifre"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text)",
            }}
          />
          {error && (
            <p className="text-xs" style={{ color: "var(--color-danger)" }}>{error}</p>
          )}
          <button
            type="submit"
            disabled={!email || !password}
            className="w-full py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-40"
            style={{ background: "var(--color-accent)", color: "#fff" }}
          >
            {mode === "register" ? "Kayıt ol" : "Giriş yap"}
          </button>
          <button
            type="button"
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            className="text-xs text-center"
            style={{ color: "var(--color-text-muted)" }}
          >
            {mode === "login" ? "Hesabın yok mu? Kayıt ol" : "Zaten hesabın var mı? Giriş yap"}
          </button>
        </form>
      )}
    </div>
  );
}
