import { useState } from "react";
import { api, formatDateTime, type Activity } from "../api";
import { useLoad } from "../context";
import { Empty, ErrorBox, Loading } from "../components/ui";

export default function ActivityLog() {
  const [page, setPage] = useState(0);
  const { data, error, loading } = useLoad(String(page), () =>
    api<{ content: Activity[]; totalPages: number }>(`/admin/activity?page=${page}`));
  return (
    <>
      <h1>Activity history</h1>
      <ErrorBox message={error} />
      <div className="panel scroll">
        <table>
          <thead><tr><th>When</th><th>User</th><th>Action</th><th>Details</th><th>IP address</th></tr></thead>
          <tbody>{data?.content.map((a) => (
            <tr key={a.id}><td>{formatDateTime(a.createdAt)}</td><td>{a.username}</td><td>{a.action}</td><td>{a.details}</td><td>{a.ipAddress}</td></tr>
          ))}</tbody>
        </table>
        {loading ? <Loading /> : !data?.content.length && <Empty text="No activity yet." />}
      </div>
      <div className="toolbar"><span className="spacer" />
        <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page + 1} of {Math.max(data?.totalPages ?? 1, 1)}</span>
        <button type="button" disabled={page + 1 >= (data?.totalPages ?? 1)} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </>
  );
}
