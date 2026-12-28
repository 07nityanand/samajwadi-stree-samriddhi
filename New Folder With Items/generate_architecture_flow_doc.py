#!/usr/bin/env python3
"""Corporate quotation: Samajwadi Party — 1 lakh concurrent Node.js MVP."""

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white
from reportlab.pdfgen import canvas
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.lib.utils import ImageReader

OUT = "/Users/onedios/Documents/Github/samajwadi-stree-samriddhi/Samajwadi_Party_Quotation_1Lakh_Concurrent.pdf"
DIAGRAM_FLOW = "/Users/onedios/Documents/Github/samajwadi-stree-samriddhi/assets_aws_architecture_diagram.png"
DIAGRAM_ATTACHED = "/Users/onedios/Documents/Github/samajwadi-stree-samriddhi/assets_aws_chat_attached.jpg"

RED = HexColor("#C4161C")
GREEN = HexColor("#1F7A3A")
INK = HexColor("#1A1A1A")
MUTED = HexColor("#5A5A5A")
RULE = HexColor("#E2E0DC")
BOX = HexColor("#F6F5F2")
BOX_G = HexColor("#EEF6F0")
BOX_Y = HexColor("#FFF8E8")
NAVY = HexColor("#1B2838")
W, H = A4
PAGES = 10
FB, FR = "Helvetica", "Helvetica-Bold"


def wrap(text, font, size, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if stringWidth(trial, font, size) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines or [""]


def chrome(c, page, section):
    c.setFillColor(RED)
    c.rect(0, H - 14 * mm, W, 14 * mm, fill=1, stroke=0)
    c.setFillColor(GREEN)
    c.rect(0, H - 16 * mm, W, 2 * mm, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont(FR, 9)
    c.drawString(16 * mm, H - 8 * mm, "SAMAJWADI PARTY")
    c.setFont(FB, 8)
    c.drawString(62 * mm, H - 8 * mm, "  |  Confidential budgetary quotation")
    c.setFont(FB, 8)
    c.drawRightString(W - 16 * mm, H - 8 * mm, "Ref. SPQ-1L-2026-12  ·  27 December 2026")
    c.setFillColor(INK)
    c.setFont(FB, 7)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, H - 22 * mm, section.upper())
    c.setFillColor(GREEN)
    c.rect(0, 0, W, 10 * mm, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont(FB, 7.5)
    c.drawString(16 * mm, 4 * mm, "Samajwadi Party  ·  Stree samman · Samriddhi · Cycle  ·  For authorised recipients only")
    c.drawRightString(W - 16 * mm, 4 * mm, f"{page}  /  {PAGES}")


def h1(c, y, title):
    c.setFillColor(INK)
    c.setFont(FR, 16)
    c.drawString(16 * mm, y, title)
    c.setStrokeColor(RED)
    c.setLineWidth(1.6)
    c.line(16 * mm, y - 3, 16 * mm + stringWidth(title, FR, 16), y - 3)
    return y - 10 * mm


def round_rect(c, x, y, w, h, fill, stroke=RULE, r=3):
    c.setFillColor(fill)
    c.setStrokeColor(stroke)
    c.setLineWidth(0.5)
    c.roundRect(x, y, w, h, r, fill=1, stroke=1)


def card(c, x, y, w, h, title, lines, fill=BOX, title_size=8):
    round_rect(c, x, y, w, h, fill)
    c.setFillColor(INK)
    c.setFont(FR, title_size)
    c.drawCentredString(x + w / 2, y + h - 11, title)
    c.setFont(FB, 7)
    c.setFillColor(MUTED)
    for i, ln in enumerate(lines):
        c.drawCentredString(x + w / 2, y + h - 22 - i * 9, ln)


def arrow_d(c, x, y1, y2):
    c.setStrokeColor(GREEN)
    c.setFillColor(GREEN)
    c.setLineWidth(1.1)
    c.line(x, y1, x, y2 + 4)
    p = c.beginPath()
    p.moveTo(x, y2)
    p.lineTo(x - 3, y2 + 6)
    p.lineTo(x + 3, y2 + 6)
    p.close()
    c.drawPath(p, fill=1, stroke=0)


def arrow_h(c, x1, x2, y):
    c.setStrokeColor(GREEN)
    c.setFillColor(GREEN)
    c.setLineWidth(1.1)
    c.line(x1, y, x2 - 4, y)
    p = c.beginPath()
    p.moveTo(x2, y)
    p.lineTo(x2 - 6, y + 3)
    p.lineTo(x2 - 6, y - 3)
    p.close()
    c.drawPath(p, fill=1, stroke=0)


def page_cover(c):
    chrome(c, 1, "01  Infrastructure setup")
    y = h1(c, H - 32 * mm, "1. Infrastructure setup")
    c.setFont(FB, 10)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "Digital citizen platform  ·  1,00,000 concurrent users  ·  AWS Mumbai (ap-south-1)")
    y -= 10 * mm
    c.setFont(FR, 9)
    c.setFillColor(INK)
    for ln in wrap(
        "Software (mobile app, admin panel, frontend website, Node.js application OR Java application) is already built and is not re-costed.",
        FR, 9, 176 * mm,
    ):
        c.drawString(16 * mm, y, ln)
        y -= 11
    y -= 4 * mm

    c.setFont(FR, 11)
    c.setFillColor(INK)
    c.drawString(16 * mm, y, "Scope of this quotation")
    y -= 7 * mm
    bullets = [
        "Node.js application OR Java application. Instance: r7i.2xlarge (r7i, 2xlarge) — 8 vCPU, 64 GiB RAM, 200 GB gp3, Linux.",
        "Auto Scaling: minimum 3 · desired 8 · maximum 16. Count changes only — the instance type does not change.",
        "Architecture follows the source high-level flow: citizens to Mumbai AWS destinations (ALB, Aurora, Redis, S3, SMS).",
        "Application Load Balancer, three Availability Zones, health checks, auto-recovery: zero downtime of acceptance.",
        "Security: WAF, security groups, encryption in transit and at rest, Shield Standard DDoS, IAM roles, Secrets Manager, rolling patch.",
        "SMS: dual independent routes.",
        "DLT (TRAI): one-time PE / header / template registration. AWS Mumbai on-demand unit rates (730 hours).",
    ]
    for b in bullets:
        c.setFillColor(RED)
        c.circle(18.5 * mm, y + 1.5, 1.2, fill=1, stroke=0)
        c.setFillColor(INK)
        c.setFont(FB, 8.5)
        for i, ln in enumerate(wrap(b, FB, 8.5, 170 * mm)):
            c.drawString(22 * mm, y - i * 10, ln)
        y -= 4 + 9 * max(1, len(wrap(b, FB, 8.5, 170 * mm)))

    y -= 4 * mm
    c.setFont(FR, 11)
    c.drawString(16 * mm, y, "Commercial conditions")
    y -= 8 * mm
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    for t in [
        "Non-binding planning estimate. Not an AWS-issued invoice or a TRAI certificate.",
        "On-demand Mumbai list prices (December 2026 public indexes). Confirm in the AWS Pricing Calculator before purchase.",
        "Zero-downtime and zero silent-loss are design and contract objectives, proven in acceptance tests — not a completed certificate.",
        "This document is for authorised commercial discussion under the Samajwadi Party label.",
    ]:
        for ln in wrap(t, FB, 8, 176 * mm):
            c.drawString(16 * mm, y, ln)
            y -= 10
        y -= 2


def page_flow(c):
    chrome(c, 2, "02  Infrastructure diagram")
    y = h1(c, H - 32 * mm, "2. Infrastructure diagram")
    floor = 16 * mm
    cap_h = 5 * mm
    avail = y - floor - cap_h - 4 * mm
    h_top = avail * 0.40
    h_bot = avail * 0.60

    def place_img(path, y, max_h):
        img = ImageReader(path)
        iw, ih = img.getSize()
        dw = 178 * mm
        dh = min(max_h, dw * (ih / float(iw)))
        dw = dh * (iw / float(ih))
        if dw > 178 * mm:
            dw = 178 * mm
            dh = dw * (ih / float(iw))
        if y - dh < floor + cap_h:
            dh = max(20 * mm, y - floor - cap_h)
            dw = min(178 * mm, dh * (iw / float(ih)))
            dh = dw * (ih / float(iw))
        ximg = (W - dw) / 2
        c.drawImage(img, ximg, y - dh, width=dw, height=dh, preserveAspectRatio=True, mask="auto")
        return y - dh - 2 * mm

    y = place_img(DIAGRAM_ATTACHED, y, h_top)
    y = place_img(DIAGRAM_FLOW, y, h_bot)
    c.setFont(FB, 7)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, max(floor + 1 * mm, y), "High-level flow diagram. Destination: AWS India (Mumbai). Node.js layout continues below.")


