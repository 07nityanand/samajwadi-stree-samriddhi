import type { Lang } from "./i18n";
import { VALID_CONSTITUENCIES } from "./constituencies";

export const DRAFT_KEY = "sp-stree-samriddhi-draft";
export const APP_KEY = "sp-stree-samriddhi-applications";
export const LANG_KEY = "sp-samriddhi-lang";
export const TEXT_SIZE_KEY = "sp-samriddhi-large-text";
export const TOKEN_SEQ_KEY = "sp-samriddhi-token-seq";
export const LAPTOP_MAX = 10;

export const LEADER_SRC = "/akhilesh-yadav.jpg";
export const CYCLE_SRC = "/cycle.png";
export const SKETCH_LEFT = "/sketch-0.jpg";
export const SKETCH_RIGHT = "/sketch-1.jpg";
export const LOGO_SRC = "/logo1.png";

export const MANIFESTO_FULL = "/manifesto/manifesto-2027-EIGHTH-Draft-Edited.pdf";
export const MANIFESTO_MINI = "/manifesto/PRAMUKH-Vaade-Manifesto-2027(Mini).cdr.pdf";

export type FormState = {
  name: string;
  guardian: string;
  age: string;
  address: string;
  constituency: string;
  pincode: string;
  mobile: string;
  womenCount: string;
  farmerLoan: string;
  electricityDue: string;
  unempName: string;
  unempAge: string;
  unempMobile: string;
  unempCount: string;
  gender: string;
  wedding: string;
  dues: string;
  unempApply: string;
  unempEdu: string;
  upResident: boolean;
  laptopCount: string;
  laptopMobiles: string[];
};

export type SubmittedRecord = FormState & {
  id: string;
  submittedAt: string;
  amount: number;
  unempAmount: number;
  pincode: string;
};

export const emptyForm = (): FormState => ({
  name: "",
  guardian: "",
  age: "",
  address: "",
  constituency: "",
  pincode: "",
  mobile: "",
  womenCount: "",
  farmerLoan: "",
  electricityDue: "",
  unempName: "",
  unempAge: "",
  unempMobile: "",
  unempCount: "",
  gender: "",
  wedding: "",
  dues: "",
  unempApply: "",
  unempEdu: "",
  upResident: false,
  laptopCount: "",
  laptopMobiles: [],
});

export function money(n: number): string {
  return Number(n).toLocaleString("en-IN");
}

export function esc(v: unknown): string {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function extractUpPincode(address: string): string {
  const matches = address.match(/\b(\d{6})\b/g) || [];
  const up = matches.find((p) => /^2[0-8]\d{4}$/.test(p));
  return up || "226001";
}

export function laptopCountValue(raw: string): number {
  const t = (raw || "").trim();
  if (t === "") return 0;
  const n = Math.floor(Number(t));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, LAPTOP_MAX);
}

export function laptopPromiseText(count: number, en: boolean): string {
  if (en) {
    const who = count === 1 ? "student" : "students";
    return "In your family, " + count + " " + who + " will receive a free laptop.";
  }
  if (count === 1) return "आपके परिवार में 1 छात्र-छात्रा को फ्री लैपटॉप मिलेगा।";
  return "आपके परिवार में " + count + " छात्रा-छात्रों को फ्री लैपटॉप मिलेगा।";
}

export function laptopMobileLabel(n: number, en: boolean): string {
  return en ? "Student " + n + " mobile number" : "छात्र " + n + " का मोबाइल नंबर";
}

export function laptopSummaryText(count: number, en: boolean): string {
  if (count > 0) return laptopPromiseText(count, en);
  return en ? "None" : "कोई नहीं";
}

export function newSubmissionKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function applicationId(): string {
  const next = Number(localStorage.getItem(TOKEN_SEQ_KEY) || "0") + 1;
  localStorage.setItem(TOKEN_SEQ_KEY, String(next));
  return "SP-2027-" + String(next).padStart(4, "0");
}

