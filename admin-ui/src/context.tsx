import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type Constituency, type Me } from "./api";

export interface Filters {
  q: string; from: string; to: string; state: string; district: string; constituencyNo: string; status: string;
  name: string; gender: string; minAge: string; maxAge: string;
  mahila: string; wedding: string; dues: string; unemployed: string; laptop: string;
}
export const EMPTY_FILTERS: Filters = {
  q: "", from: "", to: "", state: "", district: "", constituencyNo: "", status: "", name: "", gender: "",
  minAge: "", maxAge: "", mahila: "", wedding: "", dues: "", unemployed: "", laptop: "",
};
export const filterQuery = (f: Filters, extra: Record<string, string | number | boolean> = {}) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (String(v) !== "") p.set(k, String(v));
  return p.toString();
};

interface Ctx {
  me: Me; can: (p: string) => boolean;
  filters: Filters; setFilters: (f: Filters) => void;
  constituencies: Constituency[];
}
const AppContext = createContext<Ctx | null>(null);
export const useApp = () => useContext(AppContext)!;

export function AppProvider({ me, children }: { me: Me; children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);
  useEffect(() => { api<Constituency[]>("/admin/constituencies").then(setConstituencies).catch(() => {}); }, []);
  const can = (p: string) => me.permissions.includes(p);
  return <AppContext.Provider value={{ me, can, filters, setFilters, constituencies }}>{children}</AppContext.Provider>;
}

/** Loads data whenever `key` changes; ignores responses from superseded requests. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    load()
      .then((d) => current && setData(d))
      .catch((e: Error) => { if (current) { setData(undefined); setError(e.message); } })
      .finally(() => current && setLoading(false));
    return () => { current = false; };
  }, [key, tick]);
  return { data, error, loading, reload: () => setTick((t) => t + 1) };
}