def page_flow_nodes(c):
    chrome(c, 3, "02  Infrastructure diagram  (continued)")
    y = h1(c, H - 32 * mm, "2. Infrastructure diagram  —  Node.js destinations")
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "High-Level Flow and Key Design Highlights. Vector diagram continues below. Destination: AWS India (Mumbai).")
    y -= 6 * mm

    flow_steps = [
        "1. User accesses the portal (Route 53 to CloudFront).",
        "2. Registration form (hosted on S3) loads in browser.",
        "3. User submits data to Node.js APIs via ALB.",
        "4. API validates, stores data in Aurora PostgreSQL and generates Unique Registration ID.",
        "5. Registration event is sent to SQS.",
        "6. PDF worker (ECS) processes the event, generates PDF and uploads to S3.",
        "7. User downloads the PDF (via secure, signed URL).",
    ]
    highlights = [
        "1. Scalable to 1,00,000 concurrent users (Auto Scaling)",
        "2. Handles 25 Crore records (Aurora PostgreSQL + Partitioning)",
        "3. High availability (Multi-AZ)",
        "4. Asynchronous PDF generation (SQS + ECS Workers)",
        "5. Secure and compliant (WAF, KMS, IAM, HTTPS)",
        "6. Performance and reliability (RDS Proxy, connection pooling)",
    ]
    col_h = 72 * mm
    round_rect(c, 16 * mm, y - col_h, 86 * mm, col_h, BOX)
    round_rect(c, 106 * mm, y - col_h, 88 * mm, col_h, BOX_G)
    c.setFillColor(INK)
    c.setFont(FR, 10)
    c.drawString(20 * mm, y - 5.5 * mm, "High-Level Flow")
    c.drawString(110 * mm, y - 5.5 * mm, "Key Design Highlights")
    c.setFont(FB, 8.5)
    c.setFillColor(MUTED)
    ty = y - 12 * mm
    for ln in flow_steps:
        for wln in wrap(ln, FB, 8.5, 78 * mm):
            c.drawString(20 * mm, ty, wln)
            ty -= 9.5
        ty -= 3.2
    ty = y - 12 * mm
    for ln in highlights:
        for wln in wrap(ln, FB, 8.5, 80 * mm):
            c.drawString(110 * mm, ty, wln)
            ty -= 9.5
        ty -= 3.2
    y -= col_h + 3 * mm
    c.setFont(FB, 7.5)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "High Level Diagram — AWS India (Mumbai). Node.js layout given below.")
    y -= 4 * mm

    frame_b = 12 * mm
    frame_t = y
    round_rect(c, 14 * mm, frame_b, 182 * mm, frame_t - frame_b, HexColor("#F8FBFA"), GREEN)

    def nb(x, yb, w, h, title, lines, fill=BOX):
        card(c, x, max(frame_b + 0.5 * mm, yb), w, h, title, lines, fill)

    top = frame_t - 5 * mm
    c.setFillColor(GREEN)
    c.setFont(FR, 7.5)
    c.drawString(18 * mm, top, "AWS Cloud  —  India (Mumbai  ·  ap-south-1)  ·  VPC  ·  1,00,000 concurrent users")

    uh = 13 * mm
    uy = top - 4 * mm - uh
    nb(78 * mm, uy, 54 * mm, uh, "Users / clients", ["Web and mobile  ·  1 lakh concurrent"], white)
    eh = 15 * mm
    ey = uy - 7 * mm - eh
    nb(16 * mm, ey, 50 * mm, eh, "CloudFront", ["Static assets only"])
    nb(72 * mm, ey, 60 * mm, eh, "Route 53 + WAF + Shield", ["DNS, filter, DDoS"])
    nb(138 * mm, ey, 52 * mm, eh, "ALB (Layer 7)", ["TLS  ·  health checks"], BOX_G)
    c.setStrokeColor(GREEN)
    c.setLineWidth(1.1)
    mid = uy + uh / 2
    c.line(W / 2, uy, W / 2, uy - 3 * mm)
    c.line(41 * mm, uy - 3 * mm, 164 * mm, uy - 3 * mm)
    arrow_d(c, 41 * mm, uy - 3 * mm, ey + eh)
    arrow_d(c, 102 * mm, uy - 3 * mm, ey + eh)
    arrow_d(c, 164 * mm, uy - 3 * mm, ey + eh)

    ah = 22 * mm
    ay = ey - 8 * mm - ah
    round_rect(c, 16 * mm, ay, 178 * mm, ah + 8 * mm, HexColor("#FFFFFF"), GREEN)
    c.setFillColor(GREEN)
    c.setFont(FR, 6.5)
    c.drawString(20 * mm, ay + ah + 2 * mm, "NODE.JS AUTO SCALING GROUP   min 3 / desired 8 / max 16    r7i.2xlarge (r7i, 2xlarge)  ·  8 vCPU  ·  64 GiB  ·  200 GB gp3")
    nb(22 * mm, ay, 52 * mm, ah, "AZ A", ["3 Node.js at desired 8", "health checks"], BOX_G)
    nb(79 * mm, ay, 52 * mm, ah, "AZ B", ["3 Node.js", "stateless"], BOX_G)
    nb(136 * mm, ay, 52 * mm, ah, "AZ C", ["2 Node.js", "same instance type"], BOX_G)

    dh = 18 * mm
    dy = ay - 7 * mm - dh
    arrow_d(c, 48 * mm, ay, dy + dh)
    arrow_d(c, 105 * mm, ay, dy + dh)
    arrow_d(c, 162 * mm, ay, dy + dh)
    nb(16 * mm, dy, 56 * mm, dh, "Aurora PostgreSQL", ["Writer + 2 readers", "encrypted"])
    nb(77 * mm, dy, 56 * mm, dh, "ElastiCache", ["3 shards + replicas", "sessions"])
    nb(138 * mm, dy, 56 * mm, dh, "Amazon S3", ["Private documents", "presigned upload"])

    c.setFillColor(INK)
    c.setFont(FR, 7)
    c.drawString(18 * mm, dy - 4 * mm, "Messaging path")
    sh = 16 * mm
    sy = dy - 6 * mm - sh
    if sy < frame_b + 18 * mm:
        sy = frame_b + 18 * mm
    nb(16 * mm, sy, 40 * mm, sh, "SQS + DLQ", ["Durable jobs"])
    nb(60 * mm, sy, 40 * mm, sh, "Dispatchers", ["Multi-AZ workers"])
    nb(104 * mm, sy, 42 * mm, sh, "SMS gateway", ["Dual independent routes"], BOX_Y)
    nb(150 * mm, sy, 40 * mm, sh, "DLT (TRAI)", ["One-time registration"], BOX_G)
    arrow_h(c, 56 * mm, 60 * mm, sy + sh / 2)
    arrow_h(c, 100 * mm, 104 * mm, sy + sh / 2)
    arrow_h(c, 146 * mm, 150 * mm, sy + sh / 2)

    bh = 13 * mm
    by = frame_b + 1.2 * mm
    if by + bh > sy - 2 * mm:
        by = max(frame_b + 0.4 * mm, sy - 2 * mm - bh)
    nb(16 * mm, by, 56 * mm, bh, "Backup / DR", ["Second Indian region"])
    nb(77 * mm, by, 56 * mm, bh, "Quarantine / scan", ["S3 malware check"])
    nb(138 * mm, by, 56 * mm, bh, "IAM · KMS · Secrets", ["CloudTrail · CloudWatch"])


