// Generates pipefeed-pitch.docx — a multi-level pitch document.
// Run with: node build-pitch.js
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, PageOrientation, LevelFormat,
  TabStopType, TabStopPosition, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageNumber, PageBreak,
} = require("docx");

// ============== DESIGN ==============
const COLORS = {
  black: "0A0A0A",
  text: "1A1A1A",
  muted: "555555",
  faint: "888888",
  border: "DDDDDD",
  accent: "059669",      // emerald-600 (legible on white print)
  accentBg: "ECFDF5",    // emerald-50 (light callout bg)
  warmBg: "FEF3C7",      // amber-50 (highlight bg)
  surface: "F8F8F8",
};

const FONT = "Arial";

// ============== HELPERS ==============
const inches = (n) => Math.round(n * 1440);

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { before: opts.before ?? 60, after: opts.after ?? 120 },
    alignment: opts.align ?? AlignmentType.LEFT,
    ...opts.paragraph,
    children: [
      new TextRun({
        text,
        font: FONT,
        size: opts.size ?? 22,
        color: opts.color ?? COLORS.text,
        bold: opts.bold,
        italics: opts.italic,
      }),
    ],
  });
}

function rich(runs, opts = {}) {
  return new Paragraph({
    spacing: { before: opts.before ?? 60, after: opts.after ?? 120 },
    alignment: opts.align ?? AlignmentType.LEFT,
    ...opts.paragraph,
    children: runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          font: FONT,
          size: r.size ?? 22,
          color: r.color ?? COLORS.text,
          bold: r.bold,
          italics: r.italic,
        }),
    ),
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 180 },
    children: [
      new TextRun({ text, font: FONT, size: 32, bold: true, color: COLORS.black }),
    ],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({ text, font: FONT, size: 26, bold: true, color: COLORS.black }),
    ],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 80 },
    children: [
      new TextRun({ text, font: FONT, size: 22, bold: true, color: COLORS.accent }),
    ],
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, font: FONT, size: 22, color: COLORS.text })],
  });
}

function richBullet(runs) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 60 },
    children: runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          font: FONT,
          size: r.size ?? 22,
          color: r.color ?? COLORS.text,
          bold: r.bold,
          italics: r.italic,
        }),
    ),
  });
}

function calloutBox(text, bg = COLORS.accentBg, color = COLORS.text) {
  // A callout box rendered as a single-cell table — no shading on the paragraph.
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 9360, type: WidthType.DXA },
            shading: { fill: bg, type: ShadingType.CLEAR },
            margins: { top: 160, bottom: 160, left: 200, right: 200 },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 6, color: COLORS.accent },
              bottom: { style: BorderStyle.SINGLE, size: 6, color: COLORS.accent },
              left: { style: BorderStyle.SINGLE, size: 6, color: COLORS.accent },
              right: { style: BorderStyle.SINGLE, size: 6, color: COLORS.accent },
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({ text, font: FONT, size: 22, color, italics: true }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function dataTable(headers, rows) {
  const numCols = headers.length;
  const totalWidth = 9360;
  const colWidths = headers.map((_, i) =>
    i === 0 ? Math.round(totalWidth * 0.45) : Math.round((totalWidth * 0.55) / (numCols - 1)),
  );
  const adjustment = totalWidth - colWidths.reduce((a, b) => a + b, 0);
  colWidths[0] += adjustment;

  const border = { style: BorderStyle.SINGLE, size: 4, color: COLORS.border };
  const borders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h, i) =>
        new TableCell({
          width: { size: colWidths[i], type: WidthType.DXA },
          shading: { fill: COLORS.accent, type: ShadingType.CLEAR },
          borders,
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({ text: h, font: FONT, size: 20, bold: true, color: "FFFFFF" }),
              ],
            }),
          ],
        }),
    ),
  });

  const bodyRows = rows.map(
    (r, ri) =>
      new TableRow({
        children: r.map(
          (cell, i) =>
            new TableCell({
              width: { size: colWidths[i], type: WidthType.DXA },
              shading: ri % 2 === 0 ? undefined : { fill: COLORS.surface, type: ShadingType.CLEAR },
              borders,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 0 },
                  children: [
                    new TextRun({
                      text: String(cell),
                      font: FONT,
                      size: 20,
                      color: COLORS.text,
                    }),
                  ],
                }),
              ],
            }),
        ),
      }),
  );

  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...bodyRows],
  });
}

function spacer(h = 80) {
  return new Paragraph({
    spacing: { before: 0, after: h },
    children: [new TextRun({ text: "", font: FONT, size: 4 })],
  });
}