export function formatIstDateTime(isoStr: string, en: boolean): string {
  try {
    return new Date(isoStr).toLocaleString(en ? "en-IN" : "hi-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return isoStr;
  }
}

export type FieldErrors = Record<string, string>;

export function validate(data: FormState, lang: Lang): FieldErrors {
  const en = lang === "en";
  const errors: FieldErrors = {};
  const fail = (name: string, msg: string) => {
    errors[name] = msg;
  };

  if (!data.name) fail("name", en ? "Please enter your full name." : "कृपया नाम लिखें।");
  if (!data.guardian) fail("guardian", en ? "Please enter father's or husband's name." : "कृपया पिता / पति का नाम लिखें।");
  if (!data.age || Number(data.age) < 18 || Number(data.age) > 120) fail("age", en ? "Age must be between 18 and 120 years." : "आयु 18 से 120 वर्ष के बीच होनी चाहिए।");
  if (!data.gender) fail("gender", en ? "Please select gender." : "कृपया लिंग चुनें।");
  if (!data.address) fail("address", en ? "Please enter your complete address." : "कृपया पूरा पता लिखें।");
  if (!data.constituency || !VALID_CONSTITUENCIES.has(data.constituency)) fail("constituency", en ? "Please select your constituency from the list." : "कृपया सूची में से अपनी विधानसभा चुनें।");
  if (!/^2[0-8]\d{4}$/.test((data.pincode || "").trim())) fail("pincode", en ? "Enter a valid 6-digit Uttar Pradesh PIN code." : "सही 6 अंकों का उत्तर प्रदेश पिन कोड लिखें।");
  if (!data.upResident) {
    fail("upResident", en
      ? "Please confirm that you are a permanent resident of Uttar Pradesh."
      : "कृपया पुष्टि करें कि आप उत्तर प्रदेश के स्थायी निवासी हैं।");
  }
  if (!/^[6-9]\d{9}$/.test(data.mobile)) fail("mobile", en ? "Please enter a valid 10-digit mobile number." : "सही 10 अंकों का मोबाइल नंबर लिखें।");
  if (!data.womenCount || Number(data.womenCount) < 1) fail("womenCount", en ? "Number of women must be at least 1." : "महिलाओं की संख्या कम से कम 1 होनी चाहिए।");
  if (data.unempApply === "yes") {
    if (!data.unempEdu) fail("unempEdu", en ? "Please select Yes or No." : "कृपया हाँ या नहीं चुनें।");
    if (data.unempCount !== "" && Number(data.unempCount) < 0) {
      fail("unempCount", en ? "Count must be 0 or greater." : "संख्या 0 या उससे अधिक होनी चाहिए।");
    }
    if (data.unempAge && (Number(data.unempAge) < 15 || Number(data.unempAge) > 80)) {
      fail("unempAge", en ? "Please enter a valid age (15–80)." : "कृपया सही उम्र दर्ज करें।");
    }
    if (data.unempMobile && !/^[6-9]\d{9}$/.test(data.unempMobile)) {
      fail("unempMobile", en ? "Please enter a valid 10-digit mobile number." : "सही 10 अंकों का मोबाइल नंबर लिखें।");
    }
  }
  const lcRaw = data.laptopCount || "";
  if (lcRaw !== "" && (!/^\d+$/.test(lcRaw) || Number(lcRaw) > LAPTOP_MAX)) {
    fail("laptopCount", en ? "Please enter a whole number from 0 to " + LAPTOP_MAX + "." : "कृपया 0 से " + LAPTOP_MAX + " के बीच संख्या लिखें।");
  }
  if (Number(lcRaw || 0) > 0) {
    (data.laptopMobiles || []).slice(0, laptopCountValue(lcRaw)).forEach((m, i) => {
      if (!/^[6-9]\d{9}$/.test(m || "")) {
        fail("laptopMobile_" + i, en ? "Please enter a valid 10-digit mobile number." : "सही 10 अंकों का मोबाइल नंबर लिखें।");
      }
    });
  }
  return errors;
}

export function buildPayload(data: FormState, lang: Lang, submissionKey: string) {
  const num = (v: string) => (v === "" || v == null ? null : Math.round(Number(v)));
  const dues = data.dues === "yes";
  const lapN = laptopCountValue(data.laptopCount);
  const mobiles = (data.laptopMobiles || []).slice(0, lapN);
  const pin = /^2[0-8]\d{4}$/.test((data.pincode || "").trim()) ? data.pincode.trim() : extractUpPincode(data.address);
  const unempMobile = /^[6-9]\d{9}$/.test(data.unempMobile) ? data.unempMobile : data.mobile;
  return {
    submissionKey,
    language: lang,
    name: data.name,
    guardian: data.guardian,
    age: num(data.age),
    gender: data.gender,
    address: data.address,
    constituency: data.constituency,
    pincode: pin,
    mobile: data.mobile,
    womenCount: num(data.womenCount),
    wedding: data.wedding === "yes" ? "yes" : "no",
    brideName: null,
    weddingDate: null,
    dues: dues ? "yes" : "no",
    farmerLoan: dues ? (num(data.farmerLoan) ?? 0) : null,
    electricityDue: dues ? (num(data.electricityDue) ?? 0) : null,
    unempName: data.unempName || null,
    unempAge: num(data.unempAge),
    unempMobile,
    unempCount: num(data.unempCount) ?? 0,
    laptopStudents: lapN > 0
      ? mobiles.map((mobile, i) => ({ name: "Student " + (i + 1), status: "passed", mobile }))
      : [],
    upResident: true,
  };
}

export function enrichRecord(data: FormState, id: string, submittedAt: string): SubmittedRecord {
  return {
    ...data,
    id,
    submittedAt,
    amount: Number(data.womenCount || 0) * 40000,
    unempAmount: Number(data.unempCount || 0) * 5000,
    pincode: /^2[0-8]\d{4}$/.test((data.pincode || "").trim()) ? data.pincode.trim() : extractUpPincode(data.address),
  };
}

export function apiBase(): string {
  const env = import.meta.env.VITE_API_BASE;
  if (env != null && env !== "") return env.replace(/\/$/, "");
  return "";
}

export function canUseLocalFallback(): boolean {
  return false;
}