def page_servers(c):
    chrome(c, 4, "03  Infrastructure specifications")
    y = h1(c, H - 32 * mm, "3. Infrastructure specifications")
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "Exact specification used in this quotation. Destination region: ap-south-1.")
    y -= 8 * mm
    specs = [
        ("EC2 instance type", "r7i.2xlarge (r7i, 2xlarge)"),
        ("vCPU", "8 vCPU"),
        ("RAM", "64 GiB"),
        ("Operating system", "Linux (on-demand)"),
        ("Disk per server", "200 GB EBS gp3"),
        ("Hourly list price", "USD 0.546 / hour  (published r7i.8xlarge (r7i, 8xlarge) USD 2.184 / hour, divided by 4)"),
        ("FX and hours", "Rs 93.40 per USD  ·  730 hours per month"),
        ("Runtime", "Node.js  (Java is not used)"),
        ("Auto Scaling", "Minimum 3  ·  Desired 8  ·  Maximum 16"),
        ("AZ split at desired 8", "AZ A: 3   AZ B: 3   AZ C: 2"),
    ]
    for lab, val in specs:
        round_rect(c, 16 * mm, y - 9 * mm, 178 * mm, 9 * mm, BOX)
        c.setFont(FR, 8)
        c.setFillColor(INK)
        c.drawString(20 * mm, y - 6.2 * mm, lab)
        c.setFont(FB, 7.5)
        c.drawString(68 * mm, y - 6.2 * mm, val)
        y -= 10 * mm
    y -= 6 * mm
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "Prices are Mumbai on-demand list prices, not Reserved Instances.")


