import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, download, formatDateTime, type Page, type Summary } from "../api";
import { filterQuery, useApp, useLoad } from "../context";
import FilterBar from "../components/FilterBar";
import { Empty, ErrorBox, Loading } from "../components/ui";

const COLUMNS: [string, string | null][] = [["Application ID", "applicationNo"], ["Applicant", "name"], ["Age", "age"],
  ["Mobile", null], ["District", "district"], ["Constituency", "constituencyNo"], ["Submitted", "submittedAt"]];

export default function Applications() {
  const { filters, can } = useApp();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [sort, setSort] = useState({ by: "submittedAt", asc: false });
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { setPage(0); }, [filters]);

  const query = filterQuery(filters, { page, size, sort: sort.by, asc: sort.asc });
  const { data, error, loading } = useLoad(query, () => api<Page<Summary>>(`/admin/applications?${query}`));
  const rows = data?.content ?? [];

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setActionError("");
    try { await fn(); } catch (e) { setActionError((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Applications</h1>
      <FilterBar />
      <div className="toolbar">
        <strong>{data ? `${data.totalElements.toLocaleString("en-IN")} result(s)` : ""}</strong>
        <span className="spacer" />
        {can("APPLICATION_EXPORT") && (["csv", "xlsx", "pdf"] as const).map((f) => (
          <button key={f} type="button" disabled={busy} onClick={() => run(() => download(`/admin/applications/export/${f}?${filterQuery(filters)}`))}>
            Export {f === "xlsx" ? "Excel" : f.toUpperCase()}
          </button>
        ))}
      </div>
      <ErrorBox message={error || actionError} />
      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              {COLUMNS.map(([label, key]) => (
                <th key={label} aria-sort={sort.by === key ? (sort.asc ? "ascending" : "descending") : undefined}>
                  {key ? <button type="button" className="sort" onClick={() => { setSort({ by: key, asc: sort.by === key ? !sort.asc : true }); setPage(0); }}>
                    {label} {sort.by === key ? (sort.asc ? "▲" : "▼") : ""}
                  </button> : label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link to={`/applications/${r.id}`}>{r.applicationNo}</Link></td>
                <td>{r.name}<div className="muted">{r.guardian}</div></td>
                <td>{r.age}</td><td>{r.mobile}</td><td>{r.district}</td><td>{r.constituency}</td>
                <td>{formatDateTime(r.submittedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading ? <Loading /> : !rows.length && !error && <Empty text="No applications found." />}
      </div>
      {data && data.totalPages > 0 && (
        <div className="toolbar">
          <label className="inline">Rows <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>
            {[10, 20, 50, 100].map((n) => <option key={n}>{n}</option>)}
          </select></label>
          <span className="spacer" />
          <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page + 1} of {data.totalPages}</span>
          <button type="button" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
