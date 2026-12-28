#!/usr/bin/env python3
"""MVP budgetary estimate: Node.js, 1 lakh concurrent, live ap-south-1 list prices."""

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY

OUT = "/Users/onedios/Documents/Github/samajwadi-stree-samriddhi/Samajwadi_Party_MVP_Estimate_1Lakh_Concurrent.pdf"

NAVY = HexColor("#0B1F3A")
GOLD = HexColor("#C4A35A")
CREAM = HexColor("#F6F1E7")
PALE = HexColor("#EEF2F7")
RED = HexColor("#8B1E1E")
GREY = HexColor("#44515F")
LINE = HexColor("#C9D2DC")
PAGE_W, PAGE_H = A4

USDINR = 93.40
HRS = 730
SMS_COUNT = 5_000_000  # 50 lakh
DLT_ONE_TIME_INR = 5_000

# ap-south-1 Linux on-demand (AWS public price list, Dec 2026)
R7I_8X_HR = 2.184  # verified Mumbai r7i.8xlarge
R7I_2X_HR = R7I_8X_HR / 4  # linear family: 8 vCPU / 64 GiB
EBS_GP3_GB = 0.0912
ALB_HR = 0.0239
ALB_LCU_HR = 0.008
AURORA_R7G8_HR = 5.017  # Aurora PostgreSQL Standard Single-AZ Mumbai
AURORA_R7G2_HR = AURORA_R7G8_HR / 4
CACHE_R7G_LARGE_HR = 0.224
CACHE_R7G_2X_HR = 0.897
S3_GB = 0.025
DTO_GB = 0.1093
NAT_HR = 0.056
NAT_GB = 0.056
WAF_PER_MILLION = 0.60


def inr_lakh(usd):
    return usd * USDINR / 1e5


def inr(usd):
    return usd * USDINR


def header_footer(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, PAGE_H - 18 * mm, PAGE_W, 18 * mm, fill=1, stroke=0)
    canvas.setFillColor(GOLD)
    canvas.rect(0, PAGE_H - 19.2 * mm, PAGE_W, 1.4 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Bold", 8)
    canvas.drawString(16 * mm, PAGE_H - 9 * mm, "MVP BUDGETARY ESTIMATE — SAMAJWADI PARTY")
    canvas.setFont("Times-Roman", 8)
    canvas.drawRightString(PAGE_W - 16 * mm, PAGE_H - 9 * mm, "27 DEC 2026  |  1,00,000 CONCURRENT  |  ap-south-1")
    canvas.setFillColor(NAVY)
    canvas.rect(0, 0, PAGE_W, 12 * mm, fill=1, stroke=0)
    canvas.setFillColor(GOLD)
    canvas.rect(0, 12 * mm, PAGE_W, 1.2 * mm, fill=1, stroke=0)
    canvas.setFillColor(white)
    canvas.setFont("Times-Roman", 7.5)
    canvas.drawString(16 * mm, 5 * mm, "Planning only • Mumbai list prices • not an AWS-issued quote • GST extra except where shown")
    canvas.drawRightString(PAGE_W - 16 * mm, 5 * mm, str(doc.page))
    canvas.restoreState()


def styles():
    s = getSampleStyleSheet()
    s.add(ParagraphStyle(name="H1", fontName="Times-Bold", fontSize=15, leading=19, textColor=NAVY, spaceAfter=6))
    s.add(ParagraphStyle(name="H2", fontName="Times-Bold", fontSize=12, leading=15, textColor=NAVY, spaceBefore=8, spaceAfter=5))
    s.add(ParagraphStyle(name="H3", fontName="Times-Bold", fontSize=10.5, leading=14, textColor=RED, spaceBefore=6, spaceAfter=4))
    s.add(ParagraphStyle(name="Body", fontName="Times-Roman", fontSize=9.1, leading=12.4, textColor=NAVY, alignment=TA_JUSTIFY, spaceAfter=5))
    s.add(ParagraphStyle(name="Small", fontName="Times-Roman", fontSize=8, leading=11, textColor=GREY, alignment=TA_JUSTIFY, spaceAfter=4))
    s.add(ParagraphStyle(name="BulletBody", fontName="Times-Roman", fontSize=9, leading=12.2, textColor=NAVY))
    s.add(ParagraphStyle(name="Cell", fontName="Times-Roman", fontSize=7.8, leading=10.4, textColor=NAVY))
    s.add(ParagraphStyle(name="CellB", fontName="Times-Bold", fontSize=7.8, leading=10.4, textColor=NAVY))
    s.add(ParagraphStyle(name="CellW", fontName="Times-Bold", fontSize=7.8, leading=10.4, textColor=white))
    s.add(ParagraphStyle(name="Kicker", fontName="Times-Bold", fontSize=8.5, leading=11, textColor=GOLD, spaceAfter=2))
    s.add(ParagraphStyle(name="Center", fontName="Times-Roman", fontSize=9, leading=12, alignment=TA_CENTER, textColor=NAVY))
    return s


def cell(text, bold=False, white_text=False):
    st = styles()
    if white_text:
        return Paragraph(str(text), st["CellW"])
    return Paragraph(str(text), st["CellB"] if bold else st["Cell"])


def table_style(extra=None):
    cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.5),
        ("GRID", (0, 0), (-1, -1), 0.3, LINE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, PALE]),
    ]
    if extra:
        cmds.extend(extra)
    return TableStyle(cmds)