def page_config(c):
    chrome(c, 5, "04  Infrastructure configuration")
    y = h1(c, H - 32 * mm, "4. Infrastructure configuration")
    c.setFillColor(INK)
    c.setFont(FR, 11)
    c.drawString(16 * mm, y, "Count changes only — the instance type does not change")
    y -= 6 * mm
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    for ln in wrap(
        "Minimum 3, desired 8 and maximum 16 are the same r7i.2xlarge (r7i, 2xlarge) Linux machine. "
        "Only how many copies of it are running changes. The box is never substituted for a larger or smaller instance type.",
        FB, 8, 176 * mm,
    ):
        c.drawString(16 * mm, y, ln)
        y -= 10
    y -= 2 * mm

    rows = [
        ["ASG size", "How many servers", "Each server (unchanged)", "Fleet totals"],
        ["Minimum 3  (HA floor)", "One node in each of three AZs",
         "r7i.2xlarge (r7i, 2xlarge) · Linux · 8 vCPU · 64 GiB · 200 GB gp3", "24 vCPU · 192 GiB · 600 GB disk"],
        ["Desired 8  (go-live)", "AZ A 3 · AZ B 3 · AZ C 2",
         "Same instance type as minimum 3 — not a bigger box", "64 vCPU · 512 GiB · 1,600 GB disk"],
        ["Maximum 16  (surge)", "Spread across the same three AZs",
         "Same instance type — more copies of the same AMI", "128 vCPU · 1,024 GiB · 3,200 GB disk"],
    ]
    colw = [42 * mm, 42 * mm, 56 * mm, 38 * mm]
    for i, row in enumerate(rows):
        x = 16 * mm
        h = 13 * mm if i else 8 * mm
        for j, cell in enumerate(row):
            bg = INK if i == 0 else (BOX_G if i == 2 else BOX)
            fg = white if i == 0 else INK
            c.setFillColor(bg)
            c.setStrokeColor(RULE)
            c.rect(x, y - h, colw[j], h, fill=1, stroke=1)
            c.setFillColor(fg)
            c.setFont(FR if i in (0, 2) else FB, 7)
            lines = wrap(cell, FR if i in (0, 2) else FB, 7, colw[j] - 4)
            ty = y - 6 if i == 0 else y - 6
            for li, ln in enumerate(lines[:3]):
                c.drawString(x + 2, ty - li * 9, ln)
            x += colw[j]
        y -= h
    y -= 6 * mm
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    for ln in wrap(
        "One- and two-server layouts would use this same SKU. They are not recommended: they cannot cover three AZs without downtime.",
        FB, 8, 176 * mm,
    ):
        c.drawString(16 * mm, y, ln)
        y -= 9
    y -= 2 * mm

    def subh(title):
        nonlocal y
        c.setFont(FR, 9)
        c.setFillColor(INK)
        c.drawString(16 * mm, y, title)
        y -= 4 * mm

    def bullets(items):
        nonlocal y
        c.setFont(FB, 7)
        c.setFillColor(MUTED)
        for t in items:
            c.setFillColor(RED)
            c.circle(18.5 * mm, y + 1.2, 1.0, fill=1, stroke=0)
            c.setFillColor(MUTED)
            wls = wrap(t, FB, 7, 170 * mm)
            for i, ln in enumerate(wls):
                c.drawString(22 * mm, y - i * 8, ln)
            y -= 3.2 + 8 * max(1, len(wls))

    subh("Runtime  —  Node.js")
    bullets([
        "Node.js 20 LTS on Amazon Linux 2023 AMI. Java is not installed. 8 vCPU / 64 GiB on r7i.2xlarge (r7i, 2xlarge).",
        "Cluster: one Node.js worker per vCPU (8 workers) behind the process manager. Stateless HTTP; no local session files.",
    ])
    subh("Process manager  —  PM2")
    bullets([
        "PM2 in cluster mode (ecosystem.config.cjs). Restart: on-failure, max-restarts 10, exp-backoff. Start on boot via systemd pm2-root.",
        "Logs: /var/log/sss-node/ via pm2-logrotate (max 200 MB, retain 7 days). Metrics to CloudWatch agent.",
    ])
    subh("Reverse proxy")
    bullets([
        "Nginx on each node, listen 443 only from the ALB security group. TLS terminated on the ALB (ACM); Nginx speaks HTTP 127.0.0.1:3000.",
        "Proxy: keepalive, x-forwarded-for / proto, 60s timeouts, 25 MB body for form uploads. Gzip for JSON/HTML.",
    ])
    subh("Environment configuration")
    bullets([
        "NODE_ENV=production, PORT=3000, AWS region ap-south-1. Database, Redis and SMS keys from Secrets Manager (never in Git).",
        "Per-AZ placement: subnet-a / subnet-b / subnet-c. Desired 8 = AZ A 3, AZ B 3, AZ C 2.",
    ])
    subh("Deployment")
    bullets([
        "Immutable AMI: GitHub Actions build, packer/golden AMI, ASG instance refresh. Rolling: max-unavailable 1, max-healthy-percent 110.",
        "Health grace 90 seconds after launch. Blue/green optional later; this quotation uses rolling replace.",
    ])
    subh("Auto Scaling policies")
    bullets([
        "Scale-out: add 2 instances when ALB RequestCountPerTarget > 8,000 for 2 minutes, or CPU > 65% for 3 minutes.",
        "Scale-in: remove 1 instance when CPU < 30% and RequestCountPerTarget < 2,000 for 10 minutes. Cooldown 180 s. Floor 3, cap 16.",
    ])
    subh("Health checks")
    bullets([
        "ALB target group HTTP GET /healthz on port 3000, interval 15 s, healthy 2, unhealthy 3, timeout 5 s, matcher 200.",
        "/readyz confirms Aurora and Redis. Unhealthy nodes drain (deregistration delay 30 s) then are replaced.",
    ])


