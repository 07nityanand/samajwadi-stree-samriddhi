import { useState } from "react";
import { api, formatDateTime, type User } from "../api";
import { useApp, useLoad } from "../context";
import { ErrorBox, Loading, Modal } from "../components/ui";

const ROLES = [["SUPER_ADMIN", "Super Admin"], ["ADMIN", "Admin"], ["VIEWER", "Viewer"]];
const blank = { id: 0, username: "", fullName: "", role: "VIEWER", active: true, password: "" };

export default function Users() {
  const { me } = useApp();
  const { data, error, loading, reload } = useLoad("users", () => api<User[]>("/admin/users"));
  const [form, setForm] = useState<typeof blank | null>(null);
  const [saveError, setSaveError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaveError("");
    const f = form!;
    try {
      if (f.id) await api(`/admin/users/${f.id}`, "PUT", { fullName: f.fullName, role: f.role, active: f.active, password: f.password || null });
      else await api("/admin/users", "POST", { username: f.username, fullName: f.fullName, role: f.role, password: f.password });
      setForm(null); reload();
    } catch (err) { setSaveError((err as Error).message); }
  };

  return (
    <>
      <h1>Admin users</h1>
      <div className="toolbar"><span className="spacer" /><button type="button" className="primary" onClick={() => { setSaveError(""); setForm(blank); }}>Add user</button></div>
      <ErrorBox message={error} />
      <div className="panel scroll">
        <table>
          <thead><tr><th>Username</th><th>Name</th><th>Role</th><th>Status</th><th>Last login</th><th /></tr></thead>
          <tbody>
            {data?.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td><td>{u.fullName}</td><td>{ROLES.find(([v]) => v === u.role)?.[1]}</td>
                <td>{u.active ? "Active" : "Disabled"}</td><td>{formatDateTime(u.lastLoginAt)}</td>
                <td><button type="button" className="link" onClick={() => { setSaveError(""); setForm({ ...u, password: "" }); }}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <Loading />}
      </div>
      {form && (
        <Modal title={form.id ? `Edit ${form.username}` : "Add user"} onClose={() => setForm(null)}>
          <form onSubmit={save}>
            {!form.id && <label>Username<input required pattern="[A-Za-z0-9._\-]{3,60}" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>}
            <label>Full name<input required maxLength={150} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
            <label>Role<select value={form.role} disabled={form.id === me.id} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            {form.id !== me.id && <label>{form.id ? "Reset password (optional)" : "Password"}
              <input type="password" autoComplete="new-password" minLength={12} maxLength={72} required={!form.id} value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>}
            {!!form.id && form.id !== me.id && <label className="inline"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active</label>}
            <ErrorBox message={saveError} />
            <div className="actions"><span className="spacer" />
              <button type="button" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="primary">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
