import { useState } from "react";
import { api, type Me } from "../api";
import { ErrorBox } from "../components/ui";

export default function Login({ onLogin }: { onLogin: (me: Me) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const me = await api<Me>("/auth/login", "POST", { username, password });
      await api("/auth/csrf");
      onLogin(me);
    } catch (err) { setError((err as Error).message); setBusy(false); }
  };
  return (
    <main className="login">
      <form className="panel" onSubmit={submit}>
        <p className="login-mark">समाजवादी पार्टी</p>
        <h1>Application Management</h1>
        <p className="muted">Sign in with your admin account.</p>
        <label>Username<input autoFocus autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <ErrorBox message={error} />
        <button type="submit" className="primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