def page_config_sec(c):
    chrome(c, 6, "04  Infrastructure configuration  (continued)")
    y = h1(c, H - 32 * mm, "4. Infrastructure configuration  —  continuity and security")
    items = [
        ("Three Availability Zones", "Desired eight nodes as 3 + 3 + 2. Minimum three = one Node.js process per AZ."),
        ("No single Node.js server", "One- and two-node fleets are rejected. A crash or deploy never removes all ALB targets."),
        ("ALB health checks", "Unhealthy Node.js is deregistered. Connection draining finishes in-flight posts."),
        ("Auto Scaling and auto-recovery", "Impaired EC2 is replaced. Rolling deploys: max-unavailable 1."),
        ("WAF", "Web ACL on the public ALB. Core rules and rate limits."),
        ("DDoS", "AWS Shield Standard on ALB and Route 53 (included). Shield Advanced is optional and not in this total."),
        ("Security groups", "Nodes accept 443 only from the ALB. Aurora and Redis accept only Node.js and workers. No public Node IPs."),
        ("Encryption in transit", "TLS 1.2+ on the ALB (ACM). TLS to Aurora and Redis. HTTPS to SMS gateways."),
        ("Encryption at rest", "KMS on EBS, Aurora, ElastiCache, S3 and SQS. S3 public access blocked."),
        ("IAM roles", "Instance roles only. No long-lived keys on disk."),
        ("Secrets Manager", "Database password and SMS keys rotated. Never stored in Git."),
        ("Patching", "New Node.js AMI, rolling ASG replace, so patching does not take the fleet down."),
    ]
    for t, b in items:
        round_rect(c, 16 * mm, y - 11 * mm, 178 * mm, 11 * mm, BOX)
        c.setFont(FR, 7)
        c.setFillColor(INK)
        c.drawString(20 * mm, y - 4.5 * mm, t)
        c.setFont(FB, 6.5)
        c.setFillColor(MUTED)
        bls = wrap(b, FB, 6.5, 170 * mm)
        c.drawString(20 * mm, y - 9.2 * mm, bls[0])
        y -= 12 * mm
    round_rect(c, 16 * mm, y - 14 * mm, 178 * mm, 14 * mm, BOX_Y, HexColor("#E6D7A8"))
    c.setFont(FB, 7.5)
    c.setFillColor(INK)
    c.drawString(20 * mm, y - 5.5 * mm, "A full Mumbai-region disaster is warm standby in a second Indian region — not active-active multi-region.")
    c.drawString(20 * mm, y - 11.5 * mm, "AZ, node, ALB-target and SMS-provider failures are in the zero-downtime scope of this quotation.")


def page_sms(c):
    chrome(c, 8, "06  SMS terms and conditions")
    y = h1(c, H - 32 * mm, "6. SMS terms and conditions")
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "Dual independent routes.")
    y -= 8 * mm
    card(c, 16 * mm, y - 18 * mm, 40 * mm, 18 * mm, "Node.js", ["Outbox, unique ID"], BOX)
    card(c, 60 * mm, y - 18 * mm, 40 * mm, 18 * mm, "Amazon SQS", ["Durable queue + DLQ"], BOX)
    card(c, 104 * mm, y - 18 * mm, 40 * mm, 18 * mm, "Dispatchers", ["Multi-AZ, route health"], BOX)
    card(c, 148 * mm, y - 18 * mm, 46 * mm, 18 * mm, "Destination: SMS", ["Dual independent routes"], BOX_G)
    arrow_h(c, 56 * mm, 60 * mm, y - 9 * mm)
    arrow_h(c, 100 * mm, 104 * mm, y - 9 * mm)
    arrow_h(c, 144 * mm, 148 * mm, y - 9 * mm)
    y -= 28 * mm
    c.setFont(FR, 10)
    c.setFillColor(INK)
    c.drawString(16 * mm, y, "Service level")
    y -= 8 * mm
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    for t in [
        "Zero downtime: the platform always accepts an SMS job (unique ID into SQS) if one provider fails.",
        "Zero message-failure ratio: every accepted ID is delivered, explicitly failed with a DLR, or pending within TTL — never silently dropped.",
        "Phones switched off, invalid numbers and expired OTPs are reported as terminal DLRs, not hidden. This is not a completed test certificate.",
        "DLT registration must be live on both routes before production traffic.",
    ]:
        for ln in wrap(t, FB, 8, 176 * mm):
            c.drawString(16 * mm, y, ln)
            y -= 10
        y -= 2