def money_lakh(x):
    return f"{x:,.2f}"


def compute():
    """All monthly figures in ₹ lakh unless noted."""
    def ec2(n):
        return inr_lakh(n * R7I_2X_HR * HRS)

    def ebs(n):
        return inr_lakh(n * 200 * EBS_GP3_GB)

    alb_hours = inr_lakh(2 * ALB_HR * HRS)  # public + internal
    alb_lcu = inr_lakh(40 * ALB_LCU_HR * HRS)  # ~1 lakh active conns ⇒ ~34 LCU + buffer
    alb = alb_hours + alb_lcu

    # ~300 avg RPS × 730 h × 3600 ≈ 788 million requests; ACL $5 + 10 rules $10 + $0.60/million
    waf = inr_lakh(5 + 10 + 788 * WAF_PER_MILLION)

    r53 = inr_lakh(1.00)  # hosted zone + query allowance ~$1
    cache = inr_lakh(6 * CACHE_R7G_LARGE_HR * HRS)
    aurora = inr_lakh(3 * AURORA_R7G2_HR * HRS)
    db_io = inr_lakh(40)  # storage/I/O allowance ~$40
    s3 = inr_lakh(2048 * S3_GB)  # 2 TB working set, not 750 TB
    s3ops = inr_lakh(8)
    scan = inr_lakh(12)
    sqs = inr_lakh(6)
    cf = inr_lakh(8)
    xfer = inr_lakh(3000 * DTO_GB)
    vpc = inr_lakh(2 * NAT_HR * HRS + 2000 * NAT_GB)
    logs = inr_lakh(35)
    sec = inr_lakh(18)
    dr = inr_lakh(AURORA_R7G2_HR * HRS + 2048 * S3_GB)  # 1 reader-sized + S3 copy
    support = 0.50

    def aws_for(n):
        return {
            "ec2": ec2(n),
            "ebs": ebs(n),
            "alb": alb,
            "waf": waf,
            "r53": r53,
            "cache": cache,
            "aurora": aurora,
            "db_io": db_io,
            "s3": s3,
            "s3ops": s3ops,
            "scan": scan,
            "sqs": sqs,
            "cf": cf,
            "xfer": xfer,
            "vpc": vpc,
            "logs": logs,
            "sec": sec,
            "dr": dr,
            "support": support,
        }

    parts8 = aws_for(8)
    aws8 = sum(parts8.values())
    cont = aws8 * 0.10
    aws8c = aws8 + cont

    sms = {}
    for paise, key in [(0.13, "a"), (0.15, "b"), (0.18, "c")]:
        base = SMS_COUNT * paise / 1e5
        retry = base * 0.05
        sms[key] = {"base": base, "retry": retry, "sub": base + retry, "paise": paise}

    dlt_lakh = DLT_ONE_TIME_INR / 1e5  # 0.05

    totals = {}
    for k in ("a", "b", "c"):
        pre = aws8c + sms[k]["sub"]  # DLT not in monthly
        gst = pre * 0.18
        totals[k] = {"pre": pre, "gst": gst, "all": pre + gst}

    return {
        "parts8": parts8,
        "aws8": aws8,
        "cont": cont,
        "aws8c": aws8c,
        "sms": sms,
        "dlt": dlt_lakh,
        "totals": totals,
        "ec2": {1: ec2(1), 2: ec2(2), 3: ec2(3), 8: ec2(8), 16: ec2(16)},
        "ebs": {1: ebs(1), 2: ebs(2), 3: ebs(3), 8: ebs(8), 16: ebs(16)},
        "alb": alb,
        "rest": aws8 - parts8["ec2"] - parts8["ebs"],
    }


