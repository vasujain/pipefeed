// Pipefeed pitch deck — generates pipefeed-deck-<provider>.pptx
// Run with: node build.js [callbook|vapi]   (default: callbook)
//
// Two variants exist because we run on whichever voice provider has working
// credentials at demo time. Callbook is primary (this is their hackathon).
// Vapi is the fallback if Callbook creds don't land in time.
const PROVIDER = (process.argv[2] || "callbook").toLowerCase();
if (PROVIDER !== "callbook" && PROVIDER !== "vapi") {
  console.error(`Unknown provider "${PROVIDER}". Use callbook or vapi.`);
  process.exit(1);
}

const PROVIDER_COPY = {
  callbook: {
    label: "CALLBOOK",
    nameMixed: "Callbook AI",
    nameLower: "Callbook",
    callLiveBody:
      "One click. AI agent dials via Callbook AI, references the exact CFO quote in the first 30 seconds, books a 15-min meeting. Variable-driven assistants, sub-1s turn-taking.",
    archStationLabel: "CALLBOOK",
    archStationBody: "Variable-driven\nassistant + webhook",
    stackRail:
      "Next.js 16  ·  TypeScript  ·  Tailwind v4  ·  Anthropic SDK  ·  Callbook AI  ·  Vercel",
    whyKey: "Callbook AI",
    whyVal: "host-platform integration, end-to-end call + transcript + stats",
    costCardLabel: "CALLBOOK — PER 60-SECOND CALL",
    costRows: [
      { l: "Voice + LLM bundled", v: "$0.27" },
      { l: "Callbook platform fee", v: "$0.05" },
      { l: "Telephony", v: "$0.02" },
    ],
    roadmapBody:
      "Callbook call transcripts → LLM scoring → CRM. Close the loop on which signals convert.",
    closingStack: "NEXT.JS 16   ·   CLAUDE OPUS 4.7   ·   CALLBOOK AI   ·   TYPESCRIPT",
    closingLooking:
      "Looking for: design-partner fintechs · deeper Callbook integration · feedback",
    fileName: "pipefeed-deck-callbook.pptx",
  },
  vapi: {
    label: "VAPI",
    nameMixed: "Vapi",
    nameLower: "Vapi",
    callLiveBody:
      "One click. AI agent dials via Vapi, references the exact CFO quote in the first 30 seconds, books a 15-min meeting. ElevenLabs voice, sub-500ms turn-taking.",
    archStationLabel: "VAPI",
    archStationBody: "ElevenLabs voice +\nDeepgram + GPT-4o-mini",
    stackRail:
      "Next.js 16  ·  TypeScript  ·  Tailwind v4  ·  Anthropic SDK  ·  Vapi  ·  Vercel",
    whyKey: "Vapi + ElevenLabs",
    whyVal: "sub-500ms turn-taking, lifelike voice",
    costCardLabel: "VAPI — PER 60-SECOND CALL",
    costRows: [
      { l: "ElevenLabs voice", v: "$0.27" },
      { l: "Vapi platform fee", v: "$0.05" },
      { l: "Twilio + Deepgram + LLM", v: "$0.02" },
    ],
    roadmapBody:
      "Vapi call transcripts → LLM scoring → CRM. Close the loop on which signals convert.",
    closingStack: "NEXT.JS 16   ·   CLAUDE OPUS 4.7   ·   VAPI   ·   TYPESCRIPT",
    closingLooking:
      "Looking for: design-partner fintechs · Callbook collaboration · feedback",
    fileName: "pipefeed-deck-vapi.pptx",
  },
}[PROVIDER];

const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const {
  FaPhoneAlt,
  FaSearchDollar,
  FaPaperPlane,
  FaChartLine,
  FaGlobeAmericas,
  FaRocket,
  FaQuoteLeft,
} = require("react-icons/fa");

// ============== DESIGN SYSTEM ==============
const COLORS = {
  bg: "0A0A0A",          // near-black, dominant
  surface: "161616",     // card surface
  border: "2A2A2A",      // borders
  text: "F5F5F5",        // primary text
  muted: "A3A3A3",       // secondary text
  faint: "5A5A5A",       // tertiary
  accent: "34D399",      // emerald — sharp accent
  accentDim: "10B981",   // deeper emerald
  amber: "FBBF24",       // warm accent for highlights/warnings
  rose: "F87171",        // for problem stats
};

const FONT_HEADER = "Arial Black";
const FONT_BODY = "Calibri";
const FONT_MONO = "Consolas";