def page_money(c):
    chrome(c, 7, "05  Infrastructure costing")
    y = h1(c, H - 32 * mm, "5. Infrastructure costing")
    c.setFont(FB, 7.5)
    c.setFillColor(MUTED)
    c.drawString(16 * mm, y, "Layout follows the source AWS costing card (Mumbai). Monthly stack Rs 18–25 lakh. GST extra. Not an AWS invoice.")
    y -= 6 * mm

    BLUE = HexColor("#E8F4FC")
    BLUE_LINE = HexColor("#2E75B6")
    NAVY_H = HexColor("#1B4F72")
    pw, ph = 178 * mm, 210 * mm
    px, py = 16 * mm, y - ph
    round_rect(c, px, py, pw, ph, BLUE, BLUE_LINE, r=6)
    c.setFillColor(NAVY_H)
    c.setFont(FR, 11)
    c.drawString(px + 6 * mm, py + ph - 9 * mm, "Estimated AWS Monthly Cost (Mumbai)")
    c.setFont(FB, 7)
    c.setFillColor(MUTED)
    c.drawString(px + 6 * mm, py + ph - 14 * mm, "Costing by function  ·  r7i.2xlarge (r7i, 2xlarge)  ·  730 h  ·  Rs 93.40 / USD")

    # header row (light blue bar like the source card)
    hy = py + ph - 20 * mm
    rh = 8.2 * mm
    c.setFillColor(HexColor("#BDD7EE"))
    c.rect(px + 4 * mm, hy - rh, 170 * mm, rh, fill=1, stroke=0)
    c.setFillColor(NAVY_H)
    c.setFont(FR, 8)
    c.drawString(px + 7 * mm, hy - 5.5 * mm, "Component")
    c.drawRightString(px + 170 * mm, hy - 5.5 * mm, "Estimated Cost (INR / Month)")
    hy -= rh

    lines = [
        ("Per server  —  EC2 r7i.2xlarge (r7i, 2xlarge)", "Rs  85,480 – 1,18,723"),
        ("1 server (EC2 only)", "Rs  85,480 – 1,18,723"),
        ("2 servers (EC2 only)", "Rs  1,70,961 – 2,37,446"),
        ("3 servers (EC2 only)  ·  HA floor, 1 per AZ", "Rs  2,56,441 – 3,56,168"),
        ("EC2 desired 8  ·  AZ A 3 + AZ B 3 + AZ C 2", "Rs  6,83,839 – 9,49,776"),
        ("EC2 max 16  ·  surge across 3 AZs", "Rs  13,67,680 – 18,99,555"),
        ("EBS gp3  ·  200 GB per node  ·  desired 8 (1,600 GB)", "Rs  31,294 – 43,464"),
        ("Application Load Balancer  ·  hourly", "Rs  3,740 – 5,195"),
        ("ALB LCU  ·  planning 200 LCU", "Rs  2,50,389 – 3,47,762"),
        ("Aurora PostgreSQL  ·  writer + 2 readers", "Rs  5,88,675 – 8,17,605"),
        ("ElastiCache Redis  ·  6 × cache.r7g.large", "Rs  2,09,855 – 2,91,465"),
        ("NAT Gateway  ·  hourly", "Rs  8,767 – 12,176"),
        ("Data transfer out  ·  planning 1 TB", "Rs  23,441 – 32,557"),
        ("WAF / S3 / extra transfer / SQS", "usage-metered"),
    ]
    for i, (lab, val) in enumerate(lines):
        bg = white if i % 2 == 0 else HexColor("#F4FAFE")
        c.setFillColor(bg)
        c.rect(px + 4 * mm, hy - rh, 170 * mm, rh, fill=1, stroke=0)
        c.setFillColor(INK)
        c.setFont(FB, 7.5)
        c.drawString(px + 7 * mm, hy - 5.2 * mm, lab)
        c.setFont(FR, 8)
        c.setFillColor(NAVY_H)
        c.drawRightString(px + 170 * mm, hy - 5.2 * mm, val)
        hy -= rh

    # totals like the source diagram
    c.setFillColor(HexColor("#D6EAF8"))
    c.rect(px + 4 * mm, hy - rh, 170 * mm, rh, fill=1, stroke=0)
    c.setFillColor(NAVY_H)
    c.setFont(FR, 8.5)
    c.drawString(px + 7 * mm, hy - 5.2 * mm, "Total (Maximum monthly, desired 8 + stack)")
    c.drawRightString(px + 170 * mm, hy - 5.2 * mm, "Rs  18.00 – 25.00 Lakh")
    hy -= rh
    c.setFillColor(HexColor("#2E75B6"))
    c.roundRect(px + 4 * mm, hy - rh - 1, 170 * mm, rh + 1, 2, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont(FR, 9)
    c.drawString(px + 7 * mm, hy - 5.5 * mm, "3-month costing  ·  infrastructure")
    c.drawRightString(px + 170 * mm, hy - 5.5 * mm, "Rs  54.00 – 75.00 Lakh")
    hy -= rh + 4 * mm
    c.setFillColor(NAVY_H)
    c.setFont(FB, 7.5)
    c.drawString(px + 7 * mm, hy, "Note: This range depends on conditions and may go up or down.")


def page_dlt(c):
    chrome(c, 9, "07  DLT")
    y = h1(c, H - 32 * mm, "7. DLT — what it is and required documents")
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    dlt = (
        "DLT is TRAI’s ledger for Principal Entity, headers and templates. Node.js does not host a blockchain. "
        "Both SMS routes must carry the same PE. Registration is one-time at the operator’s published PE/header tariff. "
        "Required papers: letterhead PE letter, nodal officer order and identity, PAN, "
        "GST or exemption, formation proof, address, telemarketer authorisation, header justification, templates matching "
        "production text, transactional versus promotional declaration, portal URL. Order of work: PE on four TSP portals, "
        "then headers, then templates, then aggregators, then handset UAT, then production."
    )
    for ln in wrap(dlt, FB, 8, 176 * mm):
        c.drawString(16 * mm, y, ln)
        y -= 10
    y -= 6 * mm
    c.setFont(FB, 8)
    c.drawString(16 * mm, y, "DLT: one-time registration. Software (mobile app, admin panel, and frontend website) is already built and is not re-costed.")
    y -= 10 * mm
    c.setFillColor(HexColor("#F4FAFE"))
    c.rect(16 * mm, y - 4 * mm, 178 * mm, 9 * mm, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.setFont(FR, 8)
    c.drawString(20 * mm, y - 1.2 * mm, "+  DLT will be a separate charge")
    c.drawRightString(190 * mm, y - 1.2 * mm, "Rs  5,000 – 15,000")
    y -= 12 * mm
    c.setFillColor(HexColor("#F4FAFE"))
    c.rect(16 * mm, y - 4 * mm, 178 * mm, 9 * mm, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.setFont(FR, 8)
    c.drawString(20 * mm, y - 1.2 * mm, "+  Hosting charge and domain purchase  ·  separate")
    c.drawRightString(190 * mm, y - 1.2 * mm, "Rs  5,000")


def page_sms_cost(c):
    chrome(c, 10, "08  SMS costing")
    y = h1(c, H - 32 * mm, "8. SMS costing")
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    pfx = "Same by-function card as infrastructure costing. Rate 17–18 paise. "
    c.drawString(16 * mm, y + 1 * mm, pfx)
    c.setFont(FR, 8)
    c.setFillColor(INK)
    c.drawString(16 * mm + stringWidth(pfx, FB, 8), y + 1 * mm, "Max 18 paise.")
    c.setFont(FB, 8)
    c.setFillColor(MUTED)
    c.drawString(16 * mm + stringWidth(pfx, FB, 8) + stringWidth("Max 18 paise. ", FR, 8), y + 1 * mm, "Volume 60 crore.")
    y -= 8 * mm

    BLUE = HexColor("#F3F9FD")
    BLUE_LINE = HexColor("#2E75B6")
    NAVY_H = HexColor("#1B4F72")
    HEAD_BG = HexColor("#1B4F72")
    ROW_A = white
    ROW_B = HexColor("#EAF4FB")
    TOTAL_BG = HexColor("#D4E6F4")
    ACCENT = HexColor("#2E75B6")
    rh = 8.4 * mm
    pw = 178 * mm
    px = 16 * mm
    inner_x = px + 5 * mm
    inner_w = 168 * mm
    val_x = inner_x + inner_w - 2 * mm

    def card_shell(py, ph, title, subtitle):
        round_rect(c, px, py, pw, ph, BLUE, BLUE_LINE, r=7)
        c.setFillColor(HEAD_BG)
        c.roundRect(px, py + ph - 18 * mm, pw, 18 * mm, 7, fill=1, stroke=0)
        c.rect(px, py + ph - 18 * mm, pw, 9 * mm, fill=1, stroke=0)
        c.setFillColor(HexColor("#C4161C"))
        c.rect(px, py + 7, 2.2 * mm, ph - 7, fill=1, stroke=0)
        c.setFillColor(white)
        c.setFont(FR, 12)
        c.drawString(px + 7 * mm, py + ph - 8 * mm, title)
        c.setFont(FB, 7.5)
        c.setFillColor(HexColor("#D6EAF8"))
        c.drawString(px + 7 * mm, py + ph - 14.5 * mm, subtitle)

    def draw_header_row(hy):
        c.setFillColor(HexColor("#BDD7EE"))
        c.roundRect(inner_x, hy - rh, inner_w, rh, 2, fill=1, stroke=0)
        c.setFillColor(NAVY_H)
        c.setFont(FR, 8)
        c.drawString(inner_x + 3.5 * mm, hy - 5.8 * mm, "Component")
        c.drawRightString(val_x, hy - 5.8 * mm, "Estimated Cost (INR)")
        return hy - rh

    def draw_rows(hy, rows):
        for i, (lab, val) in enumerate(rows):
            bg = ROW_A if i % 2 == 0 else ROW_B
            c.setFillColor(bg)
            c.rect(inner_x, hy - rh, inner_w, rh, fill=1, stroke=0)
            c.setFillColor(INK)
            c.setFont(FB, 8)
            c.drawString(inner_x + 3.5 * mm, hy - 5.8 * mm, lab)
            c.setFont(FR, 9)
            c.setFillColor(NAVY_H)
            c.drawRightString(val_x, hy - 5.8 * mm, val)
            hy -= rh
        return hy

    note_lines = wrap(
        "Note: SMS costing is one-time (not monthly). Infrastructure costing is monthly. "
        "Combined total is SMS one-time Rs 9–10 Crore plus infra 3-month Rs 54–75 Lakh plus hosting and domain Rs 5,000. DLT Rs 5,000 – 15,000 is separate. "
        "This combined figure is approximate and may change with actual usage and conditions. "
        "This is an approximate price. Discussion with the company is ongoing and the price may be lower — it could be around 12 to 15 paise. "
        "This is the range. Depends on conditions and may increase or decrease. "
        "Company ke saath discussion mein hai. Ye price thoda upar-neeche ho sakta hai, like 12 se 15 paise bhi aa sakta hai. Abhi discussion mein hai.",
        FB, 7, inner_w - 6 * mm,
    )
    note_lh = 3.15 * mm
    note_h = 5 * mm + len(note_lines) * note_lh + 2 * mm
    # header 24mm + 7 table rows + gap + Notes heading + note box + bottom pad
    ph1 = 24 * mm + 7 * rh + 4 * mm + 6 * mm + note_h + 5 * mm
    ph2 = 24 * mm + 5 * rh + 8 * mm
    gap = 3 * mm
    footer_top = 12 * mm
    py1 = y - ph1
    py2 = py1 - gap - ph2
    if py2 < footer_top:
        py2 = footer_top
        py1 = py2 + ph2 + gap
    card_shell(
        py1, ph1,
        "Estimated SMS Cost (India)",
        "",
    )
    sub_y = py1 + ph1 - 14.5 * mm
    c.setFillColor(HexColor("#D6EAF8"))
    c.setFont(FB, 7.5)
    a = "Costing by function  ·  17–18 paise  ·  "
    c.drawString(px + 7 * mm, sub_y, a)
    c.setFont(FR, 8)
    c.setFillColor(white)
    b = "Max 18 paise"
    c.drawString(px + 7 * mm + stringWidth(a, FB, 7.5), sub_y, b)
    c.setFont(FB, 7.5)
    c.setFillColor(HexColor("#D6EAF8"))
    c.drawString(px + 7 * mm + stringWidth(a, FB, 7.5) + stringWidth(b + "  ·  ", FR, 8), sub_y, "·  60 crore messages")
    hy = draw_header_row(py1 + ph1 - 24 * mm)
    hy = draw_rows(hy, [
        ("1.  Message 91", "16 paise / SMS"),
        ("2.  Gupshup", "18 paise / SMS"),
        ("3.  PRP Services", "15 – 18 paise / SMS"),
    ])
    c.setFillColor(HexColor("#FFF3B0"))
    c.rect(inner_x, hy - rh, inner_w, rh, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont(FR, 10)
    c.drawString(inner_x + 3.5 * mm, hy - 5.8 * mm, "60 crore messages  ·  one-time costing  ·  at 17–18 paise")
    c.setFont(FR, 10)
    c.setFillColor(NAVY_H)
    c.drawRightString(val_x, hy - 5.8 * mm, "Rs  9.00 – 10.00 Crore")
    hy -= rh
    hy = draw_rows(hy, [
        ("DLT (TRAI)  —  PE / header / templates", "Rs  5,000 – 15,000  ·  one-time, separate"),
    ])
    c.setFillColor(TOTAL_BG)
    c.rect(inner_x, hy - rh, inner_w, rh, fill=1, stroke=0)
    c.setFillColor(NAVY_H)
    c.setFont(FR, 8.5)
    c.drawString(inner_x + 3.5 * mm, hy - 5.8 * mm, "This is the one-time costing  ·  SMS  ·  not monthly")
    c.drawRightString(val_x, hy - 5.8 * mm, "Rs  9.00 – 10.00 Crore")
    hy -= rh
    c.setFillColor(ROW_B)
    c.rect(inner_x, hy - rh, inner_w, rh, fill=1, stroke=0)
    c.setFillColor(NAVY_H)
    c.setFont(FR, 8)
    c.drawString(inner_x + 3.5 * mm, hy - 5.8 * mm, "+  DLT will be a separate charge of Rs 5,000 – 15,000")
    c.setFont(FR, 9)
    c.drawRightString(val_x, hy - 5.8 * mm, "Rs  5,000 – 15,000")
    hy -= rh + 4 * mm
    c.setFillColor(NAVY_H)
    c.setFont(FR, 9)
    c.drawString(inner_x + 3.5 * mm, hy, "Notes")
    hy -= 5 * mm
    c.setFillColor(HexColor("#FFF8E8"))
    c.roundRect(inner_x, hy - note_h, inner_w, note_h, 2, fill=1, stroke=0)
    c.setStrokeColor(HexColor("#E6D7A8"))
    c.setLineWidth(0.4)
    c.roundRect(inner_x, hy - note_h, inner_w, note_h, 2, fill=0, stroke=1)
    c.setFillColor(MUTED)
    c.setFont(FB, 7)
    ny = hy - 4.2 * mm
    for ln in note_lines:
        c.drawString(inner_x + 3.5 * mm, ny, ln)
        ny -= note_lh

    card_shell(
        py2, ph2,
        "Combined SMS + Infra Costing",
        "SMS one-time  ·  not monthly   +   infra 3-month  ·  54–75 Lakh   +   hosting Rs 5,000",
    )
    hy = draw_header_row(py2 + ph2 - 24 * mm)
    hy = draw_rows(hy, [
        ("SMS  —  one-time costing  ·  not monthly", "Rs  9.00 – 10.00 Crore"),
        ("Infrastructure  —  3-month costing", "Rs  54.00 – 75.00 Lakh"),
        ("Hosting charge and domain purchase", "Rs  5,000"),
    ])
    c.setFillColor(ACCENT)
    c.roundRect(inner_x, hy - rh - 1.2 * mm, inner_w, rh + 1.2 * mm, 3, fill=1, stroke=0)
    c.setFillColor(white)
    c.setFont(FR, 8)
    c.drawString(inner_x + 3.5 * mm, hy - 6 * mm, "Combined total  ·  SMS one-time + infra 3-month + hosting")
    c.setFont(FR, 9)
    c.drawRightString(val_x, hy - 6 * mm, "Rs  9.54 – 10.75 Crore  +  Rs  5,000")


def main():
    c = canvas.Canvas(OUT, pagesize=A4)
    c.setTitle("Samajwadi Party — Budgetary quotation — 1 lakh concurrent users")
    c.setAuthor("Samajwadi Party")
    page_cover(c)
    c.showPage()
    page_flow(c)
    c.showPage()
    page_flow_nodes(c)
    c.showPage()
    page_servers(c)
    c.showPage()
    page_config(c)
    c.showPage()
    page_config_sec(c)
    c.showPage()
    page_money(c)
    c.showPage()
    page_sms(c)
    c.showPage()
    page_dlt(c)
    c.showPage()
    page_sms_cost(c)
    c.save()
    print("Wrote", OUT)


if __name__ == "__main__":
    main()
