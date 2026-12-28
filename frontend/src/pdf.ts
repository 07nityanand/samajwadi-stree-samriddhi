import type { Lang } from "./i18n";
import {
  CYCLE_SRC,
  LEADER_SRC,
  SKETCH_LEFT,
  SKETCH_RIGHT,
  esc,
  formatIstDateTime,
  laptopMobileLabel,
  laptopSummaryText,
  money,
  type SubmittedRecord,
} from "./form";

export function laptopShareLines(record: SubmittedRecord, en: boolean): string[] {
  const count = Number(record.laptopCount || 0);
  if (!count) return [];
  const lines = [en ? "5. Free Laptop: " + laptopSummaryText(count, true) : "5. फ्री लैपटॉप: " + laptopSummaryText(count, false)];
  const mobiles = Array.isArray(record.laptopMobiles) ? record.laptopMobiles : [];
  mobiles.forEach((m, i) => {
    if (m) lines.push("  " + laptopMobileLabel(i + 1, en) + ": +91 " + m);
  });
  return lines;
}

export function buildSmsMessage(record: SubmittedRecord, en: boolean): string {
  const lapN = Number(record.laptopCount || 0);
  if (en) {
    return `Your Samajwadi Samriddhi Yojana application has been registered. Token / Application No.: ${record.id}. Applicant: ${record.name}.${lapN > 0 ? ` Free Laptop: ${laptopSummaryText(lapN, true)}.` : ""} Please vote for Samajwadi Party's Cycle symbol in the 2027 Assembly Election and make Akhilesh Yadav Chief Minister. This promise will be fulfilled in the very first cabinet meeting.`;
  }
  return `आपका समाजवादी समृद्धि योजना आवेदन दर्ज हो गया है। आपकी टोकन / आवेदन संख्या: ${record.id} है। आवेदक: ${record.name}।${lapN > 0 ? ` फ्री लैपटॉप: ${laptopSummaryText(lapN, false)}।` : ""} कृपया 2027 विधानसभा चुनाव में समाजवादी पार्टी के चुनाव निशान साइकिल पर वोट करें और अखिलेश यादव को मुख्यमंत्री बनाएं। आपसे किया गया यह वादा पहली कैबिनेट की बैठक में पूरा किया जाएगा।`;
}

export function buildWhatsappReceiptMessage(record: SubmittedRecord, en: boolean): string {
  const shareUrl = window.location.href.split("#")[0];
  const genderLabel = record.gender === "female" ? (en ? "Female" : "महिला") : record.gender === "male" ? (en ? "Male" : "पुरुष") : (en ? "Others" : "अन्य");
  const lines = en ? [
    `*Samajwadi Samriddhi Yojana · 2027*`,
    `Token / Application No.: *${record.id}*`,
    `Applicant: ${record.name} (${genderLabel})`,
    `Constituency: ${record.constituency} (PIN: ${record.pincode})`,
    `Mobile: ${record.mobile}`,
    `Women's Dignity: ₹${money(record.amount)} (${record.womenCount} × ₹40,000)`,
    record.wedding === "yes" ? `Daughter's Birth Gold Scheme: 10g Gold` : null,
    record.dues === "yes" ? `Farmer Loan / Electricity Due: ₹${money(Number(record.farmerLoan || 0))} / ₹${money(Number(record.electricityDue || 0))}` : null,
    Number(record.unempCount || 0) > 0 ? `Unemployment Allowance: ₹${money(record.unempAmount)}/month (${record.unempCount} × ₹5,000)` : null,
    ...laptopShareLines(record, true),
    `Form link: ${shareUrl}`,
  ] : [
    `*समाजवादी समृद्धि योजना · 2027*`,
    `टोकन / आवेदन संख्या: *${record.id}*`,
    `आवेदक: ${record.name} (${genderLabel})`,
    `विधानसभा: ${record.constituency} (पिन: ${record.pincode})`,
    `मोबाइल: ${record.mobile}`,
    `महिला सम्मान राशि: ₹${money(record.amount)} (${record.womenCount} × ₹40,000)`,
    record.wedding === "yes" ? `बेटी जन्म पर सोना योजना: 10 ग्राम सोना` : null,
    record.dues === "yes" ? `किसान कर्जा / बिजली बकाया: ₹${money(Number(record.farmerLoan || 0))} / ₹${money(Number(record.electricityDue || 0))}` : null,
    Number(record.unempCount || 0) > 0 ? `बेरोजगारी भत्ता: ₹${money(record.unempAmount)}/माह (${record.unempCount} × ₹5,000)` : null,
    ...laptopShareLines(record, false),
    `आवेदन फॉर्म लिंक: ${shareUrl}`,
  ];
  return lines.filter(Boolean).join("\n");
}