// ============== DOCUMENT ==============
const doc = new Document({
  creator: "Pipefeed",
  title: "Pipefeed — Pitch Document",
  description: "ELI10 / 1-min / 3-min / detailed + GTM + Callbook strategic value",
  styles: {
    default: { document: { run: { font: FONT, size: 22, color: COLORS.text } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 32, bold: true, color: COLORS.black },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 },
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 26, bold: true, color: COLORS.black },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 },
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 22, bold: true, color: COLORS.accent },
        paragraph: { spacing: { before: 180, after: 80 }, outlineLevel: 2 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [
          {
            level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 240 } } },
          },
        ],
      },
      {
        reference: "numbers",
        levels: [
          {
            level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 240 } } },
          },
        ],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: inches(8.5), height: inches(11) },
          margin: {
            top: inches(0.85), right: inches(1), bottom: inches(0.85), left: inches(1),
          },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({
                  text: "PIPEFEED",
                  font: FONT,
                  size: 16,
                  bold: true,
                  color: COLORS.accent,
                  characterSpacing: 60,
                }),
                new TextRun({ text: "\tPitch document · v1", font: FONT, size: 16, color: COLORS.faint }),
              ],
              tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({
                  text: "Earnings calls → fintech pipeline",
                  font: FONT, size: 16, italics: true, color: COLORS.faint,
                }),
                new TextRun({ text: "\tPage ", font: FONT, size: 16, color: COLORS.faint }),
                new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: COLORS.faint }),
                new TextRun({ text: " of ", font: FONT, size: 16, color: COLORS.faint }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: COLORS.faint }),
              ],
              tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            }),
          ],
        }),
      },
      children: [
        // ============= COVER =============
        spacer(800),
        p("PIPEFEED", {
          bold: true, size: 80, color: COLORS.accent,
          align: AlignmentType.LEFT, before: 0, after: 80,
        }),
        p("Earnings calls → fintech pipeline.", {
          bold: true, size: 36, color: COLORS.black, before: 0, after: 200,
        }),
        rich([
          { text: "A pitch document at multiple altitudes — ", color: COLORS.muted, size: 22 },
          { text: "ELI10", bold: true, color: COLORS.text, size: 22 },
          { text: ", ", color: COLORS.muted, size: 22 },
          { text: "1-minute", bold: true, color: COLORS.text, size: 22 },
          { text: ", ", color: COLORS.muted, size: 22 },
          { text: "3-minute", bold: true, color: COLORS.text, size: 22 },
          { text: ", ", color: COLORS.muted, size: 22 },
          { text: "detailed", bold: true, color: COLORS.text, size: 22 },
          { text: ". Plus a detailed GTM plan and Callbook-specific value analysis.", color: COLORS.muted, size: 22 },
        ], { after: 400 }),

        // Build context strip
        spacer(600),
        rich([
          { text: "BUILT FOR    ", bold: true, color: COLORS.faint, size: 18 },
          { text: "Callbook AI × Lynk Hackathon", color: COLORS.text, size: 22 },
        ], { after: 60 }),
        rich([
          { text: "EVENT DATE   ", bold: true, color: COLORS.faint, size: 18 },
          { text: "April 30, 2026 · Frontier Tower SF", color: COLORS.text, size: 22 },
        ], { after: 60 }),
        rich([
          { text: "STACK        ", bold: true, color: COLORS.faint, size: 18 },
          { text: "Next.js 16 · Claude Opus 4.7 · Vapi · Vercel", color: COLORS.text, size: 22 },
        ], { after: 60 }),
        rich([
          { text: "UNIT COST    ", bold: true, color: COLORS.faint, size: 18 },
          { text: "$0.48 per outbound touch · 400× cheaper than a SDR", color: COLORS.text, size: 22 },
        ], { after: 600 }),

        // Section dividers
        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 1: ELI10 =============
        h1("1 · Explain it like I'm 10"),
        p(
          "Imagine the bosses of every big money company give a phone call once every three months where they tell everyone listening exactly what they're about to spend money on, who they're hiring, and what's giving them a headache. They literally say it out loud. Anyone can listen. But almost nobody who sells stuff to those companies actually does.",
        ),
        p(
          "Pipefeed is a robot that listens to those phone calls for you. It picks out the important sentences (like \"we're spending eighty-five million dollars on collections AI\"), and then writes ten different friendly sales messages — one for each kind of company that should care.",
        ),
        p(
          "Then if you press a button, an even smarter robot picks up an actual phone, calls the right person at that company, and says something like \"Hey, I heard your boss say you're investing eighty-five million dollars on this thing — we make exactly that thing — want to chat for fifteen minutes?\"",
        ),
        calloutBox(
          "The whole thing costs about fifty cents per call. A human salesperson trying to do the same thing would take three hours and cost two hundred dollars.",
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 2: 1-MINUTE PITCH =============
        h1("2 · The 1-minute pitch"),
        rich(
          [
            { text: "Public fintechs leak their entire roadmap on every quarterly earnings call. ", bold: true },
            { text: "CFOs name dollar amounts, hiring plans, vendor evaluations, and operational pain — on the record, every 90 days. Most GTM teams ignore them." },
          ],
        ),
        p(
          "Pipefeed mines them. Paste any earnings call transcript: in 30 seconds, Claude Opus 4.7 extracts 5–8 verbatim buying signals and generates ten personalized outbound messages — one tailored to each fintech vendor archetype (payments, fraud, AI collections, identity, lending ops, treasury, capital markets, RevOps, and more). Each message quotes the executive directly.",
        ),
        p(
          "Then with one click, Vapi places a real outbound voice call. The AI agent references the exact CFO quote in the first 30 seconds, books a 15-minute meeting, and hangs up.",
        ),
        rich(
          [
            { text: "Cost per touch: ", color: COLORS.muted },
            { text: "$0.48", bold: true, color: COLORS.accent },
            { text: " — versus ", color: COLORS.muted },
            { text: "$200+", bold: true, color: COLORS.accent },
            { text: " for a human SDR doing the same research and call. ", color: COLORS.muted },
            { text: "Built tonight at Frontier Tower for the Callbook AI × Lynk Hackathon.", italic: true, color: COLORS.muted },
          ],
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 3: 3-MINUTE PITCH =============
        h1("3 · The 3-minute pitch"),

        h3("The problem"),
        p(
          "Fintech outbound is broken. Cold email reply rates are below 2%. SDR research takes 2-3 hours per qualified account, costs $200+ per personalized touchpoint, and still uses stale signals: funding rounds, job titles, generic firmographics. Meanwhile, the highest-signal data — explicit budget commitments, hiring sprees, named vendor RFPs — is broadcast publicly on quarterly earnings calls. Every single CFO names what they're going to spend money on. Almost nobody listens.",
        ),

        h3("The insight"),
        p(
          "Public earnings calls are a 400+ per year, structured, public, voice-data firehose. Last quarter alone, Northstream Pay's CEO Mara Levin said on the record:",
        ),
        calloutBox(
          "\"we are investing $85 million in our risk and collections technology stack, with a particular focus on what we call borrower understanding.\"",
        ),
        p(
          "That single quote should have generated 10 outbound emails to Northstream that day, from 10 different fintech infrastructure vendors. It didn't.",
        ),

        h3("The product"),
        p("Three steps:"),
        richBullet([
          { text: "MINE — ", bold: true, color: COLORS.accent },
          { text: "Paste any earnings call transcript. Claude Opus 4.7 reads it, extracts 5-8 verbatim quotes as buying signals — budget, hiring, pain, expansion, partnerships — each scored for urgency." },
        ]),
        richBullet([
          { text: "PERSONALIZE — ", bold: true, color: COLORS.accent },
          { text: "For each of 10 fintech vendor archetypes, generate a tailored email + voicemail + call script that quotes the executive directly." },
        ]),
        richBullet([
          { text: "CALL LIVE — ", bold: true, color: COLORS.accent },
          { text: "One click. Vapi dials the prospect with an AI agent who references the exact CFO quote and books a meeting. ElevenLabs voice, sub-500ms turn-taking, fully automated." },
        ]),

        h3("The economics"),
        p(
          "$0.14 per Claude analysis (with prompt caching). $0.34 per 60-second Vapi call. $0.48 per outbound touch — versus $200+ for a manual SDR. 400× cost advantage.",
        ),
        p(
          "At 1,000 calls/month: $500 in spend → 40 connections (4% rate) → 6 booked meetings (15%) → 2.4 qualified opportunities (40%) → ~1.5 closed deals (60%) at $100K ARR = $150K ARR/quarter. LTV/CAC > 100:1, payback < 2 weeks.",
        ),

        h3("The market"),
        p(
          "Fintech infrastructure vendors with active outbound teams: ~50 companies in our beachhead ICP (Callbook, Sardine, Persona, Modern Treasury, Marqeta, Plaid). Each runs 10-20 SDRs paying ~$300/seat/month for outbound tooling. That's a $30M ARR opportunity in fintech infra alone, $300M+ across all B2B SaaS targeting public-company buyers, $1B+ with CRM workflow and multi-source signal expansion.",
        ),

        h3("Built tonight"),
        p(
          "Next.js 16, Claude Opus 4.7 with adaptive thinking and structured outputs, Vapi for outbound voice (ElevenLabs voice + Deepgram transcription + GPT-4o-mini for low-latency turn-taking), deployed on Vercel. Working demo: paste a transcript, watch the analysis stream in 30 seconds, click \"Call live\" to ring a phone. The judges' phone, ideally.",
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 4: DETAILED PITCH =============
        h1("4 · The detailed pitch"),

        h2("4.1 · The fintech outbound math today"),
        p(
          "B2B fintech SaaS sells via outbound. The job of a Sales Development Representative (SDR) is to research target accounts, find a hook, draft personalized messaging, and place calls or emails. The current state of the art is dismal:",
        ),
        bullet("Average SDR loaded cost: $80–$100 per hour."),
        bullet("Time to research one quality account: 2-3 hours."),
        bullet("Cost per truly personalized outbound touch: $200+."),
        bullet("Cold email reply rate, fintech: 1.7% (industry benchmark, 2025)."),
        bullet("Cold call connect rate: 3-5% if dialing manually; 0.5-1% with auto-dialers."),
        bullet("SDR ramp time to productivity: 4-6 months."),
        bullet("SDR turnover: 30-40% annually."),
        p(
          "The result: most fintech vendors hire 10-20 SDRs each, spend $1.5M-$3M per year on the function, and book a single-digit number of meetings per SDR per week. The unit economics are abysmal — but everybody does it because the alternatives (paid ads, content marketing, partnerships) take longer to compound.",
        ),

        h2("4.2 · Why earnings calls are the right data source"),
        p("Public companies file 10-Ks and 10-Qs and host earnings calls every 90 days. Three properties make these calls the highest-signal-density GTM data source available:"),
        richBullet([
          { text: "Recency — ", bold: true },
          { text: "Earnings calls happen within 6 weeks of quarter-end. Whatever the CFO says, it's current. By contrast, LinkedIn job titles are stale by 6 months; news coverage misses 80% of internal initiatives." },
        ]),
        richBullet([
          { text: "Specificity — ", bold: true },
          { text: "CFOs name dollar amounts and timelines. \"We're investing $85M\" is a buying signal. \"We're growing\" is not. Earnings calls are the single venue where companies are legally compelled to be specific." },
        ]),
        richBullet([
          { text: "Public + free — ", bold: true },
          { text: "All earnings call transcripts are public. Aggregators like Seeking Alpha, Motley Fool, and SEC EDGAR publish them within hours of the call ending. Zero data acquisition cost." },
        ]),

        h2("4.3 · Architecture"),
        p("Pipefeed has a small surface area. Three components:"),
        richBullet([
          { text: "Analyzer — ", bold: true, color: COLORS.accent },
          { text: "Next.js API route. Streams Claude Opus 4.7 with adaptive thinking and structured JSON outputs. System prompt is 2.5K tokens (cached). Transcript input ~3K tokens. Output ~5K tokens (10 vendor archetypes × ~500 tokens each + 7 signals × ~200 tokens). Returns structured JSON to the client via SSE for progressive UI updates." },
        ]),
        richBullet([
          { text: "Voice agent — ", bold: true, color: COLORS.accent },
          { text: "Single POST to Vapi /call. Inline assistant config: ElevenLabs Sarah voice (Turbo v2.5), Deepgram nova-2 transcription, GPT-4o-mini for turn-taking. System prompt embeds the source CFO quote and 3 talking points generated by Claude." },
        ]),
        richBullet([
          { text: "Frontend — ", bold: true, color: COLORS.accent },
          { text: "Single-page Next.js app. Dark fintech-styled UI. SSE consumer that streams analysis progress. Lead cards with email / voicemail / call-pitch tabs. Modal for outbound call placement." },
        ]),

        h2("4.4 · Tech stack and why"),
        dataTable(
          ["Layer", "Choice", "Why this not the alternative"],
          [
            ["Web framework", "Next.js 16 (App Router, Turbopack)", "First-class streaming for SSE, Vercel deploy, no auth needed for hackathon scope."],
            ["Language model", "Claude Opus 4.7 (adaptive thinking)", "Best long-context reasoning + strict JSON schema enforcement. GPT-4 less reliable on schema."],
            ["Output mode", "structured outputs + prompt caching", "Schema-guaranteed JSON; system prompt cached saves ~30% on repeat analyses."],
            ["Voice agent", "Vapi (ElevenLabs + Deepgram + GPT-4o-mini)", "One HTTP call replaces ~2 weeks of Twilio + STT + TTS + LLM plumbing."],
            ["Hosting", "Vercel (Fluid Compute)", "60s function duration, SSE streaming works natively, deploy in 30s."],
            ["Styling", "Tailwind v4", "Fast iteration, zero CSS to maintain."],
          ],
        ),
        spacer(120),

        h2("4.5 · Sample buying signals (from Northstream Pay Q1 FY2026)"),
        dataTable(
          ["Signal", "Quote (verbatim)", "Implied vendor"],
          [
            ["Budget", "\"investing $85M in risk + collections tech\"", "AI for collections"],
            ["Hiring", "\"47 ML engineers + risk analysts in Q1\"", "Risk infrastructure"],
            ["Pain point", "\"4.2% false positive rate, evaluating fraud vendors\"", "Fraud decisioning"],
            ["Pain point", "\"Plaid covers 60%, piloting alt-data, decision in Q3\"", "Data connectivity"],
            ["Partnership", "\"$1.2B incremental Walmart GMV next 12 mo.\"", "Payments rails"],
            ["Expansion", "\"Launching UK Q3, Mexico Q4\"", "International compliance"],
          ],
        ),
        spacer(120),
        p(
          "These six signals from a single 8-minute call generated 10 distinct outbound campaigns to 10 different fintech vendors — each quoting the actual executive verbatim.",
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 5: GTM STRATEGY =============
        h1("5 · Go-to-market plan"),
        p(
          "Pipefeed's GTM is recursive: we use Pipefeed to sell Pipefeed. The first 100 outbound touches we place will be to fintech infrastructure VPs of Sales whose own CFOs we've analyzed.",
        ),

        h2("5.1 · Phase 1: Hand-picked design partners"),
        rich([
          { text: "Months 1-2.    ", bold: true, color: COLORS.accent, size: 18 },
          { text: "5-10 fintech infra vendors. Specifically: ", color: COLORS.muted },
          { text: "Callbook (collections AI), Sardine (fraud), Persona (identity), Modern Treasury (treasury), Plaid (data), Marqeta (issuing)", bold: true },
          { text: ". Pitch: free 30-day design partner program with 1,000 outbound touches included. Goal: validate conversion rate at 4% connect / 15% meeting / 25% close.", color: COLORS.muted },
        ]),
        p("Success metric: 3 design partners signed, $50K combined ARR commits."),

        h2("5.2 · Phase 2: Self-serve launch"),
        rich([
          { text: "Months 3-4.    ", bold: true, color: COLORS.accent, size: 18 },
          { text: "Public launch. Pricing: $300/SDR/month, includes 200 calls/month. Auto-ingest from Seeking Alpha + IR feeds — calls land in queue automatically within hours of close. CRM sync (Salesforce, HubSpot) — generated leads land in pipeline with source attribution. Compliance layer (TCPA, FDCPA, state-level rules).", color: COLORS.muted },
        ]),
        p("Success metric: 20 paying customers, $60K MRR."),

        h2("5.3 · Phase 3: Multi-source signal"),
        rich([
          { text: "Quarter 2.    ", bold: true, color: COLORS.accent, size: 18 },
          { text: "Beyond earnings calls: job postings (Greenhouse, Lever feeds), product launches (changelog scrapers), exec movements (LinkedIn deltas), 10-K and 10-Q filings, conference appearances. Same engine, more triggers. The same Claude prompt structure works on any structured text source — we just add ingestion.", color: COLORS.muted },
        ]),

        h2("5.4 · Phase 4: Adjacent verticals"),
        rich([
          { text: "Quarter 3+.   ", bold: true, color: COLORS.accent, size: 18 },
          { text: "Beyond fintech: enterprise SaaS (Workday, Snowflake), healthcare IT (Epic, athenahealth), devtools (HashiCorp, Datadog) — any B2B SaaS targeting public-company buyers. The vendor archetype taxonomy expands; the engine doesn't change.", color: COLORS.muted },
        ]),

        h2("5.5 · Phase 5: Outbound trigger platform"),
        rich([
          { text: "Year 2.       ", bold: true, color: COLORS.accent, size: 18 },
          { text: "Become the de facto outbound trigger system. Ship the API: any GTM tool (Outreach, Salesloft, Gong) can subscribe to Pipefeed's signal stream and pipe triggers into their workflows. Pipefeed monetizes via per-trigger pricing.", color: COLORS.muted },
        ]),

        h2("5.6 · The GTM advantage"),
        p(
          "Most GTM tooling startups die because they have to fight Outreach, Apollo, ZoomInfo on feature parity. Pipefeed doesn't compete with those — it complements them. Outreach orchestrates sequences; we generate the trigger that initiates the sequence. Apollo provides contact data; we provide the buying-signal-paired-with-contact. ZoomInfo sells firmographics; we sell intent.",
        ),
        p(
          "Distribution path: integrate-with rather than replace. Pipefeed ships Outreach + Salesloft + HubSpot connectors in Phase 2. Co-sell with their reps once we're certified.",
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 6: VALUE TO CALLBOOK =============
        h1("6 · Value to Callbook (direct + strategic)"),
        p(
          "Callbook AI is at $1M ARR in 8 months, bootstrapped, building voice AI for lenders to understand borrowers. Pipefeed creates value for Callbook on three dimensions:",
        ),

        h2("6.1 · Direct GTM utility — Callbook uses Pipefeed for its own outbound"),
        p(
          "Callbook's ICP is consumer lenders, BNPL platforms, and neobanks with active collections operations. Most of those companies are public or report under structured filings. Their CFOs explicitly name when they're investing in collections technology — exactly Callbook's wedge.",
        ),
        p("Pipefeed surfaces, for free:"),
        bullet("Every lender mentioning a collections AI investment (immediate ICP)."),
        bullet("Every CFO admitting cost-to-collect pain (clear pain hook)."),
        bullet("Every company hiring risk and ML engineers at scale (signals Callbook readiness)."),
        bullet("Every fintech expanding internationally (Callbook's UK/EU expansion play)."),
        rich([
          { text: "Modeled impact at Callbook scale: ", color: COLORS.muted },
          { text: "if Pipefeed produces even 10% of Callbook's annual outbound pipeline, and Callbook's average deal is $50K-$200K ARR, that's $500K-$2M in incremental ARR per year — at a Pipefeed cost of ~$6,000 (1,000 calls/month × 12 × $0.50). ", bold: true },
          { text: "ROI > 100×.", italic: true, color: COLORS.accent, bold: true },
        ]),

        h2("6.2 · Product extension — Callbook + Pipefeed = a single voice intelligence platform"),
        p(
          "Callbook's existing product is voice AI for borrower conversations (incoming). Pipefeed is voice AI for vendor conversations (outgoing). Both share core technology: Claude-driven structured extraction, Vapi-orchestrated voice, and conversation-as-pipeline-trigger logic.",
        ),
        p(
          "The integrated product positioning becomes: \"Callbook is the voice AI platform for the entire lending lifecycle — from borrower acquisition (Pipefeed) through underwriting, servicing, and collections (existing Callbook).\" Doubles addressable market. Same sales motion. Same buyer (VP Risk + VP Sales).",
        ),

        h2("6.3 · Defensive — if Callbook doesn't move, a competitor will"),
        p(
          "Pipefeed-style data mining is the new outbound moat. The thesis (CFO speech → vendor pipeline) is obvious in hindsight. Once one fintech infrastructure vendor proves it works, the rest will copy or acquire. Callbook can either:",
        ),
        richBullet([
          { text: "Build it ", bold: true },
          { text: "(2-3 engineers for 6-8 weeks, given we've shipped the prototype tonight)." },
        ]),
        richBullet([
          { text: "Acquire/integrate Pipefeed ", bold: true },
          { text: "(immediate, brings the full system + a working brand)." },
        ]),
        richBullet([
          { text: "Wait ", bold: true },
          { text: "(and watch Sardine or Persona ship it first; competitive disadvantage by Q3)." },
        ]),

        h2("6.4 · Why this is naturally a Callbook acquisition target"),
        bullet("Same founder DNA: voice AI, fintech-specific, conversation → action."),
        bullet("Same investor pattern: bootstrapped to revenue before Series A; no need for venture pressure."),
        bullet("Same buyer at portfolio companies: VP Risk Operations and VP Sales."),
        bullet("Same compliance posture: TCPA / FDCPA / FDIC alignment is non-negotiable for both."),
        bullet("Same contact graph: Callbook customers ARE Pipefeed customers."),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 7: HOW PIPEFEED DISRUPTS GTM =============
        h1("7 · How Pipefeed disrupts GTM"),

        h2("7.1 · The old model: linear-cost SDR labor"),
        p(
          "For 30 years, B2B SaaS outbound has been priced on human labor. Hire SDRs, train them for 4 months, watch 35% churn, repeat. Scale = headcount. Quality of personalization = effort × time. This model worked when the cost of finding and qualifying a lead was high and labor was cheap. Both have flipped.",
        ),

        h2("7.2 · The new model: signal-cost outbound"),
        p(
          "When AI extracts the buying signal from public data and another AI places the call, the marginal cost of one outbound touch goes from $200+ to $0.50. That's a 400× reduction. It also breaks the headcount-quality tradeoff — every outbound message gets the same hyper-personalized quality regardless of volume.",
        ),
        p(
          "This isn't a faster horse. It's the moment cars showed up. The teams that adopt it can do 10× the outbound at 1/10 the cost, and the resulting unit economics let them go upmarket aggressively (lower CAC = ability to spend more on customer success and retention).",
        ),

        h2("7.3 · Who loses"),
        bullet("Outreach, Salesloft, Apollo (orchestration without signal)."),
        bullet("ZoomInfo, Cognism, Clearbit (firmographic data without intent)."),
        bullet("LinkedIn Sales Navigator (the firmographic graph)."),
        bullet("Outsourced SDR shops (Memory, Belkins, Cience)."),
        bullet("In-house SDR teams that don't adopt signal-driven outbound."),

        h2("7.4 · Who wins"),
        bullet("Domain-specialized vendors targeting public-company buyers (Callbook, Sardine, Persona, Modern Treasury)."),
        bullet("Voice AI platforms (Vapi, Bland, Retell) that ride the demand wave."),
        bullet("LLM providers (Anthropic, OpenAI) that handle the analysis layer."),
        bullet("Outbound trigger platforms (Pipefeed) that own the signal-to-call layer."),

        h2("7.5 · Time horizon"),
        p(
          "12-24 months before signal-driven AI outbound becomes table stakes. The first movers will define the category. By Q4 2027, every B2B SaaS sales team will be running some version of this — the question is whose stack they run it on.",
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 8: COSTS / UNIT ECONOMICS =============
        h1("8 · Costs and unit economics"),

        h2("8.1 · Per-touch breakdown"),
        dataTable(
          ["Component", "Cost", "Notes"],
          [
            ["Claude Opus 4.7 analysis", "$0.14", "system prompt cached · ~3K input + ~5K output tokens"],
            ["Vapi platform fee", "$0.05", "$0.05/min, 1-min average call"],
            ["ElevenLabs voice (Turbo v2.5)", "$0.27", "Sarah voice, ~150 words / 60s"],
            ["Deepgram nova-2 transcription", "$0.004", "$0.0043/min, real-time STT"],
            ["GPT-4o-mini turn-taking", "$0.001", "~500 input + 800 output tokens"],
            ["Twilio US outbound voice", "$0.013", "$0.013/min for US-to-US"],
            ["TOTAL per outbound touch", "$0.48", "including all subcomponents"],
          ],
        ),
        spacer(120),

        h2("8.2 · Comparison to manual SDR"),
        dataTable(
          ["Metric", "Pipefeed", "Manual SDR"],
          [
            ["Time per personalized outbound", "60 seconds", "2-3 hours"],
            ["Cost per personalized outbound", "$0.48", "$200+"],
            ["Quality variance across volume", "zero", "high (fatigue, rookies)"],
            ["Ramp time to productivity", "instant", "4-6 months"],
            ["Annual turnover", "n/a", "30-40%"],
            ["Cost advantage", "—", "≈ 400× cheaper"],
          ],
        ),
        spacer(120),

        h2("8.3 · Demo costs"),
        p("For the Callbook hackathon judges, here's the explicit cost to run the live demo:"),
        bullet("1 analysis (Northstream sample): $0.14"),
        bullet("1 outbound call to a judge's number, 60 seconds: $0.34"),
        bullet("Total per demo: $0.48"),
        bullet("10 dry runs in the days leading up: ~$5"),
        bullet("Stage demo (judges call): $0.50"),
        rich([
          { text: "Total preparation + stage demo cost: ", color: COLORS.muted },
          { text: "$5–6", bold: true, color: COLORS.accent },
          { text: ". Trivial.", color: COLORS.muted },
        ]),

        h2("8.4 · Cost at scale"),
        p("If 100 customers run 1,000 calls/month each (100,000 calls/month total):"),
        bullet("Pipefeed monthly compute spend: 100,000 × $0.48 = $48,000"),
        bullet("Pipefeed monthly revenue at $300/seat × 1,500 seats: $450,000"),
        bullet("Gross margin: ~89%."),
        bullet("Customer payback: 1.6 months on average sales cycle."),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= SECTION 9: FAQ =============
        h1("9 · Likely judge questions"),

        h3("Q: How is this different from Apollo, ZoomInfo, or Outreach?"),
        p(
          "Those tools sell firmographic data (Apollo, ZoomInfo) or sequence orchestration (Outreach, Salesloft). They don't generate the signal that initiates outbound. Pipefeed generates the signal. Apollo + Pipefeed is a pair, not a competition. Long-term, Pipefeed integrates with Apollo as a signal source.",
        ),

        h3("Q: Won't every voice agent platform copy this?"),
        p(
          "The voice agent layer is commoditized — Vapi, Retell, Bland all work. The defensible layer is the signal extraction quality, the vendor archetype taxonomy, and the data ingestion infrastructure. Building the system is 6 weeks. Building the brand and the data flywheel is 18 months. Pipefeed is racing to that data flywheel.",
        ),

        h3("Q: Compliance / TCPA / FDCPA?"),
        p(
          "Phase 2 ships a compliance layer: state-level calling-window enforcement, do-not-call list integration, automatic opt-out handling, FDCPA-compliant disclosure scripts (\"This is an automated message from...\"). The voice agent's system prompt enforces these rules at runtime. We treat compliance as a feature, not a footnote.",
        ),

        h3("Q: What if Anthropic or Vapi changes pricing?"),
        p(
          "Pipefeed is provider-agnostic by design. The analyzer can swap to OpenAI or Gemini with a single config change. The voice layer can swap to Retell or Bland. Margin compresses but doesn't disappear; we'd raise SDR seat pricing by ~$20/month if both upstreams doubled. We're not pricing-locked-in to either.",
        ),

        h3("Q: Why fintech first?"),
        p(
          "Three reasons: (1) Fintech infrastructure vendors have the highest-density public-buyer ICP (most of their customers are public). (2) The Callbook hackathon is fintech-themed — judges are exactly the right buyer. (3) Fintech earnings calls are signal-rich (CFOs love quoting basis points and exact dollar amounts). Adjacent verticals (devtools, healthcare) are expansion plays once we've nailed fintech.",
        ),

        h3("Q: Path to $10M ARR?"),
        p(
          "100 customers × 30 SDRs each × $300/seat/month = $9M ARR. Get to 100 customers in 18 months: 5 design partners (Month 2), 20 self-serve (Month 4), 50 (Q3), 100 (Q4 of Year 2). Reasonable trajectory given the unit economics and the breadth of the ICP.",
        ),

        h3("Q: What's the moat?"),
        p(
          "Three layers. (1) Vendor archetype taxonomy + outbound message templates — proprietary product knowledge built up across customers. (2) The signal extraction quality (Claude prompt + JSON schema), which compounds with every customer's call data. (3) The data ingestion infrastructure (earnings calls + 10-Ks + job feeds + product launches all unified). Single-source competitors can't keep up.",
        ),

        new Paragraph({ children: [new PageBreak()] }),

        // ============= APPENDIX =============
        h1("Appendix · Quick reference"),
        h2("Stack URLs"),
        bullet("Local app: http://localhost:3000"),
        bullet("Local dashboard: http://localhost:3000/dashboard"),
        bullet("Health endpoint: http://localhost:3000/api/health"),
        bullet("Anthropic console: https://console.anthropic.com"),
        bullet("Vapi dashboard: https://dashboard.vapi.ai"),

        h2("Demo flow on stage"),
        bullet("1. Open the app. Click the Northstream Pay (BNPL) sample chip."),
        bullet("2. Click \"Run analysis\" — 30 seconds of streaming progress."),
        bullet("3. Show the 7 buying signals, especially the $85M Mara Levin quote."),
        bullet("4. Scroll to the AI for collections lead (Callbook is the named example)."),
        bullet("5. Click \"Call live.\" Enter a judge's phone number."),
        bullet("6. Phone rings. AI Mira opens with the exact CFO quote. Mic drop."),

        h2("Built tonight"),
        rich([
          { text: "Frontier Tower SF · April 30, 2026 · 4 hours of build time. ", color: COLORS.muted },
          { text: "Earnings calls → fintech pipeline.", italic: true, color: COLORS.accent, bold: true },
        ]),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync("pipefeed-pitch.docx", buffer);
  console.log("Wrote pipefeed-pitch.docx (" + buffer.length + " bytes)");
});