// ============== ICON HELPERS ==============
function svgIcon(IconComponent, color, size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) }),
  );
}
async function iconPng(IconComponent, color = "#34D399", size = 256) {
  const svg = svgIcon(IconComponent, color, size);
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

// ============== SLIDE HELPERS ==============
function darkBg(slide) {
  slide.background = { color: COLORS.bg };
}

// Vertical accent bar, used as a section marker (not an under-title underline)
function accentBar(slide, x, y, h = 0.4) {
  slide.addShape("rect", {
    x, y, w: 0.06, h,
    fill: { color: COLORS.accent },
    line: { color: COLORS.accent, width: 0 },
  });
}

// Tiny mono uppercase label in emerald (mirrors the product UI)
function eyebrow(slide, text, x, y) {
  slide.addText(text, {
    x, y, w: 8, h: 0.3,
    fontFace: FONT_MONO,
    fontSize: 10,
    color: COLORS.accent,
    charSpacing: 4,
    bold: true,
    margin: 0,
  });
}

function pageNumber(slide, n, total) {
  slide.addText(`${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, {
    x: 8.7, y: 5.2, w: 0.95, h: 0.3,
    fontFace: FONT_MONO,
    fontSize: 9,
    color: COLORS.faint,
    align: "right",
    margin: 0,
  });
}

function footerBar(slide) {
  slide.addText("PIPEFEED   ·   EARNINGS CALLS → FINTECH PIPELINE", {
    x: 0.5, y: 5.2, w: 8.5, h: 0.3,
    fontFace: FONT_MONO,
    fontSize: 9,
    color: COLORS.faint,
    charSpacing: 3,
    margin: 0,
  });
}

// ============== MAIN ==============
async function build() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "Pipefeed";
  pres.title = "Pipefeed — Earnings calls → fintech pipeline";
  pres.company = "Built for Callbook AI × Lynk Hackathon, Apr 30 2026";

  const TOTAL = 10;

  // Pre-render icons
  const ICN_MINE = await iconPng(FaSearchDollar, "#34D399", 256);
  const ICN_SEND = await iconPng(FaPaperPlane, "#34D399", 256);
  const ICN_PHONE = await iconPng(FaPhoneAlt, "#34D399", 256);
  const ICN_CHART = await iconPng(FaChartLine, "#34D399", 256);
  const ICN_GLOBE = await iconPng(FaGlobeAmericas, "#34D399", 256);
  const ICN_ROCKET = await iconPng(FaRocket, "#34D399", 256);
  const ICN_QUOTE = await iconPng(FaQuoteLeft, "#34D399", 256);

  // ---------- 1. COVER ----------
  {
    const s = pres.addSlide();
    darkBg(s);

    // Subtle grid feel via faint emerald dot top-left
    s.addShape("ellipse", {
      x: 0.5, y: 0.5, w: 0.18, h: 0.18,
      fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
    });
    s.addText("PIPEFEED", {
      x: 0.78, y: 0.46, w: 5, h: 0.3,
      fontFace: FONT_MONO, fontSize: 11, color: COLORS.text,
      charSpacing: 6, bold: true, margin: 0,
    });

    // Eyebrow
    s.addText("CALLBOOK AI × LYNK HACKATHON · APRIL 30, 2026", {
      x: 0.5, y: 1.6, w: 9, h: 0.3,
      fontFace: FONT_MONO, fontSize: 11, color: COLORS.accent,
      charSpacing: 4, bold: true, margin: 0,
    });

    // Mega title — reduced to 44pt so it fits in 3 visible lines
    s.addText([
      { text: "Every CFO leaks their budget.", options: { color: COLORS.text, breakLine: true } },
      { text: "We turn it into pipeline.", options: { color: COLORS.accent } },
    ], {
      x: 0.5, y: 2.0, w: 9, h: 2.7,
      fontFace: FONT_HEADER,
      fontSize: 44,
      bold: true,
      valign: "top",
      margin: 0,
      paraSpaceAfter: 6,
    });

    // Bottom strip
    s.addText("PIPEFEED · BUILT TONIGHT AT FRONTIER TOWER SF", {
      x: 0.5, y: 5.2, w: 9, h: 0.3,
      fontFace: FONT_MONO, fontSize: 9, color: COLORS.faint,
      charSpacing: 3, margin: 0,
    });
  }

  // ---------- 2. PROBLEM ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "01 · THE PROBLEM", 0.7, 0.5);

    s.addText("Fintech outbound is broken.", {
      x: 0.5, y: 0.95, w: 9, h: 0.9,
      fontFace: FONT_HEADER, fontSize: 40, bold: true,
      color: COLORS.text, margin: 0,
    });

    // Three stat cards
    const cards = [
      { stat: "<2%", label: "REPLY RATE",
        body: "Templated cold outbound gets ignored. The signals SDRs use — funding rounds, job titles — are stale by the time they hit the inbox." },
      { stat: "2–3h", label: "PER ACCOUNT",
        body: "An SDR researching one fintech account + drafting one touch costs ~$200 in loaded labor. Doesn't scale." },
      { stat: "$0", label: "OF EARNINGS DATA",
        body: "The most actionable budget + pain signals are spoken on the record every quarter. Almost nobody mines them." },
    ];

    const cardW = 2.85, cardH = 2.6, cardY = 2.05, gap = 0.225;
    cards.forEach((c, i) => {
      const x = 0.5 + i * (cardW + gap);
      // Card body
      s.addShape("rect", {
        x, y: cardY, w: cardW, h: cardH,
        fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 0.5 },
      });
      // Big stat number — reduced to 40pt so it fits in one line
      s.addText(c.stat, {
        x: x + 0.25, y: cardY + 0.25, w: cardW - 0.5, h: 0.8,
        fontFace: FONT_HEADER, fontSize: 40, bold: true,
        color: i === 2 ? COLORS.amber : COLORS.rose,
        margin: 0, valign: "top",
      });
      // Label
      s.addText(c.label, {
        x: x + 0.25, y: cardY + 1.10, w: cardW - 0.5, h: 0.3,
        fontFace: FONT_MONO, fontSize: 10, charSpacing: 3, bold: true,
        color: COLORS.muted, margin: 0,
      });
      // Body
      s.addText(c.body, {
        x: x + 0.25, y: cardY + 1.50, w: cardW - 0.5, h: cardH - 1.65,
        fontFace: FONT_BODY, fontSize: 11.5, color: COLORS.text,
        valign: "top", margin: 0, paraSpaceAfter: 4,
      });
    });

    s.addText("The data exists. The market just isn't listening.", {
      x: 0.5, y: 4.78, w: 9, h: 0.4,
      fontFace: FONT_BODY, fontSize: 14, italic: true,
      color: COLORS.accent, margin: 0,
    });

    footerBar(s);
    pageNumber(s, 2, TOTAL);
  }

  // ---------- 3. INSIGHT ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "02 · THE INSIGHT", 0.7, 0.5);

    s.addText([
      { text: "Public CFOs name the budget.", options: { color: COLORS.text, breakLine: true } },
      { text: "Out loud.", options: { color: COLORS.accent } },
    ], {
      x: 0.5, y: 0.95, w: 9, h: 1.4,
      fontFace: FONT_HEADER, fontSize: 36, bold: true, margin: 0,
    });

    // Quote card — the centerpiece
    s.addShape("rect", {
      x: 0.5, y: 2.55, w: 6.2, h: 2.3,
      fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 0.5 },
    });
    // Vertical emerald accent on the left of the quote
    s.addShape("rect", {
      x: 0.5, y: 2.55, w: 0.06, h: 2.3,
      fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
    });
    // Quote icon
    s.addImage({
      data: ICN_QUOTE, x: 0.75, y: 2.70, w: 0.3, h: 0.3,
    });
    // Quote text (italic)
    s.addText('"we are investing $85 million in our risk and collections technology stack, with a particular focus on what we call borrower understanding."', {
      x: 0.78, y: 3.05, w: 5.85, h: 1.1,
      fontFace: FONT_BODY, fontSize: 17, italic: true, color: COLORS.text,
      valign: "top", margin: 0, paraSpaceAfter: 4,
    });
    // Attribution
    s.addText("— Mara Levin, CEO · Northstream Pay (NSPY) · Q1 FY2026 earnings call", {
      x: 0.78, y: 4.30, w: 5.85, h: 0.4,
      fontFace: FONT_MONO, fontSize: 10, color: COLORS.muted, margin: 0,
    });

    // Right column: the math
    const rx = 7.0;
    s.addText("400+", {
      x: rx, y: 2.55, w: 2.5, h: 0.7,
      fontFace: FONT_HEADER, fontSize: 40, bold: true, color: COLORS.accent,
      margin: 0, valign: "top",
    });
    s.addText("PUBLIC FINTECH EARNINGS\nCALLS PER YEAR", {
      x: rx, y: 3.10, w: 2.5, h: 0.6,
      fontFace: FONT_MONO, fontSize: 9, charSpacing: 2, bold: true,
      color: COLORS.muted, margin: 0,
    });

    s.addText("Each one names:\nbudget · hiring plans · pain points · vendor RFPs", {
      x: rx, y: 3.90, w: 2.5, h: 1.0,
      fontFace: FONT_BODY, fontSize: 11, color: COLORS.text, margin: 0,
    });

    s.addText("The highest-signal GTM data source nobody's mining.", {
      x: 0.5, y: 4.95, w: 9, h: 0.3,
      fontFace: FONT_BODY, fontSize: 13, italic: true, color: COLORS.accent, margin: 0,
    });

    footerBar(s);
    pageNumber(s, 3, TOTAL);
  }

  // ---------- 4. SOLUTION (3 STEPS) ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "03 · PIPEFEED", 0.7, 0.5);

    s.addText("Mine. Personalize. Call.", {
      x: 0.5, y: 0.95, w: 9, h: 0.9,
      fontFace: FONT_HEADER, fontSize: 40, bold: true, color: COLORS.text, margin: 0,
    });

    const steps = [
      {
        n: "01",
        icon: ICN_MINE,
        title: "MINE THE CALL",
        body: "Paste any earnings call. Claude Opus 4.7 extracts 5–8 verbatim quotes as buying signals — budget, hiring, pain, expansion, partnerships — each scored for urgency.",
        time: "~30 SEC",
      },
      {
        n: "02",
        icon: ICN_SEND,
        title: "PERSONALIZE",
        body: "For 10 fintech vendor archetypes — payments, fraud, data, identity, AI collections, treasury and more — generate a tailored email + voicemail + call script quoting the exec.",
        time: "~30 SEC",
      },
      {
        n: "03",
        icon: ICN_PHONE,
        title: "CALL LIVE",
        body: PROVIDER_COPY.callLiveBody,
        time: "ON DEMAND",
      },
    ];

    const cardW = 2.85, cardH = 3.4, cardY = 1.85, gap = 0.225;
    steps.forEach((step, i) => {
      const x = 0.5 + i * (cardW + gap);
      // Card
      s.addShape("rect", {
        x, y: cardY, w: cardW, h: cardH,
        fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 0.5 },
      });
      // Step number (mono, faint)
      s.addText(step.n, {
        x: x + 0.25, y: cardY + 0.25, w: 1, h: 0.3,
        fontFace: FONT_MONO, fontSize: 11, color: COLORS.faint,
        bold: true, charSpacing: 3, margin: 0,
      });
      // Icon
      s.addImage({
        data: step.icon, x: x + 0.25, y: cardY + 0.6, w: 0.55, h: 0.55,
      });
      // Title
      s.addText(step.title, {
        x: x + 0.25, y: cardY + 1.3, w: cardW - 0.5, h: 0.4,
        fontFace: FONT_MONO, fontSize: 13, charSpacing: 3, bold: true,
        color: COLORS.accent, margin: 0,
      });
      // Body — h reduced from 1.4 to 1.05 to avoid colliding with time tag
      s.addText(step.body, {
        x: x + 0.25, y: cardY + 1.75, w: cardW - 0.5, h: 1.05,
        fontFace: FONT_BODY, fontSize: 11, color: COLORS.text,
        valign: "top", margin: 0, paraSpaceAfter: 4,
      });
      // Footer time tag
      s.addText(step.time, {
        x: x + 0.25, y: cardY + cardH - 0.45, w: cardW - 0.5, h: 0.3,
        fontFace: FONT_MONO, fontSize: 10, charSpacing: 3, bold: true,
        color: COLORS.muted, margin: 0,
      });
    });

    footerBar(s);
    pageNumber(s, 4, TOTAL);
  }

  // ---------- 5. ARCHITECTURE ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "04 · ARCHITECTURE", 0.7, 0.5);

    s.addText("How a transcript becomes a phone call.", {
      x: 0.5, y: 0.95, w: 9, h: 0.9,
      fontFace: FONT_HEADER, fontSize: 30, bold: true, color: COLORS.text, margin: 0,
    });

    // Pipeline boxes — 5 stations
    const stations = [
      { label: "TRANSCRIPT", body: "Pasted or\npre-loaded sample", time: "0s" },
      { label: "CLAUDE OPUS 4.7", body: "Adaptive thinking +\nstructured outputs", time: "30s" },
      { label: "STRUCTURED JSON", body: "7 signals · 10 leads\n· verbatim quotes", time: "31s" },
      { label: PROVIDER_COPY.archStationLabel, body: PROVIDER_COPY.archStationBody, time: "32s" },
      { label: "PHONE RINGS", body: "AI agent quotes\nthe CFO directly", time: "60s+" },
    ];
    const boxW = 1.65, boxH = 1.55, gap = 0.10, py = 1.95;
    const totalW = stations.length * boxW + (stations.length - 1) * gap;
    const startX = (10 - totalW) / 2;

    stations.forEach((st, i) => {
      const x = startX + i * (boxW + gap);
      // Box
      s.addShape("rect", {
        x, y: py, w: boxW, h: boxH,
        fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 0.5 },
      });
      // Top accent line
      s.addShape("rect", {
        x, y: py, w: boxW, h: 0.04,
        fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
      });
      // Label
      s.addText(st.label, {
        x: x + 0.15, y: py + 0.18, w: boxW - 0.3, h: 0.3,
        fontFace: FONT_MONO, fontSize: 9, bold: true, charSpacing: 2,
        color: COLORS.accent, margin: 0,
      });
      // Body
      s.addText(st.body, {
        x: x + 0.15, y: py + 0.55, w: boxW - 0.3, h: 0.7,
        fontFace: FONT_BODY, fontSize: 10, color: COLORS.text, margin: 0, valign: "top",
      });
      // Time
      s.addText(st.time, {
        x: x + 0.15, y: py + boxH - 0.4, w: boxW - 0.3, h: 0.3,
        fontFace: FONT_MONO, fontSize: 9, color: COLORS.muted, margin: 0,
      });
      // Arrow between boxes
      if (i < stations.length - 1) {
        s.addShape("rect", {
          x: x + boxW + 0.005, y: py + boxH / 2 - 0.01, w: gap - 0.01, h: 0.02,
          fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
        });
      }
    });

    // Tech stack rail at the bottom — moved up + shortened
    s.addText("STACK", {
      x: 0.5, y: 3.7, w: 1, h: 0.3,
      fontFace: FONT_MONO, fontSize: 10, bold: true, charSpacing: 3,
      color: COLORS.muted, margin: 0,
    });
    s.addText(PROVIDER_COPY.stackRail, {
      x: 1.3, y: 3.7, w: 8.2, h: 0.3,
      fontFace: FONT_MONO, fontSize: 10.5, color: COLORS.text, margin: 0,
    });

    // Why-this-stack callouts — moved up
    const whys = [
      { k: "Opus 4.7", v: "best long-context reasoning + strict JSON schema" },
      { k: "SSE streaming", v: "no Vercel timeout, progressive UI updates" },
      { k: PROVIDER_COPY.whyKey, v: PROVIDER_COPY.whyVal },
    ];
    whys.forEach((w, i) => {
      const wy = 4.10 + i * 0.30;
      s.addShape("ellipse", {
        x: 0.55, y: wy + 0.08, w: 0.08, h: 0.08,
        fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
      });
      s.addText([
        { text: w.k + " — ", options: { color: COLORS.accent, bold: true } },
        { text: w.v, options: { color: COLORS.muted } },
      ], {
        x: 0.75, y: wy, w: 8.5, h: 0.3,
        fontFace: FONT_BODY, fontSize: 11, margin: 0,
      });
    });

    footerBar(s);
    pageNumber(s, 5, TOTAL);
  }

  // ---------- 6. UNIT ECONOMICS ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "05 · UNIT ECONOMICS", 0.7, 0.5);

    s.addText([
      { text: "$0.50 ", options: { color: COLORS.accent } },
      { text: "per earnings call → live call.", options: { color: COLORS.text } },
    ], {
      x: 0.5, y: 0.95, w: 9, h: 0.9,
      fontFace: FONT_HEADER, fontSize: 32, bold: true, margin: 0,
    });

    // Left card: Claude analysis cost
    const lx = 0.5, ly = 2.0, lw = 4.4, lh = 2.55;
    s.addShape("rect", {
      x: lx, y: ly, w: lw, h: lh,
      fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 0.5 },
    });
    s.addText("CLAUDE OPUS 4.7 — PER ANALYSIS", {
      x: lx + 0.25, y: ly + 0.2, w: lw - 0.5, h: 0.3,
      fontFace: FONT_MONO, fontSize: 10, bold: true, charSpacing: 3,
      color: COLORS.accent, margin: 0,
    });
    s.addText("$0.14", {
      x: lx + 0.25, y: ly + 0.55, w: lw - 0.5, h: 0.6,
      fontFace: FONT_HEADER, fontSize: 36, bold: true, color: COLORS.text, margin: 0,
    });

    const claudeRows = [
      { l: "System prompt (cached)", v: "$0.001" },
      { l: "Transcript · ~3K input tok", v: "$0.015" },
      { l: "Analysis output · ~5K tok", v: "$0.125" },
    ];
    claudeRows.forEach((row, i) => {
      const ry = ly + 1.20 + i * 0.30;
      s.addText(row.l, {
        x: lx + 0.25, y: ry, w: lw - 1.4, h: 0.3,
        fontFace: FONT_BODY, fontSize: 11, color: COLORS.muted, margin: 0,
      });
      s.addText(row.v, {
        x: lx + lw - 1.3, y: ry, w: 1.05, h: 0.3,
        fontFace: FONT_MONO, fontSize: 12, color: COLORS.text,
        align: "right", margin: 0,
      });
    });
    s.addText("Prompt caching saves ~30% on repeat calls", {
      x: lx + 0.25, y: ly + 2.15, w: lw - 0.5, h: 0.3,
      fontFace: FONT_BODY, fontSize: 10, italic: true, color: COLORS.muted, margin: 0,
    });

    // Right card: Vapi 60s call cost
    const rx = 5.1, rw = 4.4, rh = 2.55;
    s.addShape("rect", {
      x: rx, y: ly, w: rw, h: rh,
      fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 0.5 },
    });
    s.addText(PROVIDER_COPY.costCardLabel, {
      x: rx + 0.25, y: ly + 0.2, w: rw - 0.5, h: 0.3,
      fontFace: FONT_MONO, fontSize: 10, bold: true, charSpacing: 3,
      color: COLORS.accent, margin: 0,
    });
    s.addText("$0.34", {
      x: rx + 0.25, y: ly + 0.55, w: rw - 0.5, h: 0.6,
      fontFace: FONT_HEADER, fontSize: 36, bold: true, color: COLORS.text, margin: 0,
    });

    const callRows = PROVIDER_COPY.costRows;
    callRows.forEach((row, i) => {
      const ry = ly + 1.20 + i * 0.30;
      s.addText(row.l, {
        x: rx + 0.25, y: ry, w: rw - 1.4, h: 0.3,
        fontFace: FONT_BODY, fontSize: 11, color: COLORS.muted, margin: 0,
      });
      s.addText(row.v, {
        x: rx + rw - 1.3, y: ry, w: 1.05, h: 0.3,
        fontFace: FONT_MONO, fontSize: 12, color: COLORS.text,
        align: "right", margin: 0,
      });
    });
    s.addText("Pay-as-you-go · no minimum · scales linearly", {
      x: rx + 0.25, y: ly + 2.15, w: rw - 0.5, h: 0.3,
      fontFace: FONT_BODY, fontSize: 10, italic: true, color: COLORS.muted, margin: 0,
    });

    // Bottom totals strip — sized to fit cleanly between cards and footer
    s.addShape("rect", {
      x: 0.5, y: 4.65, w: 9, h: 0.45,
      fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
    });
    s.addText("$0.48 PER OUTBOUND TOUCH   ·   400×+ CHEAPER THAN A SDR   ·   PAYBACK IN UNDER 2 WEEKS", {
      x: 0.5, y: 4.65, w: 9, h: 0.45,
      fontFace: FONT_MONO, fontSize: 12, bold: true, charSpacing: 2,
      color: COLORS.bg, align: "center", valign: "middle", margin: 0,
    });

    footerBar(s);
    pageNumber(s, 6, TOTAL);
  }

  // ---------- 7. GTM MATH ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "06 · ROI AT SCALE", 0.7, 0.5);

    s.addText([
      { text: "$500 in.  ", options: { color: COLORS.text } },
      { text: "$150K ARR out. Per quarter.", options: { color: COLORS.accent } },
    ], {
      x: 0.5, y: 0.95, w: 9, h: 0.7,
      fontFace: FONT_HEADER, fontSize: 26, bold: true, margin: 0,
    });

    // Funnel — full-width rows, color progression instead of width narrowing.
    // The big-number column already shows the funnel collapse; narrowing rows
    // just makes labels wrap. Full-width is more readable.
    const stages = [
      { label: "1,000 CALLS PLACED",        sub: "$500 total spend",          big: "1,000",  bigUnit: "calls",     hl: false },
      { label: "CONNECTED · 4%",            sub: "industry baseline",         big: "40",     bigUnit: "live convos", hl: false },
      { label: "BOOKED MEETINGS · 15%",     sub: "of connections",            big: "6",      bigUnit: "meetings",  hl: false },
      { label: "PIPELINE CREATED · 40%",    sub: "of meetings",               big: "2.4",    bigUnit: "qualified opps", hl: false },
      { label: "CLOSED-WON · 60% × $100K ARR", sub: "advancing to revenue",   big: "$150K",  bigUnit: "ARR / qtr", hl: true  },
    ];

    let fy = 1.85;
    const rowH = 0.52, rowGap = 0.08;
    stages.forEach((st) => {
      const fillColor = st.hl ? COLORS.accent : COLORS.surface;
      const labelColor = st.hl ? COLORS.bg : COLORS.text;
      const subColor = st.hl ? COLORS.bg : COLORS.muted;
      const bigColor = st.hl ? COLORS.bg : COLORS.accent;
      const unitColor = st.hl ? COLORS.bg : COLORS.muted;

      // Row background — full width
      s.addShape("rect", {
        x: 0.5, y: fy, w: 9.0, h: rowH,
        fill: { color: fillColor }, line: { color: COLORS.border, width: 0.5 },
      });
      // Left vertical accent (only on non-highlight rows, since highlight is solid emerald)
      if (!st.hl) {
        s.addShape("rect", {
          x: 0.5, y: fy, w: 0.06, h: rowH,
          fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
        });
      }
      // Label
      s.addText(st.label, {
        x: 0.78, y: fy + 0.07, w: 5.5, h: 0.25,
        fontFace: FONT_MONO, fontSize: 11, bold: true, charSpacing: 2,
        color: labelColor, margin: 0, valign: "top",
      });
      // Sub
      s.addText(st.sub, {
        x: 0.78, y: fy + 0.30, w: 5.5, h: 0.22,
        fontFace: FONT_BODY, fontSize: 10, italic: true,
        color: subColor, margin: 0, valign: "top",
      });
      // Big number (right side)
      s.addText(st.big, {
        x: 6.5, y: fy + 0.06, w: 2.0, h: 0.30,
        fontFace: FONT_HEADER, fontSize: 22, bold: true,
        color: bigColor, align: "right", margin: 0, valign: "top",
      });
      // Unit
      s.addText(st.bigUnit, {
        x: 6.5, y: fy + 0.34, w: 2.0, h: 0.18,
        fontFace: FONT_MONO, fontSize: 9, charSpacing: 2,
        color: unitColor, align: "right", margin: 0, valign: "top",
      });
      fy += rowH + rowGap;
    });

    s.addText("LTV/CAC > 100:1   ·   payback < 2 weeks   ·   margin scales with conversion, not headcount", {
      x: 0.5, y: 4.92, w: 9, h: 0.28,
      fontFace: FONT_MONO, fontSize: 10, color: COLORS.accent, charSpacing: 2,
      bold: true, align: "center", margin: 0,
    });

    footerBar(s);
    pageNumber(s, 7, TOTAL);
  }

  // ---------- 6. MARKET ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "07 · MARKET", 0.7, 0.5);

    s.addText("Beachhead now. Wedge into B2B SaaS later.", {
      x: 0.5, y: 0.95, w: 9, h: 0.9,
      fontFace: FONT_HEADER, fontSize: 30, bold: true, color: COLORS.text, margin: 0,
    });

    // Left: ICP details
    s.addImage({ data: ICN_GLOBE, x: 0.5, y: 2.0, w: 0.5, h: 0.5 });
    s.addText("BEACHHEAD ICP", {
      x: 1.1, y: 2.05, w: 4, h: 0.3,
      fontFace: FONT_MONO, fontSize: 11, bold: true, charSpacing: 3,
      color: COLORS.accent, margin: 0,
    });
    s.addText("Fintech infrastructure vendors selling to lenders, BNPL, neobanks", {
      x: 1.1, y: 2.40, w: 3.7, h: 0.5,
      fontFace: FONT_BODY, fontSize: 13, color: COLORS.text, margin: 0, valign: "top",
    });
    s.addText([
      { text: "Examples: ", options: { color: COLORS.muted, italic: true } },
      { text: "Callbook, Sardine, Persona, Modern Treasury, Marqeta, Plaid", options: { color: COLORS.text } },
    ], {
      x: 0.5, y: 3.10, w: 4.5, h: 0.5,
      fontFace: FONT_BODY, fontSize: 12, margin: 0, valign: "top",
    });
    s.addText([
      { text: "~50 ", options: { color: COLORS.accent, bold: true } },
      { text: "core vendors  ·  ", options: { color: COLORS.muted } },
      { text: "10–20 ", options: { color: COLORS.accent, bold: true } },
      { text: "SDRs each", options: { color: COLORS.muted } },
    ], {
      x: 0.5, y: 3.60, w: 4.5, h: 0.4,
      fontFace: FONT_MONO, fontSize: 12, margin: 0,
    });

    // Right: TAM stats
    const rx = 5.5;
    s.addImage({ data: ICN_CHART, x: rx, y: 2.0, w: 0.5, h: 0.5 });
    s.addText("MARKET SIZE", {
      x: rx + 0.6, y: 2.05, w: 4, h: 0.3,
      fontFace: FONT_MONO, fontSize: 11, bold: true, charSpacing: 3,
      color: COLORS.accent, margin: 0,
    });

    const tam = [
      { v: "$30M", l: "ARR — fintech infra outbound (today)" },
      { v: "$300M", l: "ARR — all B2B SaaS public-buyer outbound" },
      { v: "$1B+", l: "with CRM workflow + multi-source signal" },
    ];
    tam.forEach((row, i) => {
      const y = 2.5 + i * 0.65;
      s.addText(row.v, {
        x: rx, y, w: 1.5, h: 0.45,
        fontFace: FONT_HEADER, fontSize: 22, bold: true, color: COLORS.accent,
        margin: 0, valign: "top",
      });
      s.addText(row.l, {
        x: rx + 1.55, y: y + 0.07, w: 3.0, h: 0.5,
        fontFace: FONT_BODY, fontSize: 11, color: COLORS.muted,
        margin: 0, valign: "top",
      });
    });

    s.addText("Every public earnings call is a fresh trigger every 90 days. The flywheel runs without us doing anything.", {
      x: 0.5, y: 4.85, w: 9, h: 0.4,
      fontFace: FONT_BODY, fontSize: 12, italic: true, color: COLORS.accent, margin: 0,
    });

    footerBar(s);
    pageNumber(s, 8, TOTAL);
  }

  // ---------- 9. ROADMAP ----------
  {
    const s = pres.addSlide();
    darkBg(s);
    accentBar(s, 0.5, 0.46);
    eyebrow(s, "08 · ROADMAP", 0.7, 0.5);

    s.addText("After the hackathon.", {
      x: 0.5, y: 0.95, w: 9, h: 0.9,
      fontFace: FONT_HEADER, fontSize: 36, bold: true, color: COLORS.text, margin: 0,
    });

    // Two-column roadmap
    const items = [
      { phase: "NEXT 2 WEEKS",     title: "Auto-ingest from earnings",
        body: "Seeking Alpha + IR feeds → calls landed in queue automatically within hours of close." },
      { phase: "MONTH 1",          title: "CRM integration",
        body: "Salesforce + HubSpot two-way sync. Generated leads land directly in pipeline with source attribution." },
      { phase: "MONTH 2",          title: "Outcome tracking",
        body: PROVIDER_COPY.roadmapBody },
      { phase: "QUARTER",          title: "Compliance layer",
        body: "TCPA + FDCPA + state-level calling rules. Voice agent self-redirects on do-not-call signals." },
      { phase: "Q2",               title: "Multi-source signal",
        body: "Beyond earnings — job postings, product launches, exec movements. Same engine, more triggers." },
      { phase: "Q3",               title: "International",
        body: "EU + UK + APAC fintech earnings calls. Localized voice agents." },
    ];

    const cardW = 4.4, cardH = 0.95, gap = 0.13, startY = 1.85;
    items.forEach((it, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 0.5 + col * (cardW + gap);
      const y = startY + row * (cardH + gap);
      // Vertical accent bar
      s.addShape("rect", {
        x, y, w: 0.06, h: cardH,
        fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
      });
      // Phase tag
      s.addText(it.phase, {
        x: x + 0.20, y: y + 0.06, w: 1.6, h: 0.22,
        fontFace: FONT_MONO, fontSize: 9, charSpacing: 3, bold: true,
        color: COLORS.muted, margin: 0,
      });
      // Title
      s.addText(it.title, {
        x: x + 0.20, y: y + 0.27, w: cardW - 0.30, h: 0.30,
        fontFace: FONT_HEADER, fontSize: 13, bold: true, color: COLORS.text, margin: 0,
      });
      // Body
      s.addText(it.body, {
        x: x + 0.20, y: y + 0.57, w: cardW - 0.30, h: 0.38,
        fontFace: FONT_BODY, fontSize: 10, color: COLORS.muted, margin: 0,
      });
    });

    footerBar(s);
    pageNumber(s, 9, TOTAL);
  }

  // ---------- 10. CLOSING ----------
  {
    const s = pres.addSlide();
    darkBg(s);

    // Big mark in center top
    s.addShape("ellipse", {
      x: 4.7, y: 0.7, w: 0.6, h: 0.6,
      fill: { color: COLORS.accent }, line: { color: COLORS.accent, width: 0 },
    });
    s.addText("P", {
      x: 4.7, y: 0.7, w: 0.6, h: 0.6,
      fontFace: FONT_HEADER, fontSize: 28, bold: true, color: COLORS.bg,
      align: "center", valign: "middle", margin: 0,
    });

    s.addText("PIPEFEED", {
      x: 0, y: 1.5, w: 10, h: 0.5,
      fontFace: FONT_MONO, fontSize: 16, bold: true,
      color: COLORS.text, charSpacing: 8, align: "center", margin: 0,
    });

    s.addText("Earnings calls → fintech pipeline.", {
      x: 0, y: 2.2, w: 10, h: 0.7,
      fontFace: FONT_HEADER, fontSize: 36, bold: true,
      color: COLORS.accent, align: "center", margin: 0,
    });

    s.addText("Built tonight at Frontier Tower SF.", {
      x: 0, y: 3.05, w: 10, h: 0.4,
      fontFace: FONT_BODY, fontSize: 16, italic: true,
      color: COLORS.muted, align: "center", margin: 0,
    });

    // Stack callout
    s.addText(PROVIDER_COPY.closingStack, {
      x: 0, y: 4.2, w: 10, h: 0.3,
      fontFace: FONT_MONO, fontSize: 11, charSpacing: 4, bold: true,
      color: COLORS.muted, align: "center", margin: 0,
    });

    s.addText(PROVIDER_COPY.closingLooking, {
      x: 0, y: 4.6, w: 10, h: 0.3,
      fontFace: FONT_BODY, fontSize: 12,
      color: COLORS.muted, align: "center", italic: true, margin: 0,
    });

    s.addText("THANK YOU.", {
      x: 0, y: 5.05, w: 10, h: 0.3,
      fontFace: FONT_MONO, fontSize: 12, bold: true, charSpacing: 6,
      color: COLORS.accent, align: "center", margin: 0,
    });
  }

  await pres.writeFile({ fileName: PROVIDER_COPY.fileName });
  console.log(`Wrote ${PROVIDER_COPY.fileName}`);
}

build().catch((e) => { console.error(e); process.exit(1); });