function brandHeader(en: boolean): string {
  const leaderSrc = LEADER_SRC;
  const cycleSrc = CYCLE_SRC;
  const sketchLeftSrc = SKETCH_LEFT;
  const sketchRightSrc = SKETCH_RIGHT;
  return `
          <div class="pdf-top-brand">
            <div class="pdf-brand-left">
              <svg class="pdf-logo" viewBox="0 0 120 74" width="76" height="47" xmlns="http://www.w3.org/2000/svg" style="border-radius:6px;box-shadow:0 2px 5px rgba(0,0,0,0.16);flex-shrink:0;"><rect x="0" y="0" width="120" height="50" fill="#e11420"/><rect x="0" y="50" width="120" height="24" fill="#0b7a3e"/><circle cx="42" cy="31" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="78" cy="31" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M42 31 L56 17 L72 17 L78 31 M56 17 L61 31 L42 31 M61 31 L72 17 M53 13 L61 13 M70 13 L77 13" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><text x="60" y="66" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">समाजवादी पार्टी</text></svg>
              <div>
                <div class="pdf-party">${en ? "Samajwadi Party" : "समाजवादी पार्टी"}</div>
                <div class="pdf-tagline">${en ? "Women's Dignity · Prosperity · Cycle" : "स्त्री सम्मान · समृद्धि · साइकिल"}</div>
              </div>
            </div>
            <div class="pdf-leader-center">
              <div class="pdf-leader-frame">
                <img src="${leaderSrc}" alt="${en ? "Akhilesh Yadav" : "अखिलेश यादव"}" />
              </div>
              <div class="pdf-leader-name">${en ? "Akhilesh Yadav" : "अखिलेश यादव"}</div>
            </div>
            <div class="pdf-cycle-right">
              <div class="pdf-cycle-box">
                ${cycleSrc ? `<img src="${cycleSrc}" alt="${en ? "Cycle" : "साइकिल"}" />` : ""}
                <span class="sym">${en ? "Election Symbol: Cycle" : "चुनाव निशान: साइकिल"}</span>
                <span class="vote">${en ? "Vote for Samajwadi Party" : "समाजवादी पार्टी को वोट दें"}</span>
              </div>
            </div>
          </div>
          <div class="pdf-pranpatra-banner">
            <div class="pdf-pranpatra-grid">
              <div class="pdf-sketch-card">
                ${sketchLeftSrc ? `<img src="${sketchLeftSrc}" alt="2027" />` : ""}
                <span>${en ? "Resolution for Change 2027" : "2027 में बदलाव का संकल्प"}</span>
              </div>
              <div>
                <div class="pdf-pp-top">${en ? "27 Ka Sankalp" : "सत्ताइस का संकल्प"}</div>
                <div class="pdf-pp-rule-1"></div>
                <div class="pdf-pp-main">${en ? "PDA Ka Pranpatra" : "पीडीए का प्रणपत्र"}</div>
                <div class="pdf-pp-rule-2"></div>
                <div class="pdf-pp-pill"><span>${en ? "People's Manifesto" : "जन-मन का मैनिफेस्टो"}</span><span>•</span><span class="yr">2027</span></div>
              </div>
              <div class="pdf-sketch-card">
                ${sketchRightSrc ? `<img src="${sketchRightSrc}" alt="PDA" />` : ""}
                <span>${en ? "Constitution & PDA Dignity" : "संविधान और पीडीए सम्मान"}</span>
              </div>
            </div>
          </div>`;
}

