import { Link, useParams } from "react-router-dom";
import { api, formatDateTime, type Detail } from "../api";
import { useLoad } from "../context";
import { ErrorBox, Loading } from "../components/ui";

const rupees = (n: number | null) => (n == null ? "—" : "₹" + n.toLocaleString("en-IN"));
const yesNo = (b: boolean) => (b ? "Yes" : "No");

function Section({ title, items }: { title: string; items: [string, React.ReactNode][] }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <dl>{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? "—"}</dd></div>)}</dl>
    </section>
  );
}

export default function ApplicationDetail() {
  const { id } = useParams();
  const { data: d, error, loading } = useLoad(id!, () => api<Detail>(`/admin/applications/${id}`));

  if (!d) return loading ? <Loading /> : <ErrorBox message={error} />;
  const s = d.summary;

  return (
    <>
      <p><Link to="/applications">← Applications</Link></p>
      <h1>{s.applicationNo}</h1>
      <p className="muted">Submitted {formatDateTime(s.submittedAt)}</p>
      <div className="detail">
        <div>
          <Section title="Applicant" items={[["Name", s.name], ["Father / Husband", s.guardian], ["Age", s.age], ["Gender", s.gender.charAt(0).toUpperCase() + s.gender.slice(1)],
            ["Mobile", s.mobile], ["Address", d.address], ["Constituency", s.constituency], ["District", s.district],
            ["State", d.state], ["PIN code", s.pincode], ["UP resident declaration", yesNo(d.upResident)], ["Form language", d.language]]} />
          <Section title="Women's honour and wedding" items={[["Women in family", d.womenCount], ["Estimated amount", rupees(d.womenAmount)],
            ["Wedding in family", yesNo(d.wedding)], ["Bride's name", d.brideName], ["Wedding date", d.weddingDate]]} />
          <Section title="Farmer loan and electricity dues" items={[["Has dues", yesNo(d.dues)], ["Farmer loan", rupees(d.farmerLoan)],
            ["Electricity due", rupees(d.electricityDue)]]} />
          <Section title="Unemployment allowance" items={[["Youth name", d.unempName], ["Age", d.unempAge], ["Mobile", d.unempMobile],
            ["Unemployed in family", d.unempCount], ["Estimated per month", rupees(d.unempAmount)]]} />
          <section className="panel scroll">
            <h2>Laptop students</h2>
            {d.laptopStudents.length === 0 ? <p className="muted">None.</p> : (
              <table><thead><tr><th>Name</th><th>12th status</th><th>Mobile</th></tr></thead>
                <tbody>{d.laptopStudents.map((st, i) => <tr key={i}><td>{st.name}</td><td>{st.status === "passed" ? "Passed" : "Pursuing"}</td><td>{st.mobile}</td></tr>)}</tbody></table>
            )}
          </section>
        </div>
        <aside>
          {d.remarks && (
            <section className="panel">
              <h2>Latest remarks</h2>
              <p>{d.remarks}</p>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
