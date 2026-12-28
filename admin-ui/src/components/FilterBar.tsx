import { useState } from "react";
import { EMPTY_FILTERS, useApp, type Filters } from "../context";
import { SearchSelect } from "./ui";

export default function FilterBar() {
  const { filters, setFilters, constituencies } = useApp();
  const [draft, setDraft] = useState<Filters>(filters);
  const [more, setMore] = useState(false);
  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));
  const districts = [...new Set(constituencies.map((c) => c.district))].sort();
  const inDistrict = constituencies.filter((c) => !draft.district || c.district === draft.district);

  const select = (key: keyof Filters, label: string, options: [string, string][]) => (
    <label>{label}
      <select value={draft[key]} onChange={(e) => set({ [key]: e.target.value })}>
        <option value="">All</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  const input = (key: keyof Filters, label: string, type = "text") => (
    <label>{label}<input type={type} value={draft[key]} onChange={(e) => set({ [key]: e.target.value })} /></label>
  );
  const yesNo: [string, string][] = [["true", "Yes"], ["false", "No"]];
  const applied = Object.values(filters).filter(Boolean).length;

  return (
    <form className="panel filters" onSubmit={(e) => { e.preventDefault(); setFilters(draft); }}>
      <div className="filter-grid">
        <label className="wide">Search
          <input type="search" placeholder="Application ID, name, guardian, mobile, address, PIN…" value={draft.q}
            onChange={(e) => set({ q: e.target.value })} />
        </label>
        {input("from", "From date", "date")}
        {input("to", "To date", "date")}
        {select("mahila", "महिला सम्मान निधि", yesNo)}
        {select("wedding", "शादी", yesNo)}
        {select("dues", "किसान राहत", yesNo)}
        {select("unemployed", "बेरोजगार", yesNo)}
        {select("laptop", "फ्री लैपटॉप", yesNo)}
        {select("state", "State", [["Uttar Pradesh", "Uttar Pradesh"]])}
        <label>District
          <SearchSelect placeholder="All districts" value={draft.district}
            options={districts.map((d) => ({ value: d, label: d }))}
            onChange={(v) => set({ district: v, constituencyNo: "" })} />
        </label>
        <label>Constituency
          <SearchSelect placeholder="All constituencies" value={draft.constituencyNo}
            options={inDistrict.map((c) => ({ value: String(c.number), label: `${c.number}. ${c.english} · ${c.hindi}` }))}
            onChange={(v) => set({ constituencyNo: v })} />
        </label>
        {more && <>
          {input("name", "Applicant name")}
          {select("gender", "Gender", [["female", "Female"], ["male", "Male"], ["other", "Other"]])}
          {input("minAge", "Minimum age", "number")}
          {input("maxAge", "Maximum age", "number")}
        </>}
      </div>
      <div className="actions">
        <button type="button" className="link" onClick={() => setMore(!more)}>{more ? "Fewer filters" : "More filters"}</button>
        <span className="spacer" />
        {applied > 0 && <span className="muted">{applied} filter{applied > 1 ? "s" : ""} applied</span>}
        <button type="button" onClick={() => { setDraft(EMPTY_FILTERS); setFilters(EMPTY_FILTERS); }}>Reset</button>
        <button type="submit" className="primary">Apply</button>
      </div>
    </form>
  );
}