export function buildReceiptHtml(record: SubmittedRecord, lang: Lang): string {
  const en = lang === "en";
  const genderLabel = record.gender === "female" ? (en ? "Female" : "महिला") : record.gender === "male" ? (en ? "Male" : "पुरुष") : (en ? "Others" : "अन्य");
  const dtText = formatIstDateTime(record.submittedAt, en);
  const duesTotal = record.dues === "yes" ? (Number(record.farmerLoan || 0) + Number(record.electricityDue || 0)) : 0;
  return `
          ${brandHeader(en)}
          <div class="pdf-sheet-head">
            <div class="pdf-sheet-brand">
              <h4>${en ? "Samajwadi Samriddhi Yojana · 2027" : "समाजवादी समृद्धि योजना · 2027"}</h4>
              <div class="pdf-sub">${en ? "Samajwadi Party · Official Application Token & PDF Receipt" : "समाजवादी पार्टी · आधिकारिक आवेदन टोकन एवं PDF रसीद"}</div>
            </div>
            <div class="pdf-token-box">
              <div class="lbl">${en ? "TOKEN / APPLICATION NO." : "टोकन / आवेदन संख्या"}</div>
              <div class="val">${esc(record.id)}</div>
              <div class="dt">${esc(dtText)}</div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">1</span><span>${en ? "Applicant Details" : "आवेदक की जानकारी"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Full Name" : "पूरा नाम"}</span><span class="v">${esc(record.name)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Father / Husband / Guardian" : "पिता / पति / अभिभावक का नाम"}</span><span class="v">${esc(record.guardian)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Age" : "आयु"}</span><span class="v">${esc(record.age)} ${en ? "years" : "वर्ष"}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Gender" : "लिंग"}</span><span class="v">${esc(genderLabel)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Mobile Number" : "मोबाइल नंबर"}</span><span class="v">+91 ${esc(record.mobile)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Assembly Constituency" : "विधानसभा क्षेत्र"}</span><span class="v">${esc(record.constituency)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "UP PIN Code" : "उत्तर प्रदेश पिन कोड"}</span><span class="v">${esc(record.pincode)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "UP Resident Declaration" : "उत्तर प्रदेश निवासी घोषणा"}</span><span class="v">${en ? "Confirmed (Uttar Pradesh)" : "सत्यापित (उत्तर प्रदेश)"}</span></div>
              <div class="pdf-item full"><span class="k">${en ? "Full Address" : "पूरा पता"}</span><span class="v">${esc(record.address)}</span></div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">2</span><span>${en ? "Women's Dignity & Daughter's Gold Scheme" : "महिला सम्मान एवं बेटी जन्म पर सोना योजना"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Number of Women in Family" : "परिवार में महिलाओं की संख्या"}</span><span class="v">${esc(record.womenCount)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Estimated Women's Dignity Amount" : "अनुमानित महिला सम्मान राशि"}</span><span class="v">₹${money(record.amount)} (${esc(record.womenCount)} × ₹40,000)</span></div>
              <div class="pdf-item"><span class="k">${en ? "Wedding / 10g Gold on Daughter's Birth" : "शादी / बेटी जन्म पर 10 ग्राम सोना योजना"}</span><span class="v">${record.wedding === "yes" ? (en ? "Yes (10g Gold)" : "हाँ (10 ग्राम सोना)") : (en ? "No" : "नहीं")}</span></div>
              ${record.wedding === "yes" ? `<div class="pdf-item"><span class="k">${en ? "Eligible daughter" : "पात्र बेटी"}</span><span class="v">${en ? "10g gold also on daughter's birth" : "बेटी जन्म पर 10 ग्राम सोना भी मिलेगा"}</span></div>` : ""}
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title green"><span class="pdf-step-num">3</span><span>${en ? "Farmer Loan & Electricity Bill Waiver" : "किसान कर्जा एवं बिजली बिल माफी"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Farmer Loan / Electricity Due Status" : "कर्जा / बिजली बकाया स्थिति"}</span><span class="v">${record.dues === "yes" ? (en ? "Yes" : "हाँ") : (en ? "No" : "नहीं")}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Free Electricity Promise" : "मुफ्त बिजली योजना"}</span><span class="v">${en ? "⚡ Up to 300 units free for domestic consumers" : "⚡ घरेलू उपभोक्ताओं को 300 यूनिट तक बिजली मुफ्त"}</span></div>
              ${record.dues === "yes" ? `<div class="pdf-item"><span class="k">${en ? "Farmer Loan Amount" : "किसान कर्जा राशि"}</span><span class="v">₹${money(Number(record.farmerLoan || 0))}</span></div><div class="pdf-item"><span class="k">${en ? "Pending Electricity Bill" : "बिजली बिल बकाया"}</span><span class="v">₹${money(Number(record.electricityDue || 0))}</span></div>` : ""}
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">4</span><span>${en ? "Unemployment Allowance (₹5,000/month)" : "बेरोजगारी भत्ता (₹5,000 प्रति माह)"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Unemployed Youth Name" : "बेरोजगार युवक / युवती का नाम"}</span><span class="v">${esc(record.unempName || "—")}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Age & Mobile" : "आयु व मोबाइल"}</span><span class="v">${esc(record.unempAge || "—")} ${record.unempAge ? (en ? "yrs" : "वर्ष") : ""} · ${record.unempMobile ? "+91 " + esc(record.unempMobile) : "—"}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Unemployed Youth Count" : "बेरोजगार सदस्यों की संख्या"}</span><span class="v">${esc(record.unempCount || 0)}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Estimated Monthly Allowance" : "अनुमानित मासिक बेरोजगारी भत्ता"}</span><span class="v">₹${money(record.unempAmount || 0)} ${en ? "/ month" : "/ माह"}</span></div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">5</span><span>${en ? "Free Laptop for 12th Pass Students" : "12वीं पास छात्र / छात्राओं को फ्री लैपटॉप"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Number of students" : "छात्र / छात्राओं की संख्या"}</span><span class="v">${esc(record.laptopCount || 0)}</span></div>
              ${(record.laptopMobiles || []).map((m, i) => `<div class="pdf-item"><span class="k">${esc(laptopMobileLabel(i + 1, en))}</span><span class="v">${m ? "+91 " + esc(m) : "—"}</span></div>`).join("")}
              <div class="pdf-item full"><span class="k">${en ? "Free Laptop" : "फ्री लैपटॉप"}</span><span class="v">${esc(laptopSummaryText(Number(record.laptopCount || 0), en))}</span></div>
            </div>
          </div>

          <div class="pdf-summary-box">
            <div class="sum-title">${en ? "Total Estimated Family Benefits Summary" : "परिवार के कुल अनुमानित लाभ का सारांश"}</div>
            <div class="pdf-summary-rows">
              <div><span>${en ? "Women's Dignity:" : "महिला सम्मान:"}</span><strong>₹${money(record.amount)}</strong></div>
              <div><span>${en ? "Unemployment Allowance:" : "बेरोजगारी भत्ता:"}</span><strong>₹${money(record.unempAmount || 0)}/${en ? "mo" : "माह"}</strong></div>
              <div><span>${en ? "Loan & Bill Waiver:" : "कर्जा व बिजली माफी:"}</span><strong>${duesTotal > 0 ? "₹" + money(duesTotal) : (en ? "As applicable" : "नियमानुसार")}</strong></div>
              <div><span>${en ? "Daughter's Birth Gold:" : "बेटी जन्म पर सोना:"}</span><strong>${record.wedding === "yes" ? (en ? "10g Gold" : "10 ग्राम सोना") : "—"}</strong></div>
              <div><span>${en ? "Free Laptop (12th Pass Students):" : "फ्री लैपटॉप (12वीं पास छात्र / छात्रा):"}</span><strong>${esc(laptopSummaryText(Number(record.laptopCount || 0), en))}</strong></div>
            </div>
          </div>

          <div class="pdf-sheet-foot">
            <span>${en ? "Samajwadi Party · 19, Vikramaditya Marg, Lucknow" : "समाजवादी पार्टी · 19, विक्रमादित्य मार्ग, लखनऊ"}</span>
            <span>${en ? "Election Symbol: Cycle · Assembly Election 2027" : "चुनाव निशान: साइकिल · विधानसभा चुनाव 2027"}</span>
          </div>
        `;
}

