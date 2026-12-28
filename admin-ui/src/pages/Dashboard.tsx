import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, type Count, type DashboardData } from "../api";
import { filterQuery, useApp, useLoad } from "../context";
import FilterBar from "../components/FilterBar";
import { Empty, ErrorBox, Loading } from "../components/ui";

const BLUE = "#c4161c";
const GREEN = "#1f7a3a";
const GENDER: Record<string, [string, string]> = { female: ["Female", "#c4161c"], male: ["Male", GREEN], other: ["Other", "#c5922a"] };

function Panel({ title, rows, wide, children }: { title: string; rows: Count[]; wide?: boolean; children: React.ReactElement }) {
  const [table, setTable] = useState(false);
  return (
    <section className={`panel chart ${wide ? "wide" : ""}`}>
      <header><h2>{title}</h2><button type="button" className="link" onClick={() => setTable(!table)}>{table ? "Chart" : "Table"}</button></header>
      {!rows.length ? <Empty /> : table ? (
        <div className="scroll"><table><thead><tr><th>Label</th><th className="num">Applications</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.key}><td>{r.key}</td><td className="num">{r.count.toLocaleString("en-IN")}</td></tr>)}</tbody></table></div>
      ) : <ResponsiveContainer width="100%" height={280}>{children}</ResponsiveContainer>}
    </section>
  );
}

const axes = (key = "key", angled = false) => [
  <CartesianGrid key="g" stroke="#e8e8ec" vertical={false} />,
  <XAxis key="x" dataKey={key} fontSize={12} interval={angled ? 0 : "preserveStartEnd"}
    {...(angled ? { angle: -35, textAnchor: "end" as const, height: 80 } : {})} />,
  <YAxis key="y" allowDecimals={false} fontSize={12} width={44} />,
  <Tooltip key="t" />,
];

export default function Dashboard() {
  const { filters } = useApp();
  const [granularity, setGranularity] = useState("day");
  const query = filterQuery(filters, { granularity });
  const { data, error, loading } = useLoad(query, () => api<DashboardData>(`/admin/dashboard?${query}`));

  let body = loading ? <Loading /> : null;
  if (data && !loading) {
    const c = data.cards;
    const cards: [string, number][] = [["Total applications", c.total], ["Today", c.today], ["This month", c.thisMonth]];
    const gender = data.byGender.map((g) => ({ key: GENDER[g.key]?.[0] ?? g.key, count: g.count, color: GENDER[g.key]?.[1] ?? BLUE }));
    let running = 0;
    const cumulative = data.trend.map((t) => ({ key: t.key, count: (running += t.count) }));
    const districts = data.byDistrict.slice(0, 15);
    const pie = (rows: { key: string; count: number; color: string }[], inner: number) => (
      <PieChart>
        <Pie data={rows} dataKey="count" nameKey="key" innerRadius={inner} outerRadius={95} label={(p) => String(p.value)}
          stroke="#fff" strokeWidth={2}>
          {rows.map((r) => <Cell key={r.key} fill={r.color} />)}
        </Pie>
        <Tooltip /><Legend />
      </PieChart>
    );
    body = (
      <>
        <div className="cards">
          {cards.map(([label, value]) => <div className="card" key={label}><span>{label}</span><strong>{value.toLocaleString("en-IN")}</strong></div>)}
        </div>
        <div className="toolbar">
          <span>Trend by</span>
          {["day", "week", "month", "year"].map((g) => (
            <button key={g} type="button" className={g === granularity ? "primary" : ""} onClick={() => setGranularity(g)}>
              {{ day: "Daily", week: "Weekly", month: "Monthly", year: "Yearly" }[g]}
            </button>
          ))}
        </div>
        <div className="charts">
          <Panel title="Application trend" rows={data.trend}>
            <LineChart data={data.trend}>{axes()}<Line dataKey="count" name="Applications" stroke={BLUE} strokeWidth={2} dot={{ r: 4 }} /></LineChart>
          </Panel>
          <Panel title="Cumulative applications" rows={cumulative}>
            <AreaChart data={cumulative}>{axes()}<Area dataKey="count" name="Total to date" stroke={BLUE} strokeWidth={2} fill={BLUE} fillOpacity={0.15} dot={{ r: 4 }} /></AreaChart>
          </Panel>
          <Panel title="Applicants by gender" rows={gender}>{pie(gender, 60)}</Panel>
          <Panel title={data.byDistrict.length > 15 ? "Top 15 districts (table lists all)" : "District-wise applications"} rows={data.byDistrict} wide>
            <BarChart data={districts}>{axes("key", true)}<Bar dataKey="count" name="Applications" fill={GREEN} radius={[4, 4, 0, 0]} maxBarSize={40} /></BarChart>
          </Panel>
          <Panel title="Constituency-wise (top 15)" rows={data.byConstituency} wide>
            <BarChart data={data.byConstituency.slice(0, 15)}>{axes("key", true)}<Bar dataKey="count" name="Applications" fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={40} /></BarChart>
          </Panel>
          <Panel title="State-wise applications" rows={data.byState} wide>
            <BarChart data={data.byState}>{axes()}<Bar dataKey="count" name="Applications" fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={60} /></BarChart>
          </Panel>
        </div>
      </>
    );
  }
  return (
    <>
      <h1>Dashboard</h1>
      <FilterBar />
      <ErrorBox message={error} />
      {body}
    </>
  );
}
