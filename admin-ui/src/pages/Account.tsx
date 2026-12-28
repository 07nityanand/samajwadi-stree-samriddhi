import { useState } from "react";
import { api } from "../api";
import { useApp } from "../context";
import { ErrorBox } from "../components/ui";

export default function Account() {
  const { me } = useApp();
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNext] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setDone(false);
    try {
      await api("/auth/password", "POST", { currentPassword, newPassword });
      setCurrent(""); setNext(""); setDone(true);
    } catch (err) { setError((err as Error).message); }
  };
  return (
    <>
      <h1>My account</h1>
      <form className="panel narrow" onSubmit={submit}>
        <p>{me.fullName} ({me.username})</p>
        <label>Current password<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrent(e.target.value)} /></label>
        <label>New password (12 characters or more)<input type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={newPassword} onChange={(e) => setNext(e.target.value)} /></label>
        <ErrorBox message={error} />
        {done && <div className="success" role="status">Password changed.</div>}
        <button type="submit" className="primary">Change password</button>
      </form>
    </>
  );
}
