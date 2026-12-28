export type Status = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
export const STATUSES: Status[] = ["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED"];
export const STATUS_LABEL: Record<Status, string> = {
  PENDING: "Pending", UNDER_REVIEW: "Under Review", APPROVED: "Approved", REJECTED: "Rejected",
};

export interface Me { id: number; username: string; fullName: string; role: string; permissions: string[] }
export interface Summary {
  id: number; applicationNo: string; name: string; guardian: string; age: number; gender: string; mobile: string;
  constituency: string; district: string; pincode: string; status: Status; submittedAt: string;
}
export interface Detail {
  summary: Summary; address: string; state: string; language: string; remarks: string | null;
  statusUpdatedAt: string | null; statusUpdatedBy: string | null; version: number;
  womenCount: number; womenAmount: number; wedding: boolean; brideName: string | null; weddingDate: string | null;
  dues: boolean; farmerLoan: number | null; electricityDue: number | null; unempName: string | null;
  unempAge: number | null; unempMobile: string; unempCount: number; unempAmount: number; upResident: boolean;
  laptopStudents: { name: string; status: string; mobile: string }[];
  history: { fromStatus: Status | null; toStatus: Status; remarks: string | null; changedBy: string | null; changedAt: string }[];
}
export interface Page<T> { content: T[]; totalElements: number; totalPages: number; page: number; size: number }
export interface Count { key: string; count: number }
export interface DashboardData {
  cards: { total: number; pending: number; underReview: number; approved: number; rejected: number; today: number; thisMonth: number };
  byStatus: Count[]; byState: Count[]; byDistrict: Count[]; byConstituency: Count[]; byGender: Count[]; trend: Count[];
}
export interface Constituency { number: number; hindi: string; english: string; district: string }
export interface User { id: number; username: string; fullName: string; role: string; active: boolean; lastLoginAt: string | null }
export interface Activity { id: number; username: string; action: string; details: string | null; ipAddress: string | null; createdAt: string }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

const csrfToken = () => decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? "");

export async function api<T = void>(path: string, method = "GET", body?: unknown): Promise<T> {
  if (method !== "GET" && !csrfToken()) await fetch("/api/auth/csrf");
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["X-XSRF-TOKEN"] = csrfToken();
  const res = await fetch("/api" + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!res.ok) {
    if (res.status === 401 && path !== "/auth/login") onUnauthorized();
    const err = await res.json().catch(() => null);
    const fields = err?.fields ? Object.entries(err.fields).map(([k, v]) => `${k}: ${v}`).join("; ") : "";
    throw new ApiError(res.status, fields || err?.message || `Request failed (${res.status})`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function download(path: string) {
  const res = await fetch("/api" + path);
  if (!res.ok) throw new ApiError(res.status, (await res.json().catch(() => null))?.message ?? "Export failed");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = res.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "export";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const formatDateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—";