def build():
    st = styles()
    c = compute()
    story = []

    story.append(Paragraph("MINIMUM VIABLE PRODUCT — ONE-MONTH PLANNING QUOTE", st["Kicker"]))
    story.append(Paragraph("1,00,000 concurrent users · Node.js on AWS Mumbai", st["H1"]))
    story.append(Paragraph(
        "Existing Samajwadi Stree Samriddhi web form and admin panel are treated as already built (not re-costed). "
        "Java application servers in the source estimate are replaced by Node.js. Topology is unchanged: "
        "Route 53 → WAF → ALB → Auto Scaling Group (3 AZ) → Aurora + ElastiCache + S3 + SQS. "
        "Instance sizes are MVP-right-sized from the source r7i.8xlarge / db.r7g.8xlarge classes. "
        "Non-binding. Not an AWS-issued or TRAI-certified quote.",
        st["Body"],
    ))

    t13 = c["totals"]["a"]["all"]
    t15 = c["totals"]["b"]["all"]
    t18 = c["totals"]["c"]["all"]
    hero = Table(
        [[Paragraph(
            f"RECOMMENDED MONTHLY (8 Node.js servers, ASG min 3 / max 16)<br/>"
            f"<font size='15'><b>₹{t13/100:.2f} Cr  ·  ₹{t15/100:.2f} Cr  ·  ₹{t18/100:.2f} Cr</b></font><br/>"
            f"incl. GST at 13 / 15 / 18 paise SMS · 50 lakh SMS/month · DLT ₹5,000 one-time extra in month 1",
            st["Center"],
        )]],
        colWidths=[178 * mm],
    )
    hero.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CREAM),
        ("BOX", (0, 0), (-1, -1), 1.2, GOLD),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))
    story.append(hero)
    story.append(Spacer(1, 8))

    kpi = Table(
        [
            [cell("AWS (8 Node.js)", True, True), cell("SMS (50 LAKH / MONTH)", True, True), cell("DLT", True, True)],
            [
                cell(f"₹{c['aws8']:.2f} L + 10% contingency ₹{c['cont']:.2f} L<br/>= ₹{c['aws8c']:.2f} L / month", True),
                cell(f"₹{c['sms']['a']['sub']:.2f} / {c['sms']['b']['sub']:.2f} / {c['sms']['c']['sub']:.2f} L<br/>at 13 / 15 / 18 paise + 5% retry", True),
                cell("₹5,000 one-time only<br/>not a monthly line; not ₹14 L; not ₹99,000", True),
            ],
        ],
        colWidths=[59.3 * mm, 59.3 * mm, 59.3 * mm],
    )
    kpi.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("BACKGROUND", (0, 1), (0, 1), HexColor("#E8EEF6")),
        ("BACKGROUND", (1, 1), (1, 1), HexColor("#F3EBD8")),
        ("BACKGROUND", (2, 1), (2, 1), HexColor("#E6F0EA")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(kpi)
    story.append(Spacer(1, 8))

    story.append(Paragraph("Why earlier totals of ₹10.98 / 12.47 / 14.70 crore were not infrastructure", st["H3"]))
    story.append(Paragraph(
        "Those crore-level monthly figures were driven by an assumed <b>60 crore SMS</b> (600 million messages × 13–18 paise = ₹7.8–10.8 crore) "
        "plus 750 TB S3 as if 15 crore citizens were already stored. AWS compute in the source PDF was only ₹94.83 lakh, and even that included "
        "full-enrollment storage. This MVP does <b>not</b> multiply SMS by 60 crore. Volume is stated below. App/admin software is sunk cost.",
        st["Body"],
    ))

    assume = [
        ["Assumption", "MVP value (this quote)"],
        ["Runtime", "Node.js (replaces Java EC2). Form + admin already built."],
        ["Concurrent users", "1,00,000 simultaneous sessions"],
        ["ASG", "Min 3 · desired 8 · max 16 Node.js instances, 3 AZs (3+3+2 at desired)"],
        ["Node instance", "r7i.2xlarge (8 vCPU, 64 GiB) — ¼ of source r7i.8xlarge; Mumbai $0.546/hr"],
        ["Load balancer", "Application Load Balancer kept (public + internal allowance)"],
        ["Database / cache", "Aurora PostgreSQL 1 writer + 2 readers (db.r7g.2xlarge) · ElastiCache 3 shards + replicas (cache.r7g.large)"],
        ["Working storage", "2 TB S3 (not 750 TB). 200 GB gp3 per Node disk."],
        ["Average API rate", "~300 RPS (not 5,000 RPS 24×7). Peak still designed for 1 lakh connections on ALB."],
        ["SMS volume (explicit)", "50 lakh (5,000,000) single-segment SMS per month"],
        ["SMS volume basis", "~25 lakh applications × 2 SMS (OTP + status). 5% extra billable retries."],
        ["SMS rates", "Company A 13 paise · B 15 paise · C 18 paise. Dual independent routes."],
        ["DLT", "₹5,000 one-time minimum. Zero monthly DLT in this quote."],
        ["FX / hours", "₹93.40 / USD · 730 hours/month · on-demand · no Savings Plans"],
        ["Region", "ap-south-1 Mumbai primary · Indian DR warm standby"],
        ["What is not billed", "Software build, manpower, Aadhaar eKYC, 15-crore full-enrollment S3, 60-crore SMS"],
    ]
    t = Table([[cell(a, i == 0, i == 0), cell(b, i == 0, i == 0)] for i, (a, b) in enumerate(assume)],
              colWidths=[48 * mm, 130 * mm])
    t.setStyle(table_style())
    story.append(t)

    # Architecture
    story.append(PageBreak())
    story.append(Paragraph("1. Architecture (source topology, Node.js in place of Java)", st["H1"]))
    story.append(Paragraph(
        "Citizens → web/mobile → Route 53 + WAF + ALB → CloudFront for static assets only → "
        "private Node.js Auto Scaling Group (AZ A 3 / AZ B 3 / AZ C 2 at desired 8) → "
        "Aurora PostgreSQL (writer + 2 readers) · ElastiCache · S3 (presigned uploads) · SQS workers for SMS → "
        "Provider A / Provider B. Controls: IAM, KMS, Secrets Manager, CloudTrail, CloudWatch. DR in a second Indian region (warm standby).",
        st["Body"],
    ))
    flow = [
        ["Layer", "MVP component", "At 1 lakh concurrent"],
        ["Edge", "Route 53 + WAF + ALB (TLS)", "ALB holds connections; WAF filters; DNS unchanged"],
        ["CDN", "CloudFront static only / existing GitHub Pages form", "Not on the API path"],
        ["App", "Node.js ASG min 3 / desired 8 / max 16", "Stateless; sessions in Redis; 12,500 sessions/node at 8"],
        ["Data", "Aurora writer + 2 readers; ElastiCache 3 shards + replicas", "Right-sized vs source 8xlarge classes"],
        ["Files", "S3 private bucket, scan then read", "Presigned PUT bypasses ALB"],
        ["SMS path", "Outbox → SQS + DLQ → multi-AZ dispatchers", "Two independent SMS routes"],
    ]
    t2 = Table([[cell(x, i == 0, i == 0) for x in r] for i, r in enumerate(flow)], colWidths=[28 * mm, 72 * mm, 78 * mm])
    t2.setStyle(table_style())
    story.append(t2)

    story.append(Paragraph("1A. Node.js server counts", st["H2"]))
    e = c["ec2"]
    b = c["ebs"]
    srv = [
        ["Fleet", "AZ spread", "Sessions @ 1 lakh", "EC2 ₹ L", "EBS ₹ L", "Verdict"],
        ["1 (evaluated)", "1 AZ", "1,00,000 / node", money_lakh(e[1]), money_lakh(b[1]), "Reject — no HA"],
        ["2 (evaluated)", "1+1", "50,000 / node", money_lakh(e[2]), money_lakh(b[2]), "Reject — AZ loss fails SLA"],
        ["3 (ASG min)", "1 per AZ", "33,333 / node", money_lakh(e[3]), money_lakh(b[3]), "HA floor only"],
        ["8 (desired)", "3+3+2", "12,500 / node", money_lakh(e[8]), money_lakh(b[8]), "Recommended MVP"],
        ["16 (ASG max)", "3 AZs", "6,250 / node", money_lakh(e[16]), money_lakh(b[16]), "Surge cap"],
    ]
    ts = Table([[cell(x, i == 0, i == 0) for x in r] for i, r in enumerate(srv)],
               colWidths=[32 * mm, 24 * mm, 32 * mm, 22 * mm, 22 * mm, 46 * mm])
    ts.setStyle(table_style())
    story.append(ts)
    story.append(Paragraph(
        f"Unit price: r7i.2xlarge Linux Mumbai <b>${R7I_2X_HR:.3f}/hr</b> (derived as r7i.8xlarge ${R7I_8X_HR}/hr ÷ 4; "
        f"8xlarge verified ap-south-1 on-demand Dec 2026). Monthly = $/hr × 730 × ₹{USDINR:.2f}. "
        f"One node ≈ ₹{e[1]*1e5:,.0f}. Java r7i.8xlarge is not used.",
        st["Small"],
    ))

    story.append(Paragraph("1B. How the ALB works at 1,00,000 concurrent users", st["H2"]))
    story.append(Paragraph(
        "Citizens hit Route 53, then WAF, then the public Application Load Balancer, which terminates TLS (ACM) and forwards to healthy Node.js targets. "
        "ALB is Multi-AZ. Cross-zone load balancing is on. Algorithm: least outstanding requests (sticky sessions off — Redis holds session). "
        "Health checks remove a bad Node process; connection draining finishes in-flight POSTs. "
        "One LCU includes 3,000 active connections/minute, 25 new connections/sec, or 1 GB/hour processed. "
        "1,00,000 concurrent connections ≈ 34 LCUs on the connection dimension; this quote budgets 40 LCU-hours plus two ALB hourly fees "
        f"(public + internal) at ${ALB_HR}/hr and ${ALB_LCU_HR}/LCU-hr (ap-south-1). "
        "ALB will front 1 node; that is not HA. Minimum 3 targets so one AZ can die. Desired 8 spreads ~12,500 sessions each. "
        "ALB does not store sessions, does not receive document bytes (S3 presign), and does not send SMS.",
        st["Body"],
    ))

    story.append(Paragraph("1C. Zero-downtime guarantee (servers must not go down)", st["H2"]))
    story.append(Paragraph(
        "The contractual target is uninterrupted acceptance of citizen traffic and SMS jobs: no planned or unplanned single-component failure takes the portal offline. "
        "This is implemented on the same topology (no extra tier).",
        st["Body"],
    ))
    ha = [
        ["Control", "How it removes downtime"],
        ["Three Availability Zones", "Desired 8 Node.js nodes as 3+3+2. Min 3 = one node per AZ. Loss of one AZ still leaves two AZs in service."],
        ["No single Node.js server", "1- and 2-node fleets are rejected. A deploy or crash of one process never removes all targets from the ALB."],
        ["ALB health checks", "HTTP readiness URL every few seconds. Failed Node is deregistered; traffic goes only to healthy targets. Connection draining finishes in-flight POSTs."],
        ["Auto Scaling + auto-recovery", "Unhealthy EC2 is replaced automatically. EC2 auto-recovery restarts impaired instances. ASG launches a replacement in another AZ if an AZ is constrained."],
        ["Rolling deploys", "Max-unavailable 1; new AMI/Node version registered on ALB before old is terminated. Zero-downtime releases; no big-bang bounce of all 8."],
        ["Stateless app + Redis replica", "Any Node can serve any session. ElastiCache replica per shard; failover does not require sticky ALB cookies."],
        ["Aurora Multi-AZ", "Writer failover to a reader in another AZ. Two readers remain for GET traffic during failover."],
        ["SQS durability", "SMS jobs survive dispatcher death. Multi-AZ workers; DLQ; unique message ID — no lost accepted SMS."],
        ["S3 + Multi-AZ ALB + Route 53", "S3 is regional-HA. ALB nodes in multiple AZs. DNS does not pin to one box."],
        ["Dual SMS routes", "Provider A and B independently contracted for peak. Circuit breaker fails over; acceptance never waits on one vendor."],
        ["What is not claimed", "A full Mumbai region disaster is warm-standby DR (source design), not active-active multi-region. That is a separate RPO/RTO test. AZ, node, ALB-target, and SMS-provider failures are in scope for zero downtime."],
    ]
    tha = Table([[cell(x, i == 0, i == 0) for x in r] for i, r in enumerate(ha)], colWidths=[42 * mm, 136 * mm])
    tha.setStyle(table_style())
    story.append(tha)

    story.append(Paragraph("1D. Full security coverage", st["H2"]))
    story.append(Paragraph(
        "Security is layered on the same path. Costs for WAF, KMS, GuardDuty and secrets are already in Section 2. AWS Shield Standard (Layer 3/4 DDoS) is included at no extra charge on ALB. Shield Advanced (~USD 3,000/month) is optional and not in the MVP total.",
        st["Body"],
    ))
    sec = [
        ["Control", "MVP implementation"],
        ["WAF", "Web ACL on the public ALB. Core rule set, rate limits, known-bad inputs. $0.60 per million requests (in BOM)."],
        ["DDoS", "Shield Standard on ALB/Route 53 (included). WAF for L7 floods. Optional Shield Advanced not budgeted."],
        ["Security groups / NACLs", "Nodes accept 443/80 only from ALB SG. Aurora and Redis accept only Node + worker SGs. No public Node IPs."],
        ["Encryption in transit", "TLS 1.2+ on ALB (ACM). TLS to Aurora and Redis in-VPC. HTTPS only to SMS gateways."],
        ["Encryption at rest", "EBS, Aurora, ElastiCache, S3, SQS encrypted with KMS CMKs. S3 public access block on."],
        ["IAM roles", "No long-lived keys on instances. Instance roles for S3 presign, SQS, CloudWatch, KMS. Least-privilege admin SSO."],
        ["Secrets management", "DB passwords, SMS API keys, DLT template IDs in Secrets Manager; rotated; never in Git or AMI."],
        ["Patching", "Automated Node.js AMI rebuild (OS + runtime) on a cadence; rolling ASG replace so patching does not take the fleet down."],
        ["Audit", "CloudTrail, VPC flow logs (sampled), ALB access logs to S3, GuardDuty."],
        ["App / admin", "Existing admin panel is private-path / SSO; not exposed without WAF. Cookies Secure; CSRF as already designed."],
        ["SMS / DLT", "DLT-approved templates only; dual route; DLR ledger so failed sends are explicit, not silent."],
    ]
    tsec = Table([[cell(x, i == 0, i == 0) for x in r] for i, r in enumerate(sec)], colWidths=[42 * mm, 136 * mm])
    tsec.setStyle(table_style())
    story.append(tsec)

    # BOM
    story.append(PageBreak())
    story.append(Paragraph("2. AWS bill of materials — 8 Node.js (desired) — Mumbai list prices", st["H1"]))
    p = c["parts8"]
    bom = [
        ["Ref", "Component", "Live pricing basis (ap-south-1)", "₹ lakh"],
        ["01", "EC2 Node.js compute", f"8 × r7i.2xlarge × ${R7I_2X_HR:.3f}/hr × 730 h", money_lakh(p["ec2"])],
        ["02", "EBS gp3", f"8 × 200 GB × ${EBS_GP3_GB}/GB-mo", money_lakh(p["ebs"])],
        ["03", "ALB", f"2 × ${ALB_HR}/hr + 40 LCU × ${ALB_LCU_HR}/hr", money_lakh(p["alb"])],
        ["04", "AWS WAF", f"~$15 ACL/rules + 788M req × ${WAF_PER_MILLION}/million", money_lakh(p["waf"])],
        ["05", "Route 53 / ACM", "Hosted zone + query/TLS allowance", money_lakh(p["r53"])],
        ["06", "ElastiCache", f"6 × cache.r7g.large × ${CACHE_R7G_LARGE_HR}/hr (not r7g.2xlarge)", money_lakh(p["cache"])],
        ["07", "Aurora PostgreSQL", f"3 × db.r7g.2xlarge × ${AURORA_R7G2_HR:.3f}/hr (8xlarge ${AURORA_R7G8_HR}/hr ÷ 4)", money_lakh(p["aurora"])],
        ["08", "DB storage / I/O", "Allowance ~$40 (not 3 TB source planning)", money_lakh(p["db_io"])],
        ["09", "S3 Standard", f"2 TB × ${S3_GB}/GB-mo (not 750 TB)", money_lakh(p["s3"])],
        ["10", "S3 requests", "PUT/GET allowance", money_lakh(p["s3ops"])],
        ["11", "Object scan", "Small enrollment scan allowance", money_lakh(p["scan"])],
        ["12", "SQS + DLQ", "Queue API for 50 lakh SMS jobs", money_lakh(p["sqs"])],
        ["13", "CloudFront", "Static allowance (form already on Pages)", money_lakh(p["cf"])],
        ["14", "Data transfer out", f"3 TB × ${DTO_GB}/GB first-10-TB tier", money_lakh(p["xfer"])],
        ["15", "NAT / VPC", f"2 NAT × ${NAT_HR}/hr + ~2 TB processed", money_lakh(p["vpc"])],
        ["16", "Logs / audit", "CloudWatch / CloudTrail allowance", money_lakh(p["logs"])],
        ["17", "KMS / secrets / GuardDuty", "Control-plane allowance", money_lakh(p["sec"])],
        ["18", "DR warm standby", "1 × db.r7g.2xlarge-class + 2 TB S3 replica", money_lakh(p["dr"])],
        ["19", "AWS support", "Business-support class allowance (not 10% of a crore bill)", money_lakh(p["support"])],
        ["", "AWS infrastructure subtotal", "", money_lakh(c["aws8"])],
        ["", "Contingency 10%", "", money_lakh(c["cont"])],
        ["", "AWS + CONTINGENCY", "", money_lakh(c["aws8c"])],
    ]
    rows = []
    for i, r in enumerate(bom):
        last = i >= len(bom) - 3
        rows.append([cell(r[0], last or i == 0, i == 0), cell(r[1], last or i == 0, i == 0),
                     cell(r[2], last or i == 0, i == 0), cell(r[3], True, i == 0)])
    t3 = Table(rows, colWidths=[12 * mm, 42 * mm, 100 * mm, 24 * mm])
    t3.setStyle(table_style(extra=[
        ("BACKGROUND", (0, -3), (-1, -1), HexColor("#D9E4F2")),
        ("ALIGN", (3, 1), (3, -1), "RIGHT"),
    ]))
    story.append(t3)
    story.append(Paragraph(
        "Sources: AWS Price List / public regional indexes Dec 2026 for ap-south-1 — EC2 r7i.8xlarge $2.184/hr; "
        "ALB $0.0239/hr + $0.008/LCU-hr; Aurora PostgreSQL db.r7g.8xlarge Standard $5.017/hr; ElastiCache cache.r7g.large $0.224/hr "
        f"and cache.r7g.2xlarge ${CACHE_R7G_2X_HR}/hr (not used at 2xlarge for MVP); S3 Standard $0.025/GB-mo first 50 TB; "
        f"internet out $0.1093/GB; EBS gp3 $0.0912/GB-mo; NAT $0.056/hr + $0.056/GB; WAF $0.60 per million requests. "
        "2xlarge rates are linear quarters of published 8xlarge SKUs where AWS publishes the larger SKU only in the source estimate. "
        "GST not in this table.",
        st["Small"],
    ))

    # SMS
    story.append(Paragraph("3. SMS quotations — three companies", st["H1"]))
    story.append(Paragraph(
        f"<b>Volume used in this quote: 50,00,000 SMS/month</b> (fifty lakh), not 60 crore. "
        "That is ~25 lakh citizen applications × 2 messages (OTP + acknowledgement), plus 5% extra billable retries for failover. "
        "If the programme later sends 60 crore SMS, multiply the SMS lines by 120 — that is a messaging purchase, not AWS. "
        "SLA required of each bidder: zero downtime of <i>acceptance</i> (portal always queues a unique ID) and zero <i>silent</i> failure ratio "
        "(every accepted ID is delivered, explicitly failed with DLR, or pending within TTL). Handset reachability cannot be physically guaranteed.",
        st["Body"],
    ))
    sa, sb, sc = c["sms"]["a"], c["sms"]["b"], c["sms"]["c"]
    sms_tbl = [
        ["Item", "Co. A 13p", "Co. B 15p", "Co. C 18p"],
        ["50 lakh SMS base (₹ lakh)", money_lakh(sa["base"]), money_lakh(sb["base"]), money_lakh(sc["base"])],
        ["Retry 5%", money_lakh(sa["retry"]), money_lakh(sb["retry"]), money_lakh(sc["retry"])],
        ["SMS subtotal", money_lakh(sa["sub"]), money_lakh(sb["sub"]), money_lakh(sc["sub"])],
        ["Dual-route / zero-acceptance-downtime", "Required", "Required", "Required"],
        ["Silent-loss ratio", "0%", "0%", "0%"],
    ]
    t4 = Table([[cell(x, i in (0, 3), i == 0) for x in r] for i, r in enumerate(sms_tbl)],
               colWidths=[70 * mm, 36 * mm, 36 * mm, 36 * mm])
    t4.setStyle(table_style(extra=[("BACKGROUND", (0, 3), (-1, 3), CREAM), ("ALIGN", (1, 1), (-1, 3), "RIGHT")]))
    story.append(t4)

    story.append(Paragraph("4. DLT — what it is, documents, process, cost", st["H1"]))
    story.append(Paragraph(
        "DLT (Distributed Ledger Technology) is TRAI’s mandatory ledger for commercial SMS in India. Telecom operators (Airtel, Vi, Jio, BSNL) "
        "record the Principal Entity, headers (sender IDs) and templates. Gateways will not inject traffic that is not DLT-whitelisted. "
        "This architecture does not host a blockchain; Node.js dispatchers call the SMS aggregator; the aggregator must present PE + header + template IDs. "
        "Both SMS routes must use the same PE.",
        st["Body"],
    ))
    story.append(Paragraph(
        "<b>Cost in this quote: ₹5,000 (five thousand rupees) one-time only.</b> "
        "No monthly DLT line. No ₹99,000. No ₹14 lakh. Year-1 DLT cash = ₹5,000. "
        "TSP portal PE/header fees vary; ₹5,000 is the stated minimum budget. GST on DLT as applicable at payment.",
        st["Body"],
    ))
    docs = [
        ["#", "Document", "Purpose"],
        ["1", "PE letter on official letterhead", "Identifies the sending department / scheme"],
        ["2", "Nodal officer office order", "Who operates the DLT login"],
        ["3", "Nodal officer photo ID + official email", "KYC of the human user"],
        ["4", "PAN of the PE", "Ledger identity"],
        ["5", "GSTIN or GST exemption declaration", "Billing category"],
        ["6", "Formation proof (gazette / order / society)", "Legal existence"],
        ["7", "Office address proof", "Registered address"],
        ["8", "Authorisation to each SMS telemarketer", "PE → Company A/B/C chain on both routes"],
        ["9", "Header justification (6-character ID)", "Sender ID approval"],
        ["10", "Message templates with variables marked", "Must match production Node.js strings"],
        ["11", "Transactional / service / promotional declaration", "Wrong class causes DND blocks"],
        ["12", "Portal URL / OTP screenshot", "Shows user-triggered SMS"],
    ]
    td = Table([[cell(x, i == 0, i == 0) for x in r] for i, r in enumerate(docs)], colWidths=[10 * mm, 70 * mm, 98 * mm])
    td.setStyle(table_style())
    story.append(td)
    story.append(Paragraph(
        "<b>Process:</b> (1) Register PE on four TSP DLT portals. (2) Approve headers. (3) Register templates; copy template IDs into Node.js config. "
        "(4) Attach both aggregators as telemarketers. (5) UAT OTP on Airtel, Jio, Vi, BSNL. (6) Only then production load test. "
        "Any copy change needs a new template before release.",
        st["Body"],
    ))

    # Totals
    story.append(PageBreak())
    story.append(Paragraph("5. Overall totals — recommended 8 Node.js servers", st["H1"]))
    ta, tb, tc = c["totals"]["a"], c["totals"]["b"], c["totals"]["c"]
    ov = [
        ["Component", "13 paise", "15 paise", "18 paise"],
        ["EC2 Node.js (8 × r7i.2xlarge)", money_lakh(p["ec2"]), money_lakh(p["ec2"]), money_lakh(p["ec2"])],
        ["EBS", money_lakh(p["ebs"]), money_lakh(p["ebs"]), money_lakh(p["ebs"])],
        ["ALB load balancer", money_lakh(p["alb"]), money_lakh(p["alb"]), money_lakh(p["alb"])],
        ["All other AWS (WAF, Aurora, Redis, S3, DR, …)", money_lakh(c["rest"]), money_lakh(c["rest"]), money_lakh(c["rest"])],
        ["AWS subtotal", money_lakh(c["aws8"]), money_lakh(c["aws8"]), money_lakh(c["aws8"])],
        ["Contingency 10%", money_lakh(c["cont"]), money_lakh(c["cont"]), money_lakh(c["cont"])],
        ["SMS 50 lakh + 5% retry", money_lakh(sa["sub"]), money_lakh(sb["sub"]), money_lakh(sc["sub"])],
        ["DLT (monthly)", "0", "0", "0"],
        ["Monthly total before GST", money_lakh(ta["pre"]), money_lakh(tb["pre"]), money_lakh(tc["pre"])],
        ["GST 18%", money_lakh(ta["gst"]), money_lakh(tb["gst"]), money_lakh(tc["gst"])],
        ["MONTHLY TOTAL incl. GST (₹ lakh)", money_lakh(ta["all"]), money_lakh(tb["all"]), money_lakh(tc["all"])],
        ["MONTHLY TOTAL (₹ crore)", f"{ta['all']/100:.2f}", f"{tb['all']/100:.2f}", f"{tc['all']/100:.2f}"],
        ["DLT one-time (month 1 only, ₹)", "5,000", "5,000", "5,000"],
    ]
    ovr = []
    for i, r in enumerate(ov):
        bold = i in (0, 5, 9, 11, 12)
        ovr.append([cell(x, bold, i == 0) for x in r])
    to = Table(ovr, colWidths=[82 * mm, 32 * mm, 32 * mm, 32 * mm])
    to.setStyle(table_style(extra=[
        ("BACKGROUND", (0, 9), (-1, 9), HexColor("#D9E4F2")),
        ("BACKGROUND", (0, 11), (-1, 12), HexColor("#D4E8D8")),
        ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
    ]))
    story.append(to)
    story.append(Paragraph(
        "Month-1 cash = monthly total + ₹5,000 DLT (plus GST on DLT if charged). Months 2–12 = monthly total only. "
        "DLT is never ₹14 lakh in this document.",
        st["Small"],
    ))

    story.append(Paragraph("5.1 AWS + contingency by Node.js count (SMS unchanged)", st["H2"]))
    def aws_n(n):
        return c["ec2"][n] + c["ebs"][n] + c["rest"]

    fleet = [
        ["", "1 node", "2 nodes", "3 min", "8 desired", "16 max"],
        ["EC2 + EBS + rest of AWS", money_lakh(aws_n(1)), money_lakh(aws_n(2)), money_lakh(aws_n(3)), money_lakh(aws_n(8)), money_lakh(aws_n(16))],
        ["+ 10% contingency", money_lakh(aws_n(1)*1.1), money_lakh(aws_n(2)*1.1), money_lakh(aws_n(3)*1.1), money_lakh(aws_n(8)*1.1), money_lakh(aws_n(16)*1.1)],
        ["Go-live?", "No", "No", "HA floor", "Yes", "Surge"],
    ]
    tf = Table([[cell(x, i in (0, 2), i == 0) for x in r] for i, r in enumerate(fleet)],
               colWidths=[48 * mm, 26 * mm, 26 * mm, 26 * mm, 26 * mm, 26 * mm])
    tf.setStyle(table_style())
    story.append(tf)

    story.append(Paragraph("6. Conditions", st["H2"]))
    for line in [
        "On-demand Mumbai list prices, Dec 2026 public indexes. Confirm in AWS Pricing Calculator before purchase.",
        "r7i.2xlarge hourly rate is one-quarter of published r7i.8xlarge $2.184; db.r7g.2xlarge is one-quarter of $5.017 Aurora Standard.",
        "₹93.40/USD as in the source planning file. Invoice FX will differ.",
        "50 lakh SMS is the planning volume. Raise or lower the SMS lines linearly if actual traffic differs.",
        "Zero-downtime / zero silent-loss is a contract and test objective, not a completed certificate.",
        "Excludes application rewrite (admin + form already exist), people, and Aadhaar/eKYC API fees.",
    ]:
        story.append(Paragraph(f"• {line}", st["BulletBody"]))
        story.append(Spacer(1, 2))

    story.append(Paragraph("7. Open questions", st["H2"]))
    qs = [
        ["Q", "Issue", "Treatment"],
        ["1", "Keep MySQL (current compose) or move to Aurora PostgreSQL?", "Architecture follows source PDF: Aurora. Migration cost not itemised."],
        ["2", "Exact SMS in a live month?", "50 lakh used. Replace with NIC/CSM actuals when known."],
        ["3", "Legal names of 3 SMS firms?", "A/B/C at 13/15/18 paise pending RFQ."],
        ["4", "Government PE DLT fee waiver?", "Still budget ₹5,000 minimum."],
    ]
    tq = Table([[cell(x, i == 0, i == 0) for x in r] for i, r in enumerate(qs)], colWidths=[10 * mm, 78 * mm, 90 * mm])
    tq.setStyle(table_style())
    story.append(tq)

    doc = SimpleDocTemplate(
        OUT, pagesize=A4,
        leftMargin=16 * mm, rightMargin=16 * mm, topMargin=24 * mm, bottomMargin=18 * mm,
        title="MVP Node.js AWS quote — 1 lakh concurrent",
        author="Planning estimate",
    )
    doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
    print("Wrote", OUT)
    print("AWS8", round(c["aws8"], 2), "AWS+C", round(c["aws8c"], 2))
    print("SMS", {k: round(v["sub"], 2) for k, v in c["sms"].items()})
    print("Monthly incl GST", {k: round(v["all"], 2) for k, v in c["totals"].items()})
    print("DLT INR", DLT_ONE_TIME_INR)


if __name__ == "__main__":
    build()