export function buildBlankPaperFormHtml(en: boolean): string {
  return `
        <div class="pdf-sheet" id="blankPdfSheet" style="margin:0;border:1.5px solid #cbd5e1;box-shadow:none;width:760px;">
          ${brandHeader(en)}
          <div class="pdf-sheet-head">
            <div class="pdf-sheet-brand">
              <h4>${en ? "Samajwadi Samriddhi Yojana · 2027" : "समाजवादी समृद्धि योजना · 2027"}</h4>
              <div class="pdf-sub">${en ? "Printable Blank Application Form (For Manual / Pen & Paper Filling)" : "प्रिंट करने योग्य खाली आवेदन फॉर्म (कागज़-कलम से भरने हेतु)"}</div>
            </div>
            <div class="pdf-token-box">
              <div class="lbl">${en ? "TOKEN / FORM NO." : "टोकन / फॉर्म संख्या"}</div>
              <div class="val" style="font-size:15px;">SP-2027-________</div>
              <div class="dt">${en ? "Date: ____ / ____ / 202__" : "दिनांक: ____ / ____ / 202__"}</div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">1</span><span>${en ? "Applicant Details" : "आवेदक की जानकारी"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Full Name *" : "पूरा नाम *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Father / Husband / Guardian Name *" : "पिता / पति / अभिभावक का नाम *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Age (Years) *" : "आयु (वर्ष) *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Gender *" : "लिंग *"}</span>
                <div class="blank-checks">
                  <span><i class="blank-box"></i>${en ? "Female" : "महिला"}</span>
                  <span><i class="blank-box"></i>${en ? "Male" : "पुरुष"}</span>
                  <span><i class="blank-box"></i>${en ? "Others" : "अन्य"}</span>
                </div>
              </div>
              <div class="pdf-item"><span class="k">${en ? "Mobile Number (10 digits) *" : "मोबाइल नंबर (10 अंक) *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "UP Assembly Constituency *" : "उत्तर प्रदेश विधानसभा क्षेत्र *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "UP PIN Code (6 digits) *" : "उत्तर प्रदेश पिन कोड (6 अंक) *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Uttar Pradesh Resident *" : "उत्तर प्रदेश निवासी घोषणा *"}</span>
                <div class="blank-checks"><span><i class="blank-box"></i>${en ? "Yes, I am a resident of Uttar Pradesh" : "हाँ, मैं उत्तर प्रदेश का/की निवासी हूँ"}</span></div>
              </div>
              <div class="pdf-item full"><span class="k">${en ? "Full Address (House No., Village/Mohalla, Post, District) *" : "पूरा पता (मकान नं., ग्राम/मोहल्ला, पोस्ट, ज़िला) *"}</span><span class="blank-line"></span></div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">2</span><span>${en ? "Women's Dignity (₹40,000) & Daughter's Birth Gold (10g)" : "महिला सम्मान (₹40,000) एवं बेटी जन्म पर सोना (10 ग्राम)"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Number of Eligible Women in Family *" : "परिवार में पात्र महिलाओं की संख्या *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Estimated Amount (No. of Women × ₹40,000)" : "अनुमानित राशि (महिला संख्या × ₹40,000)"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Wedding / 10g Gold on Daughter's Birth Scheme?" : "क्या परिवार में शादी / बेटी जन्म पर 10 ग्राम सोना योजना लागू है?"}</span>
                <div class="blank-checks"><span><i class="blank-box"></i>${en ? "Yes" : "हाँ"}</span><span><i class="blank-box"></i>${en ? "No" : "नहीं"}</span></div>
              </div>
              <div class="pdf-item"><span class="k">${en ? "Eligible daughter — 10g gold also on daughter's birth" : "पात्र बेटी — बेटी जन्म पर 10 ग्राम सोना भी मिलेगा"}</span></div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title green"><span class="pdf-step-num">3</span><span>${en ? "Farmer Loan & Electricity Bill Waiver (⚡ 300 Units Free Electricity)" : "किसान कर्जा एवं बिजली बिल माफी (⚡ 300 यूनिट तक बिजली मुफ्त)"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Do you have Farmer Loan or Pending Electricity Bill?" : "क्या किसान कर्जा या बिजली बिल बकाया है?"}</span>
                <div class="blank-checks"><span><i class="blank-box"></i>${en ? "Yes" : "हाँ"}</span><span><i class="blank-box"></i>${en ? "No" : "नहीं"}</span></div>
              </div>
              <div class="pdf-item"><span class="k">${en ? "Domestic Free Electricity" : "घरेलू मुफ्त बिजली"}</span><span class="v" style="font-size:12px;color:#0b7a3e;">${en ? "⚡ Up to 300 units free for domestic consumers" : "⚡ सपा सरकार बनने पर घरेलू उपभोक्ताओं को 300 यूनिट तक बिजली मुफ्त मिलेगी।"}</span></div>
              <div class="pdf-item"><span class="k">${en ? "Farmer Loan Amount (₹)" : "किसान कर्जा राशि (₹)"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Pending Electricity Bill (₹)" : "बिजली बिल बकाया राशि (₹)"}</span><span class="blank-line"></span></div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">4</span><span>${en ? "Unemployment Allowance (₹5,000 / month)" : "बेरोजगारी भत्ता (₹5,000 प्रति माह)"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Unemployed Youth Name" : "बेरोजगार युवक / युवती का नाम"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Age & Mobile Number *" : "आयु एवं मोबाइल नंबर *"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Total Unemployed Youth in Family" : "परिवार में कुल बेरोजगार सदस्यों की संख्या"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Estimated Monthly Allowance (Count × ₹5,000)" : "अनुमानित मासिक भत्ता (संख्या × ₹5,000)"}</span><span class="blank-line"></span></div>
            </div>
          </div>

          <div class="pdf-sec">
            <div class="pdf-sec-title"><span class="pdf-step-num">5</span><span>${en ? "Free Laptop for 12th Pass Students" : "12वीं पास छात्र / छात्राओं को फ्री लैपटॉप"}</span></div>
            <div class="pdf-grid">
              <div class="pdf-item"><span class="k">${en ? "Number of 12th pass / currently studying students" : "परिवार में 12वीं पास / इस साल 12वीं में पढ़ रहे छात्र / छात्राओं की संख्या"}</span><span class="blank-line"></span></div>
              <div class="pdf-item"><span class="k">${en ? "Mobile Number" : "मोबाइल नंबर"}</span><span class="blank-line"></span></div>
            </div>
          </div>

          <div class="blank-sig-row">
            <div>${en ? "Applicant Signature / Thumb Impression:" : "आवेदक के हस्ताक्षर / अंगूठा निशान:"}<span class="blank-line"></span></div>
            <div>${en ? "Booth Worker Name & Mobile:" : "बूथ कार्यकर्ता का नाम व मोबाइल:"}<span class="blank-line"></span></div>
          </div>

          <div class="pdf-sheet-foot">
            <span>${en ? "Samajwadi Party · 19, Vikramaditya Marg, Lucknow" : "समाजवादी पार्टी · 19, विक्रमादित्य मार्ग, लखनऊ"}</span>
            <span>${en ? "Election Symbol: Cycle · Assembly Election 2027" : "चुनाव निशान: साइकिल · विधानसभा चुनाव 2027"}</span>
          </div>
        </div>
      `;
}

export async function generatePdfFromElement(el: HTMLElement, filename: string, margin: number[]): Promise<Blob | null> {
  if (typeof window.html2pdf === "undefined") return null;
  const opt = {
    margin,
    filename,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", scrollY: 0 },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  };
  return await window.html2pdf().set(opt).from(el).outputPdf("blob");
}

export async function generateBlankFormPdfBlob(en: boolean): Promise<Blob | null> {
  if (typeof window.html2pdf === "undefined") return null;
  const wrap = document.createElement("div");
  wrap.style.position = "fixed";
  wrap.style.left = "-9999px";
  wrap.style.top = "0";
  wrap.style.background = "#ffffff";
  wrap.innerHTML = buildBlankPaperFormHtml(en);
  document.body.appendChild(wrap);
  try {
    const sheet = wrap.querySelector("#blankPdfSheet") as HTMLElement | null;
    if (!sheet) return null;
    return await generatePdfFromElement(sheet, "Samajwadi-Samriddhi-Yojana-Blank-Form-2027.pdf", [4, 5, 4, 5]);
  } finally {
    wrap.remove();
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
