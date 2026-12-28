import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ConstituencyCombo } from "./ConstituencyCombo";
import {
  APP_KEY,
  CYCLE_SRC,
  DRAFT_KEY,
  LANG_KEY,
  LEADER_SRC,
  LOGO_SRC,
  MANIFESTO_FULL,
  MANIFESTO_MINI,
  SKETCH_LEFT,
  SKETCH_RIGHT,
  TEXT_SIZE_KEY,
  apiBase,
  applicationId,
  buildPayload,
  canUseLocalFallback,
  emptyForm,
  enrichRecord,
  laptopCountValue,
  laptopMobileLabel,
  laptopPromiseText,
  laptopSummaryText,
  money,
  newSubmissionKey,
  validate,
  type FieldErrors,
  type FormState,
  type SubmittedRecord,
} from "./form";
import { t, type Lang } from "./i18n";
import {
  buildReceiptHtml,
  buildSmsMessage,
  buildWhatsappReceiptMessage,
  downloadBlob,
  generateBlankFormPdfBlob,
  generatePdfFromElement,
} from "./pdf";

function Tx({ lang, k }: { lang: Lang; k: string }) {
  return <>{t(lang, k)}</>;
}

function Html({ lang, k }: { lang: Lang; k: string }) {
  return <span dangerouslySetInnerHTML={{ __html: t(lang, k) }} />;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) === "en" ? "en" : "hi"));
  const [large, setLarge] = useState(() => localStorage.getItem(TEXT_SIZE_KEY) === "1");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState("");
  const [statusErr, setStatusErr] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [record, setRecord] = useState<SubmittedRecord | null>(null);
  const [pdfNote, setPdfNote] = useState("");
  const [blankBtn, setBlankBtn] = useState("");
  const [fabHidden, setFabHidden] = useState(false);
  const submissionKeyRef = useRef<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const appSecRef = useRef<HTMLElement>(null);

  const patch = (p: Partial<FormState>) => {
    submissionKeyRef.current = null;
    setForm((f) => ({ ...f, ...p }));
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t(lang, "doc_title");
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle("large-text", large);
    localStorage.setItem(TEXT_SIZE_KEY, large ? "1" : "0");
  }, [large]);

  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    try {
      const data = JSON.parse(raw) as Partial<FormState> & { laptopStudents?: unknown[] };
      setForm((f) => {
        const next = { ...f, ...data };
        if (data.laptopCount == null && Array.isArray(data.laptopStudents)) {
          next.laptopCount = String(data.laptopStudents.length);
        }
        if (!Array.isArray(data.laptopMobiles)) next.laptopMobiles = [];
        return next;
      });
      setStatus(t(lang, "draft_loaded"));
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = appSecRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      setFabHidden(entries[0].isIntersecting);
    }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const lapN = laptopCountValue(form.laptopCount);
  const womenN = Number(form.womenCount || 0);
  const unempN = Number(form.unempCount || 0);
  const en = lang === "en";

  const womenBox = womenN > 0
    ? (en
      ? `Estimated Amount: ₹40,000 × ${womenN} = ₹${money(womenN * 40000)} (In your family, ${womenN} ${womenN === 1 ? "woman" : "women"} will receive a total of ₹${money(womenN * 40000)} under Women's Honor.)`
      : `अनुमानित राशि: ₹40,000 × ${womenN} = ₹${money(womenN * 40000)} (आपके परिवार में ${womenN} ${womenN === 1 ? "महिला" : "महिलाओं"} को महिला सम्मान के कुल ${money(womenN * 40000)} रुपए मिलेंगे।)`)
    : t(lang, "women_empty");

  const unempBox = unempN > 0
    ? (en ? `Estimated Unemployment Allowance: ₹5,000 × ${unempN} = ₹${money(unempN * 5000)}` : `अनुमानित बेरोजगारी भत्ता: ₹5,000 × ${unempN} = ₹${money(unempN * 5000)}`)
    : t(lang, "unemp_empty");

  const laptopBox = lapN > 0 ? laptopPromiseText(lapN, en) : t(lang, "lap_empty");

  const manifestoUrl = lang === "en" ? "https://samajwadiparty.in/main?lang=eng" : "https://samajwadiparty.in/main?lang=hin";

  const summary = useMemo(() => {
    const wAmt = womenN > 0 ? "₹" + money(womenN * 40000) : (en ? "Enter women count" : "संख्या भरें");
    const uAmt = unempN > 0 ? ("₹" + money(unempN * 5000) + (en ? "/mo" : "/माह")) : (en ? "₹5,000/mo each" : "₹5,000/माह प्रति युवा");
    const goldTxt = form.wedding === "yes" ? (en ? "10g Gold Eligible" : "10 ग्राम सोना (पात्र)") : (en ? "10g on daughter's birth" : "बेटी जन्म पर 10 ग्राम");
    const waiverAmt = Number(form.farmerLoan || 0) + Number(form.electricityDue || 0);
    const duesTxt = form.dues === "yes" && waiverAmt > 0 ? ("₹" + money(waiverAmt) + (en ? " waiver" : " माफी")) : (en ? "300 units free + waiver" : "300 यूनिट मुफ्त + माफी");
    return [
      { k: en ? "1. Women's Dignity" : "1. महिला सम्मान", v: wAmt, green: false },
      { k: en ? "2. Daughter Gold" : "2. बेटी जन्म सोना", v: goldTxt, green: false },
      { k: en ? "3. Loan & Electricity" : "3. कर्जा व 300 यूनिट बिजली", v: duesTxt, green: true },
      { k: en ? "4. Unemployment" : "4. बेरोजगारी भत्ता", v: uAmt, green: false },
      { k: en ? "5. Free Laptop" : "5. फ्री लैपटॉप", v: lapN > 0 ? laptopSummaryText(lapN, en) : (en ? "Free Laptop for 12th pass students" : "12वीं पास छात्र / छात्राओं को"), green: false },
    ];
  }, [en, form.dues, form.electricityDue, form.farmerLoan, form.wedding, lapN, unempN, womenN]);

  const waHref = record
    ? "https://wa.me/?text=" + encodeURIComponent(buildWhatsappReceiptMessage(record, en))
    : "https://wa.me/?text=" + encodeURIComponent(en
      ? `Samajwadi Samriddhi Yojana 2027 Form — ₹40,000 Women's Dignity, 10g Gold on Daughter's Birth, Farmer Loan & Electricity Waiver, 300 Units Free Electricity, ₹5,000/mo Unemployment Allowance, Free Laptop for 12th Pass Students. Fill here: ${window.location.href.split("#")[0]}`
      : `समाजवादी समृद्धि योजना 2027 आवेदन फॉर्म — सभी महिलाओं को ₹40,000, बेटी जन्म पर 10 ग्राम सोना, किसान कर्ज व बिजली बिल माफी, 300 यूनिट मुफ्त बिजली, ₹5,000/माह बेरोजगारी भत्ता, 12वीं पास छात्र / छात्राओं को फ्री लैपटॉप। फॉर्म भरें: ${window.location.href.split("#")[0]}`);

  const smsHref = record
    ? "sms:" + encodeURIComponent(record.mobile) + "?body=" + encodeURIComponent(buildSmsMessage(record, en))
    : "#";

  function digits(v: string, n: number) {
    return v.replace(/\D/g, "").slice(0, n);
  }

  function saveDraft() {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    setStatusErr(false);
    setStatus(t(lang, "draft_saved"));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const errs = validate(form, lang);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus(t(lang, "form_err"));
      setStatusErr(true);
      const first = Object.keys(errs)[0];
      const el = document.getElementById(first) || formRef.current?.querySelector(`[data-error-for="${first}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el instanceof HTMLElement && el.focus) setTimeout(() => el.focus({ preventScroll: true }), 250);
      return;
    }

    const base = apiBase();
    let rec = enrichRecord(form, "", new Date().toISOString());
    setSubmitting(true);
    setStatusErr(false);
    setStatus(en ? "Submitting…" : "आवेदन जमा हो रहा है…");
    try {
      submissionKeyRef.current = submissionKeyRef.current || newSubmissionKey();
      const response = await fetch(base + "/api/public/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(form, lang, submissionKeyRef.current)),
        signal: AbortSignal.timeout(20000),
      });
      const body = await response.json().catch(() => null);
      if (response.ok && body && body.applicationNo) {
        rec = enrichRecord(form, body.applicationNo, body.submittedAt);
        submissionKeyRef.current = null;
      } else if (response.status === 409) {
        throw new Error(en ? "An application for this applicant and mobile number has already been submitted." : "इस आवेदक और मोबाइल नंबर का आवेदन पहले ही जमा हो चुका है।");
      } else if (response.status === 429) {
        throw new Error(en ? "Too many attempts. Please try again after a few minutes." : "बहुत अधिक प्रयास हुए। कुछ मिनट बाद फिर कोशिश करें।");
      } else if (response.status === 400) {
        setErrors((body && body.fields) || {});
        throw new Error(t(lang, "form_err"));
      } else {
        throw new Error(en ? "Your application was not saved. Please try again." : "आपका आवेदन सेव नहीं हुआ। कृपया दोबारा कोशिश करें।");
      }
    } catch (err) {
      const network = err instanceof TypeError || (err instanceof Error && err.name === "TimeoutError") || (err instanceof DOMException && err.name === "TimeoutError");
      if (network && canUseLocalFallback()) {
        rec = enrichRecord(form, applicationId(), new Date().toISOString());
        const apps = JSON.parse(localStorage.getItem(APP_KEY) || "[]");
        apps.push(rec);
        localStorage.setItem(APP_KEY, JSON.stringify(apps));
      } else {
        const msg = err instanceof Error ? err.message : (en
          ? "Your application could not be sent. Check your internet connection and submit again."
          : "आपका आवेदन भेजा नहीं जा सका। इंटरनेट कनेक्शन जाँचें और दोबारा जमा करें।");
        setStatus(msg);
        setStatusErr(true);
        setSubmitting(false);
        return;
      }
    }

    localStorage.removeItem(DRAFT_KEY);
    setRecord(rec);
    setSuccess(true);
    setStatus("");
    setPdfNote("");
    setSubmitting(false);
    setTimeout(() => {
      const box = successRef.current;
      if (box) window.scrollTo({ top: box.offsetTop - 20, behavior: "smooth" });
    }, 50);
  }

  async function downloadBlank() {
    try {
      setBlankBtn(en ? "⏳ Preparing Blank PDF..." : "⏳ ब्लैंक PDF बन रही है...");
      const blob = await generateBlankFormPdfBlob(en);
      if (!blob) {
        window.print();
        return;
      }
      downloadBlob(blob, "Samajwadi-Samriddhi-Yojana-Blank-Form-2027.pdf");
      setBlankBtn(en ? "✓ Blank PDF Downloaded" : "✓ ब्लैंक PDF डाउनलोड हो गई");
      setTimeout(() => setBlankBtn(""), 2500);
    } catch {
      setBlankBtn("");
      window.print();
    }
  }

  async function savePdf() {
    if (!record || !sheetRef.current) return;
    if (typeof window.html2pdf === "undefined") {
      setPdfNote(en ? "Opening Print / Save as PDF dialog..." : "प्रिंट / PDF सेव विंडो खुल रही है...");
      window.print();
      return;
    }
    try {
      setPdfNote(en ? "Generating PDF file..." : "PDF फाइल तैयार हो रही है...");
      const blob = await generatePdfFromElement(sheetRef.current, `${record.id}.pdf`, [8, 8, 8, 8]);
      if (!blob) throw new Error("no blob");
      downloadBlob(blob, `${record.id}.pdf`);
      setPdfNote(en ? `✓ Saved ${record.id}.pdf successfully.` : `✓ ${record.id}.pdf सफलतापूर्वक सेव हो गई।`);
    } catch {
      setPdfNote(en ? "Opening Print / Save as PDF dialog..." : "प्रिंट / PDF सेव विंडो खुल रही है...");
      window.print();
    }
  }

  async function sharePdf() {
    if (!record || !sheetRef.current) return;
    try {
      setPdfNote(en ? "Preparing PDF to share..." : "शेयर करने के लिए PDF तैयार हो रही है...");
      const blob = await generatePdfFromElement(sheetRef.current, `${record.id}.pdf`, [8, 8, 8, 8]);
      if (blob && navigator.share && navigator.canShare) {
        const pdfFile = new File([blob], `${record.id}.pdf`, { type: "application/pdf" });
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: en ? `Application Receipt ${record.id}` : `आवेदन रसीद ${record.id}`,
            text: buildWhatsappReceiptMessage(record, en),
            files: [pdfFile],
          });
          setPdfNote(en ? "✓ PDF shared." : "✓ PDF शेयर कर दी गई।");
          return;
        }
      }
      await savePdf();
      window.open(waHref, "_blank", "noopener,noreferrer");
    } catch (err) {
      if (err && typeof err === "object" && "name" in err && (err as { name: string }).name !== "AbortError") {
        setPdfNote(en ? "Use Save PDF or Share on WhatsApp buttons above." : "ऊपर दिए 'PDF सेव करें' या 'WhatsApp पर शेयर करें' बटन का उपयोग करें।");
      }
    }
  }

  function newForm() {
    setForm(emptyForm());
    setErrors({});
    setRecord(null);
    setSuccess(false);
    setStatus("");
    setStatusErr(false);
    submissionKeyRef.current = null;
  }

  const err = (id: string) => errors[id] || "";
  const invalid = (id: string) => Boolean(errors[id]);

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <span><Tx lang={lang} k="top_left" /></span>
          <div className="topbar-right">
            <span><Tx lang={lang} k="top_right" /></span>
            <div className="lang-switch" id="langSwitch" role="group" aria-label="Language / भाषा चुनें">
              <span className="lang-globe" aria-hidden="true">🌐</span>
              <button type="button" className={"lang-btn" + (lang === "hi" ? " active" : "")} onClick={() => setLang("hi")}>हिंदी</button>
              <button type="button" className={"lang-btn" + (lang === "en" ? " active" : "")} onClick={() => setLang("en")}>EN</button>
            </div>
            <button type="button" className={"text-size-btn" + (large ? " active" : "")} aria-pressed={large} title="अक्षर बड़ा करें / Large Text" onClick={() => setLarge(!large)}>
              {large ? "A−" : "A+"}
            </button>
          </div>
        </div>
      </div>

      <header className="site">
        <div className="wrap brand">
          <div className="brand-left">
            <img className="logo" src={LOGO_SRC} alt="समाजवादी पार्टी चुनाव चिह्न साइकिल" loading="eager" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
            <div>
              <h1><Tx lang={lang} k="party_name" /></h1>
              <p><Tx lang={lang} k="tagline" /></p>
            </div>
          </div>
          <div className="leader-center">
            <div className="leader-frame">
              <img className="leader-photo" src={LEADER_SRC} alt="श्री अखिलेश यादव" />
            </div>
            <span><Tx lang={lang} k="leader_name" /></span>
          </div>
          <div className="cycle-chip">
            <img className="cycle-img" src={CYCLE_SRC} alt="समाजवादी पार्टी आधिकारिक चुनाव चिह्न साइकिल" />
            <span><Tx lang={lang} k="cycle_chip" /></span>
            <span className="cycle-vote"><Tx lang={lang} k="cycle_vote" /></span>
          </div>
        </div>
        <div className="pranpatra-bar" id="pranpatraBanner">
          <div className="pranpatra-stage">
            <div className="pp-side-card pp-left">
              <img src={SKETCH_LEFT} alt="श्री अखिलेश यादव — राष्ट्रीय अध्यक्ष, समाजवादी पार्टी" />
              <div className="pp-side-caption"><Tx lang={lang} k="pp_cap_left" /></div>
            </div>
            <div className="pranpatra-inner">
              <div className="pp-top"><Tx lang={lang} k="pp_top" /></div>
              <div className="pp-rule-top" aria-hidden="true" />
              <div className="pp-main"><Tx lang={lang} k="pp_main" /></div>
              <div className="pp-rule-bot" aria-hidden="true" />
              <div className="pp-pill"><span><Tx lang={lang} k="pp_pill_a" /></span><span className="pp-ydot" aria-hidden="true" /><span><Tx lang={lang} k="pp_pill_b" /></span></div>
            </div>
            <div className="pp-side-card pp-right">
              <img src={SKETCH_RIGHT} alt="अखिलेश यादव संविधान के साथ — पीडीए का प्रणपत्र" />
              <div className="pp-side-caption"><Tx lang={lang} k="pp_cap_right" /></div>
            </div>
          </div>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <div className="hero-card">
            <div className="hero-grid">
              <div className="hero-copy">
                <span className="kicker"><Tx lang={lang} k="kicker" /></span>
                <h2><Tx lang={lang} k="hero_title" /></h2>
                <p><Tx lang={lang} k="hero_desc" /></p>
                <div className="hero-meta">
                  <span className="hero-pill"><Tx lang={lang} k="pill_1" /></span>
                  <span className="hero-pill"><Tx lang={lang} k="pill_2" /></span>
                  <span className="hero-pill"><Tx lang={lang} k="pill_3" /></span>
                </div>
                <div className="hero-cta-row">
                  <a href="#application" className="hero-cta"><Tx lang={lang} k="hero_cta" /></a>
                  <a href={manifestoUrl} className="hero-manifesto" target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="btn_manifesto" /></a>
                </div>
                <div className="manifesto-links-row" aria-label="2027 Manifesto PDFs">
                  <a className="manifesto-pdf-btn primary-pdf" href={MANIFESTO_FULL} target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="pdf_full_btn" /></a>
                  <a className="manifesto-pdf-btn" href={MANIFESTO_MINI} target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="pdf_mini_btn" /></a>
                </div>
              </div>
              <div className="hero-side">
                <ol className="stat-list">
                  <li className="stat"><span className="stat-num">1</span><div className="stat-body"><strong><Tx lang={lang} k="s1_t" /></strong><span className="amount-big"><Tx lang={lang} k="s1_v" /></span></div></li>
                  <li className="stat"><span className="stat-num">2</span><div className="stat-body"><strong><Tx lang={lang} k="s2_t" /></strong><span className="amount-big"><Tx lang={lang} k="s2_v" /></span></div></li>
                  <li className="stat"><span className="stat-num">3</span><div className="stat-body"><strong><Tx lang={lang} k="s3_t" /></strong><span className="amount-big"><Tx lang={lang} k="s3_v" /></span></div></li>
                  <li className="stat"><span className="stat-num">4</span><div className="stat-body"><strong><Tx lang={lang} k="s4_t" /></strong><span className="amount-big"><Html lang={lang} k="s4_v" /></span></div></li>
                  <li className="stat"><span className="stat-num">5</span><div className="stat-body"><strong><Tx lang={lang} k="s5_t" /></strong><span className="amount-big"><Tx lang={lang} k="s5_v" /></span></div></li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="form-shell" id="application" ref={appSecRef}>
          <div className="form-head">
            <div>
              <h3><Tx lang={lang} k="form_title" /></h3>
              <small><Tx lang={lang} k="form_sub" /></small>
            </div>
            <div className="form-head-right">
              <button type="button" className="btn-blank-pdf" onClick={downloadBlank}>{blankBtn || t(lang, "btn_blank_pdf")}</button>
              <small><Tx lang={lang} k="form_pledge" /></small>
            </div>
          </div>

          <form id="applyForm" noValidate ref={formRef} className={success ? "hide" : ""} onSubmit={onSubmit}>
            <p className="form-legend"><Html lang={lang} k="form_legend" /></p>
            <div className="grid">
              <div className="form-step" id="stepAnchor1"><span className="form-step-num">1</span><span><Tx lang={lang} k="step1" /></span></div>
              <div>
                <label htmlFor="name"><span><Tx lang={lang} k="lbl_name" /></span><span className="req">*</span></label>
                <input id="name" name="name" autoComplete="name" placeholder={t(lang, "ph_name")} required className={invalid("name") ? "invalid" : ""} value={form.name} onChange={(e) => patch({ name: e.target.value })} />
                <div className="error">{err("name")}</div>
              </div>
              <div>
                <label htmlFor="guardian"><span><Tx lang={lang} k="lbl_guardian" /></span><span className="req">*</span></label>
                <input id="guardian" name="guardian" placeholder={t(lang, "ph_guardian")} required className={invalid("guardian") ? "invalid" : ""} value={form.guardian} onChange={(e) => patch({ guardian: e.target.value })} />
                <div className="error">{err("guardian")}</div>
              </div>
              <div>
                <label htmlFor="age"><span><Tx lang={lang} k="lbl_age" /></span><span className="req">*</span></label>
                <input id="age" name="age" type="number" min={18} max={120} inputMode="numeric" placeholder={t(lang, "ph_age")} required className={invalid("age") ? "invalid" : ""} value={form.age} onChange={(e) => patch({ age: e.target.value })} />
                <div className="error">{err("age")}</div>
              </div>
              <div>
                <label htmlFor="mobile"><span><Tx lang={lang} k="lbl_mobile" /></span><span className="req">*</span></label>
                <input id="mobile" name="mobile" type="tel" maxLength={10} inputMode="numeric" placeholder={t(lang, "ph_mobile")} required className={(invalid("mobile") ? "invalid " : "") + (/^[6-9]\d{9}$/.test(form.mobile) ? "valid-ok" : "")} value={form.mobile} onChange={(e) => patch({ mobile: digits(e.target.value, 10) })} />
                <div className="error">{err("mobile")}</div>
              </div>
              <div className="full">
                <label><span><Tx lang={lang} k="lbl_gender" /></span><span className="req">*</span></label>
                <div className="choice-row gender-row">
                  <label className="choice"><input type="radio" name="gender" value="female" checked={form.gender === "female"} onChange={() => patch({ gender: "female" })} /> <span><Tx lang={lang} k="gen_female" /></span></label>
                  <label className="choice"><input type="radio" name="gender" value="male" checked={form.gender === "male"} onChange={() => patch({ gender: "male" })} /> <span><Tx lang={lang} k="gen_male" /></span></label>
                  <label className="choice"><input type="radio" name="gender" value="other" checked={form.gender === "other"} onChange={() => patch({ gender: "other" })} /> <span><Tx lang={lang} k="gen_other" /></span></label>
                </div>
                <div className="error">{err("gender")}</div>
              </div>
              <div className="full">
                <label htmlFor="constituency"><span><Tx lang={lang} k="lbl_const" /></span><span className="req">*</span></label>
                <p className="hint" style={{ margin: "-2px 0 6px" }}><Tx lang={lang} k="hint_const" /></p>
                <ConstituencyCombo lang={lang} value={form.constituency} invalid={invalid("constituency")} onChange={(v) => patch({ constituency: v })} />
                <div className="error">{err("constituency")}</div>
              </div>
              <div className="full">
                <label htmlFor="address"><span><Tx lang={lang} k="lbl_address" /></span><span className="req">*</span></label>
                <textarea id="address" name="address" placeholder={t(lang, "ph_address")} required className={invalid("address") ? "invalid" : ""} value={form.address} onChange={(e) => patch({ address: e.target.value })} />
                <div className="error">{err("address")}</div>
              </div>
              <div>
                <label htmlFor="pincode"><span><Tx lang={lang} k="lbl_pin" /></span><span className="req">*</span></label>
                <input id="pincode" name="pincode" type="tel" maxLength={6} inputMode="numeric" placeholder={t(lang, "ph_pin")} required className={invalid("pincode") ? "invalid" : ""} value={form.pincode} onChange={(e) => patch({ pincode: digits(e.target.value, 6) })} />
                <div className="error">{err("pincode")}</div>
              </div>

              <div className="form-step" id="stepAnchor2"><span className="form-step-num">2</span><span><Tx lang={lang} k="step2" /></span></div>
              <div className="full">
                <label htmlFor="womenCount"><span><Tx lang={lang} k="lbl_women" /></span><span className="req">*</span></label>
                <input id="womenCount" name="womenCount" type="number" min={1} max={30} inputMode="numeric" placeholder={t(lang, "ph_women")} required className={invalid("womenCount") ? "invalid" : ""} value={form.womenCount} onChange={(e) => patch({ womenCount: e.target.value })} />
                <div className="error">{err("womenCount")}</div>
                <div className="amount-box" aria-live="polite">{womenBox}</div>
              </div>
              <div className="full">
                <div className="gold-box show" id="weddingBox" style={{ marginTop: 0, borderLeft: "5px solid var(--red)", padding: "16px 18px" }}>
                  <p style={{ margin: 0, fontSize: "16.5px", lineHeight: 1.5, color: "#7a1d22" }}><strong><Tx lang={lang} k="lbl_wedding_note" /></strong></p>
                </div>
              </div>

              <div className="form-step" id="stepAnchor3"><span className="form-step-num">3</span><span><Tx lang={lang} k="step3" /></span></div>
              <div className="full" id="duesSection">
                <label><span><Tx lang={lang} k="lbl_dues" /></span></label>
                <div className="choice-row">
                  <label className="choice"><input type="radio" name="dues" value="yes" checked={form.dues === "yes"} onChange={() => patch({ dues: "yes" })} /> <span><Tx lang={lang} k="yes" /></span></label>
                  <label className="choice"><input type="radio" name="dues" value="no" checked={form.dues === "no"} onChange={() => patch({ dues: "no" })} /> <span><Tx lang={lang} k="no" /></span></label>
                </div>
                <div className="error">{err("dues")}</div>
                <div className={"gold-box" + (form.dues === "yes" ? " show" : "")}>
                  <div className="grid">
                    <div>
                      <label htmlFor="farmerLoan"><span><Tx lang={lang} k="lbl_farmer" /></span></label>
                      <input id="farmerLoan" name="farmerLoan" type="number" min={0} inputMode="numeric" placeholder={t(lang, "ph_farmer")} value={form.farmerLoan} onChange={(e) => patch({ farmerLoan: e.target.value })} />
                      <div className="error">{err("farmerLoan")}</div>
                    </div>
                    <div>
                      <label htmlFor="electricityDue"><span><Tx lang={lang} k="lbl_elec" /></span></label>
                      <input id="electricityDue" name="electricityDue" type="number" min={0} inputMode="numeric" placeholder={t(lang, "ph_elec")} value={form.electricityDue} onChange={(e) => patch({ electricityDue: e.target.value })} />
                      <div className="error">{err("electricityDue")}</div>
                    </div>
                  </div>
                  <p className="hint" style={{ margin: "10px 0 0" }}><Tx lang={lang} k="hint_dues" /></p>
                </div>
                <div className="note"><Tx lang={lang} k="note_dues" /></div>
                <div className="note" style={{ marginTop: 8, background: "#eefaf3", borderColor: "#b7e4c7", color: "#14532d" }}><Tx lang={lang} k="note_free_elec" /></div>
              </div>

              <div className="full unemp-box" id="unemploymentSection">
                <div className="form-step" id="stepAnchor4" style={{ margin: "0 0 14px", justifyContent: "space-between", flexWrap: "wrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><span className="form-step-num">4</span><span><Tx lang={lang} k="unemp_title" /></span></span>
                  <span className="step-pill-badge"><Tx lang={lang} k="unemp_badge" /></span>
                </div>
                <label><span><Tx lang={lang} k="lbl_un_apply" /></span></label>
                <div className="choice-row">
                  <label className="choice"><input type="radio" name="unempApply" value="yes" checked={form.unempApply === "yes"} onChange={() => patch({ unempApply: "yes" })} /> <span><Tx lang={lang} k="yes" /></span></label>
                  <label className="choice"><input type="radio" name="unempApply" value="no" checked={form.unempApply === "no"} onChange={() => patch({ unempApply: "no" })} /> <span><Tx lang={lang} k="no" /></span></label>
                </div>
                <div className="error">{err("unempApply")}</div>
                <div className={"gold-box" + (form.unempApply === "yes" ? " show" : "")}>
                  <label><span><Tx lang={lang} k="lbl_un_edu" /></span><span className="req">*</span></label>
                  <div className="choice-row">
                    <label className="choice"><input type="radio" name="unempEdu" value="yes" checked={form.unempEdu === "yes"} onChange={() => patch({ unempEdu: "yes" })} /> <span><Tx lang={lang} k="yes" /></span></label>
                    <label className="choice"><input type="radio" name="unempEdu" value="no" checked={form.unempEdu === "no"} onChange={() => patch({ unempEdu: "no" })} /> <span><Tx lang={lang} k="no" /></span></label>
                  </div>
                  <div className="error">{err("unempEdu")}</div>
                  <div className="grid" style={{ marginTop: 12 }}>
                    <div>
                      <label htmlFor="unempName"><Tx lang={lang} k="lbl_un_name" /></label>
                      <input id="unempName" name="unempName" placeholder={t(lang, "ph_un_name")} value={form.unempName} onChange={(e) => patch({ unempName: e.target.value })} />
                      <div className="error">{err("unempName")}</div>
                    </div>
                    <div>
                      <label htmlFor="unempAge"><Tx lang={lang} k="lbl_un_age" /></label>
                      <input id="unempAge" name="unempAge" type="number" min={15} max={80} inputMode="numeric" placeholder={t(lang, "ph_un_age")} className={invalid("unempAge") ? "invalid" : ""} value={form.unempAge} onChange={(e) => patch({ unempAge: e.target.value })} />
                      <div className="error">{err("unempAge")}</div>
                    </div>
                    <div>
                      <label htmlFor="unempMobile"><span><Tx lang={lang} k="lbl_un_mob" /></span></label>
                      <input id="unempMobile" name="unempMobile" type="tel" maxLength={10} inputMode="numeric" placeholder={t(lang, "ph_mobile")} className={(invalid("unempMobile") ? "invalid " : "") + (/^[6-9]\d{9}$/.test(form.unempMobile) ? "valid-ok" : "")} value={form.unempMobile} onChange={(e) => patch({ unempMobile: digits(e.target.value, 10) })} />
                      <div className="error">{err("unempMobile")}</div>
                    </div>
                    <div className="full">
                      <label htmlFor="unempCount"><Tx lang={lang} k="lbl_un_cnt" /></label>
                      <input id="unempCount" name="unempCount" type="number" min={0} max={20} inputMode="numeric" placeholder={t(lang, "ph_un_cnt")} className={invalid("unempCount") ? "invalid" : ""} value={form.unempCount} onChange={(e) => patch({ unempCount: e.target.value })} />
                      <div className="error">{err("unempCount")}</div>
                      <div className="amount-box" aria-live="polite">{unempBox}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="full laptop-box" id="laptopSection">
                <div className="form-step" id="stepAnchor5" style={{ margin: "0 0 14px", justifyContent: "space-between", flexWrap: "wrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><span className="form-step-num">5</span><span><Tx lang={lang} k="lap_title" /></span></span>
                  <span className="step-pill-badge"><Tx lang={lang} k="lap_badge" /></span>
                </div>
                <div className="grid">
                  <div className="full">
                    <label htmlFor="laptopCount"><Tx lang={lang} k="lbl_lap_cnt" /></label>
                    <input id="laptopCount" name="laptopCount" type="number" min={0} max={10} step={1} inputMode="numeric" placeholder={t(lang, "ph_lap_cnt")} className={invalid("laptopCount") ? "invalid" : ""} value={form.laptopCount} onChange={(e) => {
                      const v = e.target.value;
                      const n = laptopCountValue(v);
                      const mobiles = [...form.laptopMobiles];
                      while (mobiles.length < n) mobiles.push("");
                      patch({ laptopCount: v, laptopMobiles: mobiles.slice(0, Math.max(n, mobiles.length)) });
                    }} />
                    <div className="error">{err("laptopCount")}</div>
                    <div className="amount-box" aria-live="polite">{laptopBox}</div>
                  </div>
                  <div className={"full" + (lapN > 0 ? " show" : "")} id="laptopMobileWrap">
                    {Array.from({ length: lapN }, (_, i) => (
                      <div className="laptop-mobile-row" key={i}>
                        <label htmlFor={"laptopMobile_" + i}>{laptopMobileLabel(i + 1, en)}</label>
                        <input
                          id={"laptopMobile_" + i}
                          name={"laptopMobile_" + i}
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder={t(lang, "ph_mobile")}
                          className={(invalid("laptopMobile_" + i) ? "invalid " : "") + (/^[6-9]\d{9}$/.test(form.laptopMobiles[i] || "") ? "valid-ok" : "")}
                          value={form.laptopMobiles[i] || ""}
                          onChange={(e) => {
                            const mobiles = [...form.laptopMobiles];
                            mobiles[i] = digits(e.target.value, 10);
                            patch({ laptopMobiles: mobiles });
                          }}
                        />
                        <div className="error">{err("laptopMobile_" + i)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="total-summary" id="totalSummary" aria-live="polite">
              <div className="total-summary-head">
                <strong><Tx lang={lang} k="sum_title" /></strong>
                <span><Tx lang={lang} k="sum_badge" /></span>
              </div>
              <div className="total-summary-grid">
                {summary.map((s) => (
                  <div className={"total-summary-item" + (s.green ? " green" : "")} key={s.k}>
                    <span>{s.k}</span><b>{s.v}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="up-decl">
              <label htmlFor="upResident">
                <input type="checkbox" id="upResident" name="upResident" required checked={form.upResident} onChange={(e) => patch({ upResident: e.target.checked })} />
                <span><span><Tx lang={lang} k="lbl_up_decl" /></span><span className="req">*</span></span>
              </label>
              <div className="error" style={{ marginTop: 6 }}>{err("upResident")}</div>
            </div>

            <div className="actions">
              <button type="button" className="btn-draft" onClick={saveDraft}><Tx lang={lang} k="btn_draft" /></button>
              <button type="submit" className="btn-submit" disabled={submitting}><Tx lang={lang} k="btn_submit" /></button>
            </div>
            <div className="status" id="status" style={statusErr ? { color: "#b01218" } : undefined}>{status}</div>
          </form>

          <div className={"success" + (success ? " show" : "")} id="successBox" ref={successRef}>
            <h3><Tx lang={lang} k="suc_title" /></h3>
            <p><Tx lang={lang} k="suc_desc" /></p>
            <div className="token-hero">
              <div>
                <div className="token-lbl"><Tx lang={lang} k="token_lbl" /></div>
                <div className="token-val">{record?.id || "SP-2027-0001"}</div>
              </div>
              <div className="token-pill"><Tx lang={lang} k="token_badge" /></div>
            </div>
            <div className="receipt-toolbar">
              <button type="button" className="btn-pdf-save" onClick={savePdf}><Tx lang={lang} k="btn_save_pdf" /></button>
              <button type="button" className="btn-pdf-print" onClick={() => window.print()}><Tx lang={lang} k="btn_print_pdf" /></button>
              <a className="btn-pdf-wa" href={waHref} target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="btn_wa_receipt" /></a>
              <button type="button" className="btn-pdf-share" onClick={sharePdf}><Tx lang={lang} k="btn_share_pdf" /></button>
              <a className="btn-pdf-sms" href={smsHref}><Tx lang={lang} k="btn_send_sms" /></a>
            </div>
            <div className="pdf-status-note" aria-live="polite">{pdfNote}</div>
            <div className="pdf-sheet" id="pdfReceiptSheet" ref={sheetRef} dangerouslySetInnerHTML={{ __html: record ? buildReceiptHtml(record, lang) : "" }} />
            <div className="sms">
              <div className="from">{record ? ((en ? "SMS · Samajwadi Party → +91 " : "SMS · समाजवादी पार्टी → +91 ") + record.mobile) : t(lang, "sms_from")}</div>
              <p>{record ? buildSmsMessage(record, en) : t(lang, "sms_text")}</p>
              <div className="sms-action-row">
                <span className="sms-note"><Tx lang={lang} k="sms_gateway_note" /></span>
              </div>
            </div>
            <div className="actions">
              <button type="button" className="btn-draft" onClick={newForm}><Tx lang={lang} k="btn_new" /></button>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span><Tx lang={lang} k="foot_left" /></span>
          <span style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <a href={manifestoUrl} className="foot-link" target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="foot_manifesto" /></a>
            <div className="foot-pdf-links">
              <a className="manifesto-pdf-btn primary-pdf" href={MANIFESTO_FULL} target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="pdf_full_foot" /></a>
              <a className="manifesto-pdf-btn" href={MANIFESTO_MINI} target="_blank" rel="noopener noreferrer"><Tx lang={lang} k="pdf_mini_foot" /></a>
            </div>
            <span><Tx lang={lang} k="foot_right" /></span>
          </span>
        </div>
      </footer>

      <a className={"mobile-fab" + (fabHidden ? " hidden" : "")} href="#application"><Tx lang={lang} k="hero_cta" /></a>
    </>
  );
}
