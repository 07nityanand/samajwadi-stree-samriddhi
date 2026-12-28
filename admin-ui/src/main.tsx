import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { api, setUnauthorizedHandler, type Me } from "./api";
import { AppProvider } from "./context";
import { Loading } from "./components/ui";
import Account from "./pages/Account";
import ActivityLog from "./pages/ActivityLog";
import ApplicationDetail from "./pages/ApplicationDetail";
import Applications from "./pages/Applications";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Users from "./pages/Users";
import "./styles.css";

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;

function PartyHeader() {
  return (
    <header className="party-header">
      <div className="party-brand">
        <div className="party-brand-left">
          <img className="party-logo" src={asset("logo1.png")} alt="समाजवादी पार्टी" />
          <div>
            <h1>समाजवादी पार्टी</h1>
            <p>स्त्री सम्मान · समृद्धि · साइकिल</p>
          </div>
        </div>
        <div className="party-leader">
          <div className="party-leader-frame">
            <img src={asset("akhilesh-yadav.jpg")} alt="अखिलेश यादव" />
          </div>
          <span>अखिलेश यादव</span>
        </div>
        <div className="party-cycle">
          <img src={asset("cycle.png")} alt="साइकिल" />
          <span>चुनाव निशान: साइकिल</span>
          <small>समाजवादी पार्टी को वोट दें</small>
        </div>
      </div>
      <div className="party-pranpatra">
        <div className="pp-side">
          <img src={asset("sketch-0.jpg")} alt="" />
          <span>2027 में बदलाव का संकल्प</span>
        </div>
        <div className="pp-center">
          <div className="pp-top">सत्ताइस का संकल्प</div>
          <div className="pp-rule green" />
          <div className="pp-main">पीडीए का प्रणपत्र</div>
          <div className="pp-rule blue" />
          <div className="pp-pill">जन-मन का मैनिफेस्टो<span />2027</div>
        </div>
        <div className="pp-side">
          <img src={asset("sketch-1.jpg")} alt="" />
          <span>संविधान और पीडीए सम्मान</span>
        </div>
      </div>
    </header>
  );
}

function App() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  useEffect(() => {
    setUnauthorizedHandler(() => setMe(null));
    api<Me>("/auth/me").then(setMe).catch(() => setMe(null));
  }, []);
  if (me === undefined) return <><PartyHeader /><Loading /></>;
  if (me === null) return <><PartyHeader /><Login onLogin={setMe} /></>;
  const can = (p: string) => me.permissions.includes(p);
  const logout = () => api("/auth/logout", "POST").finally(() => setMe(null));
  return (
    <AppProvider me={me}>
      <div className="shell">
      <PartyHeader />
      <div className="layout">
        <nav className="sidebar">
          <div className="brand">समाजवादी समृद्धि<small>Application Management</small></div>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/applications">Applications</NavLink>
          {can("ADMIN_MANAGE") && <NavLink to="/users">Admin users</NavLink>}
          {can("ACTIVITY_VIEW") && <NavLink to="/activity">Activity history</NavLink>}
          <div className="who">
            <NavLink to="/account">{me.fullName}</NavLink>
            <span>{me.role.replace("_", " ")}</span>
            <button type="button" onClick={logout}>Sign out</button>
          </div>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/applications/:id" element={<ApplicationDetail />} />
            {can("ADMIN_MANAGE") && <Route path="/users" element={<Users />} />}
            {can("ACTIVITY_VIEW") && <Route path="/activity" element={<ActivityLog />} />}
            <Route path="/account" element={<Account />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      </div>
    </AppProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
