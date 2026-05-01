import type { Analysis } from "./types";

/**
 * Canned analyses used when ANTHROPIC_API_KEY is not configured OR when
 * PIPEFEED_ANALYZE_DEMO=1 is set explicitly. Lets the UI be demoed end-to-end
 * without spending Anthropic credits or waiting for the model to think.
 *
 * Each mock is keyed to one of the three sample transcripts in lib/samples.ts.
 * `pickMockFor(transcript)` matches the right mock by sniffing for the company
 * name; falls back to Northstream Pay if the transcript is unrecognized
 * (e.g. arbitrary user-pasted text).
 */
export const MOCK_NORTHSTREAM: Analysis = {
  company: {
    name: "Northstream Pay, Inc.",
    ticker: "NSPY",
    period: "Q1 FY2026",
    industry: "BNPL / Consumer Lending",
  },
  summary:
    "Northstream is doubling down on AI-driven collections and risk infrastructure while scaling internationally — signaling broad fintech vendor demand across collections, fraud, data, and compliance.",
  signals: [
    {
      type: "budget",
      quote:
        "we are investing $85 million in our risk and collections technology stack, with a particular focus on what we call borrower understanding",
      speaker: "Mara Levin",
      speaker_title: "CEO",
      insight:
        "Explicit, board-approved spend committed for FY2026 on collections + risk tech. This is the single most actionable signal on the call — a vendor budget actively being deployed right now.",
      urgency: "high",
    },
    {
      type: "hiring",
      quote:
        "We hired 47 ML engineers and risk analysts in Q1 alone, and we are targeting 120 hires across risk and collections by year-end",
      speaker: "Daniel Choi",
      speaker_title: "COO and CFO",
      insight:
        "Aggressive risk team buildout means tooling decisions are being made now. Vendors that integrate fast and have technical depth will land in this window.",
      urgency: "high",
    },
    {
      type: "pain_point",
      quote:
        "our false positive rate is still around 4.2%, meaning legitimate borrowers are getting blocked at checkout. We are actively evaluating new fraud decisioning vendors to bring that number down",
      speaker: "Daniel Choi",
      speaker_title: "COO and CFO",
      insight:
        "Active fraud RFP in progress. 4.2% FPR on a $7.4B GMV book is meaningful revenue leakage — fraud vendors with low-FPR claims should reach out this week.",
      urgency: "high",
    },
    {
      type: "partnership",
      quote:
        "we are now the exclusive BNPL provider at checkout for purchases above $200, which adds an estimated $1.2 billion in incremental GMV over the next 12 months",
      speaker: "Daniel Choi",
      speaker_title: "COO and CFO",
      insight:
        "Walmart launch creates a step-change in transaction volume. Payments rails, fraud, and ops vendors should map their pitch to handling this Walmart-specific load.",
      urgency: "medium",
    },
    {
      type: "expansion",
      quote:
        "we are launching in the United Kingdom in Q3 and Mexico in Q4. We will likely look at regional partners who understand local repayment culture",
      speaker: "Mara Levin",
      speaker_title: "CEO",
      insight:
        "International rollout creates urgent demand for regional KYC/KYB, localized collections, and cross-border payments providers. UK/Mexico-focused vendors have a 6-month window.",
      urgency: "medium",
    },
    {
      type: "pain_point",
      quote:
        "We're ingesting cash flow data from Plaid for about 60% of our applicants, but the remaining 40% — typically thin-file or recently immigrated — are where we lose the most to false declines. We're piloting two alternative data providers this quarter and expect to make a vendor decision by Q3",
      speaker: "Daniel Choi",
      speaker_title: "COO and CFO",
      insight:
        "Active alternative-data RFP with a Q3 decision date. Vendors covering thin-file / immigrant populations need to be in the pilot pool now.",
      urgency: "high",
    },
    {
      type: "product",
      quote:
        "Our voice and conversation AI stack is in-house, but we work with several vendors on the borrower data enrichment side",
      speaker: "Mara Levin",
      speaker_title: "CEO",
      insight:
        "Buy-vs-build philosophy is clear: voice AI internal, data enrichment external. Borrower-context vendors have a clear sell — voice infrastructure vendors do not.",
      urgency: "low",
    },
  ],
  leads: [
    {
      vendor_archetype: "AI for collections",
      vendor_examples: "Callbook, Cresta, Salient",
      prospect_role: "VP of Risk Operations",
      hook: "Mara Levin named $85M committed budget for collections AI — this is your literal ICP, decision happening now.",
      email: {
        subject: "Re: your $85M collections AI budget",
        body: 'Mara — caught the Q1 call. You said you\'re investing "$85 million in our risk and collections technology stack" with a focus on borrower understanding.\n\nCallbook is doing exactly that for lenders at your scale — 67% self-cure within 4 hours is right in our wheelhouse, and we\'ve already done the UK + Mexico work.\n\n15 min next week to show you what\'s working at our top-3 lender? I\'ll bring the borrower-context demo.',
      },
      voicemail_script:
        "Hi, this is Mira from Callbook. I just heard Mara mention the $85M collections AI investment on Q1. We're doing exactly that — borrower-understanding for lenders at your scale. Would love 15 minutes. Shoot me a text back.",
      call_pitch: [
        "$85M committed budget = decision happens this quarter, not next",
        "67% self-cure window is exactly what Callbook delivers — same playbook",
        "We already operate in UK + Mexico, your Q3/Q4 launches",
      ],
      source_quote:
        "we are investing $85 million in our risk and collections technology stack, with a particular focus on what we call borrower understanding",
    },
    {
      vendor_archetype: "Fraud & risk decisioning",
      vendor_examples: "Sardine, Sift, Alloy",
      prospect_role: "Head of Fraud / Chief Risk Officer",
      hook: "4.2% false positive rate on $7.4B GMV = real revenue leakage; active RFP in progress.",
      email: {
        subject: "Cutting your 4.2% FPR — done it before",
        body: 'Daniel — saw your "we are actively evaluating new fraud decisioning vendors" comment on Q1. 4.2% FPR on $7.4B GMV is real money walking away.\n\nWe brought a peer BNPL from 5.1% to 1.8% in 90 days without raising approval thresholds.\n\nWorth a 15-min look before you finalize the RFP shortlist?',
      },
      voicemail_script:
        "Hi Daniel, this is Mira from Sardine. Heard your fraud-vendor evaluation note on Q1 — we just took a similar BNPL from 5.1 percent FPR down to 1.8. Twenty-second case study; 15 minutes if it lands. I'll text you the deck.",
      call_pitch: [
        "Same 4.2% FPR problem solved at a peer BNPL — case study ready",
        "Walmart launch + your $1.2B incremental GMV will spike fraud attempts; we benchmark",
        "We can be in your shortlist by next Tuesday",
      ],
      source_quote:
        "our false positive rate is still around 4.2%, meaning legitimate borrowers are getting blocked at checkout. We are actively evaluating new fraud decisioning vendors to bring that number down",
    },
    {
      vendor_archetype: "Data connectivity & open banking",
      vendor_examples: "Plaid, MX, Finicity",
      prospect_role: "VP of Underwriting",
      hook: "Northstream uses Plaid for 60% of applicants but loses the thin-file / immigrant 40% — Q3 alt-data vendor decision pending.",
      email: {
        subject: "Closing your 40% thin-file gap before Q3",
        body: 'Daniel — you mentioned losing your largest segment of false declines on the "thin-file or recently immigrated" 40% your Plaid coverage misses, with a Q3 vendor decision.\n\nMX has the deepest coverage on exactly that segment — we just got a peer BNPL from 60% to 88% cash-flow coverage with no approval-rate hit.\n\n15 min to walk through the data?',
      },
      voicemail_script:
        "Hey Daniel, Mira from MX. Caught your thin-file coverage comment on Q1 — we close exactly that gap. We'd love to be one of the two vendors in your Q3 pilot. I'll send the data.",
      call_pitch: [
        "60→88% coverage at a peer BNPL, no approval-rate degradation",
        "Native immigrant + thin-file specialty — your gap segment",
        "Pilot can start next week; ready to be in your Q3 finalist set",
      ],
      source_quote:
        "We're ingesting cash flow data from Plaid for about 60% of our applicants, but the remaining 40% — typically thin-file or recently immigrated — are where we lose the most to false declines",
    },
    {
      vendor_archetype: "Identity & compliance",
      vendor_examples: "Persona, Socure, Sumsub",
      prospect_role: "Head of Compliance",
      hook: "11 new state debt-collection regs + UK/Mexico expansion = compliance team can't scale linearly with hires.",
      email: {
        subject: "11 state regs + UK + Mexico = your headcount math breaks",
        body: 'Mara mentioned "new state-level regulations on debt collection that came online in 11 states this year" plus UK Q3 + Mexico Q4. Linear compliance hiring won\'t keep up.\n\nPersona\'s orchestration layer lets you flex coverage per geography without re-platforming your KYC stack.\n\nWorth a 15-min walkthrough before the UK launch locks in?',
      },
      voicemail_script:
        "Hi, this is Mira from Persona. With 11 new state regs plus UK and Mexico coming, your compliance footprint is about to triple. We help lenders avoid hiring linearly to keep up. Quick demo? I'll text the link.",
      call_pitch: [
        "11 state-level rule changes + 2 international rollouts in 9 months",
        "Persona's orchestration cuts per-geography compliance integration time 70%",
        "We've done the UK + Mexico path before — playbook is ready",
      ],
      source_quote:
        "we are launching in the United Kingdom in Q3 and Mexico in Q4. We will likely look at regional partners who understand local repayment culture",
    },
    {
      vendor_archetype: "Payments infrastructure",
      vendor_examples: "Stripe, Adyen, Checkout.com",
      prospect_role: "VP of Payments",
      hook: "$1.2B incremental Walmart GMV in 12 months = payments rails decision is non-trivial.",
      email: {
        subject: "Walmart's $1.2B — what will your rails look like?",
        body: 'Mara called out the Walmart exclusivity on >$200 baskets — "$1.2 billion in incremental GMV over the next 12 months." That changes your payments-rails math.\n\nAdyen routes Walmart-scale BNPL traffic for two of your peers — same authorization SLA you need at checkout.\n\n15 min to map this out before peak ramp?',
      },
      voicemail_script:
        "Hey, Mira from Adyen. The Walmart $1.2B incremental GMV is going to stress your current rails. We route similar BNPL volume for two of your peers. Want to compare notes? I'll text you.",
      call_pitch: [
        "$1.2B incremental volume = your current rails will hit ceiling fast",
        "Same auth-SLA in production for two peer BNPLs",
        "Walmart-specific routing patterns we can share",
      ],
      source_quote:
        "we are now the exclusive BNPL provider at checkout for purchases above $200, which adds an estimated $1.2 billion in incremental GMV over the next 12 months",
    },
    {
      vendor_archetype: "Lending operations & servicing",
      vendor_examples: "Peach, Canopy, LoanPro",
      prospect_role: "VP of Lending Operations",
      hook: "International expansion + 120 risk hires = back-office servicing becomes the bottleneck.",
      email: {
        subject: "Q3 UK + Q4 Mexico without doubling ops headcount",
        body: 'Daniel — you\'re hiring 120 risk + collections people while launching UK and Mexico. The servicing layer is where ops costs explode if you don\'t modernize first.\n\nPeach runs multi-jurisdictional servicing for two BNPL platforms; we can lift the per-loan ops cost 30%.\n\n15 min before UK launch locks in your stack?',
      },
      voicemail_script:
        "Hi, Mira from Peach. With UK and Mexico both launching this year, your servicing layer needs to flex. We run multi-jurisdiction for two BNPLs. Would love 15 minutes. Talk soon.",
      call_pitch: [
        "120 net new ops hires gets expensive fast — servicing tech caps the ramp",
        "Multi-jurisdiction servicing live for two peer BNPLs",
        "Cuts per-loan ops cost ~30% in our ROI model for your scale",
      ],
      source_quote:
        "We hired 47 ML engineers and risk analysts in Q1 alone, and we are targeting 120 hires across risk and collections by year-end",
    },
    {
      vendor_archetype: "Core banking & card issuing",
      vendor_examples: "Marqeta, Lithic, Synctera",
      prospect_role: "VP of Card Product",
      hook: "1.4M new Northstream Card users this quarter — card program is a real growth lever.",
      email: {
        subject: "1.4M new card users in Q1 — auth latency check",
        body: 'Mara highlighted "1.4 million new Northstream Card users this quarter alone." That\'s a step-function growth in card volume.\n\nMarqeta processes auth for two of the largest BNPL card programs at sub-150ms p99. If your current issuer can\'t hold latency at this volume, we should talk.\n\n15 min next week?',
      },
      voicemail_script:
        "Hi, Mira from Marqeta. 1.4 million new card users in one quarter is going to stress whatever issuer-processor you're on. We hold sub-150ms p99 at BNPL scale. Quick chat?",
      call_pitch: [
        "Card growth at 1.4M/quarter overruns most legacy processors",
        "Sub-150ms auth p99 in production for two peer BNPL card programs",
        "Migration path: 8 weeks shadow + cutover, no downtime",
      ],
      source_quote:
        "We are also seeing strong adoption of our card product, with 1.4 million new Northstream Card users this quarter alone",
    },
    {
      vendor_archetype: "Treasury & embedded finance",
      vendor_examples: "Modern Treasury, Mercury, Bond",
      prospect_role: "VP of Treasury",
      hook: "Walmart settlement at $1.2B incremental GMV creates real treasury orchestration needs.",
      email: {
        subject: "Walmart settlement orchestration at $1.2B run-rate",
        body: 'Daniel — between Walmart\'s $1.2B incremental GMV and the UK + Mexico expansion, your settlement and treasury orchestration is about to get materially more complex.\n\nModern Treasury handles multi-rail orchestration (RTP, FedNow, ACH, cross-border) for two BNPL clients at your scale.\n\n15 min to map your current state?',
      },
      voicemail_script:
        "Hi Daniel, Mira from Modern Treasury. With Walmart and international, your settlement orchestration is about to get tricky. We do this for two BNPLs your size. Worth 15 minutes? I'll text you.",
      call_pitch: [
        "Walmart settlement scale + UK + Mexico = multi-rail complexity",
        "Live orchestration for two peer BNPLs across RTP, FedNow, ACH, cross-border",
        "Reduces treasury reconciliation labor 40% in our reference",
      ],
      source_quote:
        "we are now the exclusive BNPL provider at checkout for purchases above $200, which adds an estimated $1.2 billion in incremental GMV over the next 12 months",
    },
    {
      vendor_archetype: "Loan capital markets / asset-backed financing",
      vendor_examples: "Setpoint, Cascade",
      prospect_role: "Head of Capital Markets",
      hook: "$7.4B GMV + 31% YoY growth = warehouse + securitization infrastructure becomes a competitive moat.",
      email: {
        subject: "Funding $7.4B at 31% growth — warehouse stack",
        body: 'Mara — $7.4B GMV at 31% growth means your warehouse and securitization ops are running hot. That stack often becomes the cost-of-capital bottleneck for BNPLs at your scale.\n\nSetpoint helps issuers automate borrowing-base reporting and lender ops, freeing 15-20bps off blended cost of funds.\n\nWorth a 15-min look?',
      },
      voicemail_script:
        "Hi, Mira from Setpoint. With $7.4B GMV growing 31%, your warehouse ops are a real cost-of-capital driver. We help BNPLs automate borrowing-base reporting and shave 15-20bps. Quick chat?",
      call_pitch: [
        "31% YoY GMV growth = warehouse complexity grows non-linearly",
        "Borrowing-base automation cuts 15-20bps off blended cost of funds",
        "Live with two peer BNPLs your size",
      ],
      source_quote:
        "GMV grew 31% year-over-year to $7.4 billion, revenue of $740 million",
    },
    {
      vendor_archetype: "RevOps & GTM tooling for fintech",
      vendor_examples: "Hightouch, Default, Common Room",
      prospect_role: "Head of Revenue Operations",
      hook: "120 hire ramp + multi-geo expansion will overwhelm sales/CS data orchestration.",
      email: {
        subject: "Routing 120 new risk hires + UK + Mexico cleanly",
        body: 'Daniel — 120 hires across risk + collections plus UK + Mexico means your customer data and routing logic just got a lot harder.\n\nHightouch makes it possible to operationalize real-time event data into your sales + CS workflows without engineering builds.\n\n15 min to scope?',
      },
      voicemail_script:
        "Hey, Mira from Hightouch. With UK, Mexico, and 120 new risk hires, your operational data routing is about to get messy. We help fintechs at your scale clean it up. Quick demo? I'll text the link.",
      call_pitch: [
        "Multi-geo + ramping headcount = data orchestration debt explodes",
        "Hightouch syncs warehouse data to your CS / sales tools, no engineering",
        "Live deployments at three peer BNPLs",
      ],
      source_quote:
        "we are targeting 120 hires across risk and collections by year-end",
    },
  ],
};

// ============================================================================
// Habor Financial — Q4 FY2025 — Neobank scaling SMB Business Plus
// ============================================================================

export const MOCK_HABOR: Analysis = {
  company: {
    name: "Habor Financial",
    ticker: "HABR",
    period: "Q4 FY2025",
    industry: "Digital banking / neobank",
  },
  summary:
    "Habor is making a $140M bet on SMB Business Plus while replacing its legacy card processor and overhauling identity flows — every infra category is in active vendor evaluation.",
  signals: [
    {
      type: "budget",
      quote:
        "We are committing $140 million of capex this year to that buildout, and we are not building it alone",
      speaker: "Anita Roy",
      speaker_title: "CEO",
      insight:
        "$140M committed for SMB Business Plus — virtual card issuing, multi-rail payouts, treasury balances, AP automation. Vendors across every one of those layers are explicitly invited.",
      urgency: "high",
    },
    {
      type: "pain_point",
      quote:
        "Latency on authorization is averaging 380 milliseconds, which is too slow for the SMB use cases we are designing for. We have an active RFP out and expect to announce a partner in Q2",
      speaker: "Marcus Owens",
      speaker_title: "CFO",
      insight:
        "Active card-issuer RFP with a Q2 decision date. Issuer-processors with sub-150ms p99 SLAs should be in the room this week, not next month.",
      urgency: "high",
    },
    {
      type: "pain_point",
      quote:
        "Our identity verification flow during onboarding is too friction-heavy — we ask 14 questions, request a selfie, and run a credit pull, and the median completion time is over 7 minutes. We're seeing a 22% drop-off in that flow alone",
      speaker: "Talia Brennan",
      speaker_title: "CPO",
      insight:
        "22% onboarding drop-off is the CPO's top priority — they're explicitly evaluating identity orchestration platforms. Massive activation lift waiting in this RFP.",
      urgency: "high",
    },
    {
      type: "hiring",
      quote:
        "we added 312 net new employees in Q4. Of those, 86 went into the compliance, BSA, and financial crimes function. We expect to add another 180 compliance and risk hires in fiscal 2026",
      speaker: "Marcus Owens",
      speaker_title: "CFO",
      insight:
        "180 incoming compliance/risk hires in FY2026 means tooling decisions are being made now. Compliance automation, KYC orchestration, and AML platforms are in the buying window.",
      urgency: "high",
    },
    {
      type: "expansion",
      quote:
        "By the end of fiscal 2026 they will be able to issue virtual cards to employees with spend controls, run multi-rail payouts including RTP and FedNow, hold treasury balances in money market funds inside the same dashboard, and generate AP invoices that auto-reconcile",
      speaker: "Anita Roy",
      speaker_title: "CEO",
      insight:
        "Habor Business Plus product roadmap names six distinct vendor categories — virtual cards, RTP/FedNow rails, money market access, AP automation, reconciliation, spend controls. Each is an opportunity.",
      urgency: "medium",
    },
    {
      type: "partnership",
      quote:
        "we onboard our second sponsor bank relationship and prepare for the OCC examination cycle",
      speaker: "Marcus Owens",
      speaker_title: "CFO",
      insight:
        "Second sponsor bank means re-platforming compliance + reconciliation workflows. KYC orchestration and BSA tooling vendors get a clean integration moment.",
      urgency: "medium",
    },
    {
      type: "product",
      quote:
        "our treasury team is also actively looking at on-chain treasury tooling for our own corporate cash, which is now over $4 billion. We are evaluating two providers there",
      speaker: "Marcus Owens",
      speaker_title: "CFO",
      insight:
        "$4B corporate cash with two on-chain treasury vendors in active eval. Crypto-native treasury platforms have a clear shortlist target.",
      urgency: "medium",
    },
  ],
  leads: [
    {
      vendor_archetype: "Core banking & card issuing",
      vendor_examples: "Marqeta, Lithic, Synctera",
      prospect_role: "VP of Card Platform",
      hook: "Active issuer-processor RFP, Q2 decision; 380ms auth latency is the explicit reason.",
      email: {
        subject: "Q2 issuer RFP — sub-150ms in production",
        body: 'Marcus — caught your "active RFP" note on Q4. 380ms auth latency is exactly where Lithic\'s p99 sits below 120ms in production for two SMB-issuing programs your size.\n\nWe can run a shadow benchmark against your current issuer in 14 days; you keep the data even if we don\'t win.\n\n15 min next week?',
      },
      voicemail_script:
        "Hi Marcus, this is Mira from Lithic. Heard about the Q2 issuer RFP and the 380ms latency on Q4 — we run sub-120ms p99 for two SMB programs your size. Quick chat? I'll text the deck.",
      call_pitch: [
        "Sub-120ms p99 in production today for two peer SMB issuers",
        "14-day shadow benchmark, you keep the data either way",
        "Already integrated with the spend-controls + virtual-card primitives Habor Business Plus needs",
      ],
      source_quote:
        "Latency on authorization is averaging 380 milliseconds, which is too slow for the SMB use cases we are designing for. We have an active RFP out and expect to announce a partner in Q2",
    },
    {
      vendor_archetype: "Identity & compliance",
      vendor_examples: "Persona, Socure, Sumsub",
      prospect_role: "VP of Onboarding / Head of Risk",
      hook: "22% onboarding drop-off; CPO's #1 priority; identity orchestration vendors actively being evaluated.",
      email: {
        subject: "Closing your 22% onboarding drop-off",
        body: 'Talia — your "22% drop-off in that flow alone" comment was the most actionable line of the call. Persona\'s risk-based orchestration cuts identity friction for low-risk applicants and concentrates verification where it matters.\n\nWe lifted onboarding completion 17 points at a peer neobank in 60 days.\n\n15 min before the next sprint locks in?',
      },
      voicemail_script:
        "Hi Talia, Mira from Persona. The 22% onboarding drop-off you flagged — we just lifted completion 17 points at a neobank your size in 60 days. Worth 15 minutes? I'll text the case study.",
      call_pitch: [
        "Risk-based orchestration cuts identity friction for low-risk applicants",
        "+17pt onboarding completion at a peer neobank in 60 days",
        "OCC-friendly audit trail comes for free",
      ],
      source_quote:
        "Our identity verification flow during onboarding is too friction-heavy — we ask 14 questions, request a selfie, and run a credit pull, and the median completion time is over 7 minutes. We're seeing a 22% drop-off in that flow alone",
    },
    {
      vendor_archetype: "Treasury & embedded finance",
      vendor_examples: "Modern Treasury, Mercury, Bond",
      prospect_role: "VP of Treasury / Head of Payments",
      hook: "Multi-rail (RTP, FedNow, ACH) is in the Business Plus roadmap; AP reconciliation is a named capability.",
      email: {
        subject: "Multi-rail + AP recon for Habor Business Plus",
        body: 'Anita named "multi-rail payouts including RTP and FedNow" and "AP invoices that auto-reconcile" as Business Plus pillars. Modern Treasury runs that exact stack — including the reconciliation layer — for two SMB neobanks live today.\n\n15 min to map your current state vs the FY26 target?',
      },
      voicemail_script:
        "Hi, Mira from Modern Treasury. RTP, FedNow, and AP recon for Habor Business Plus — we run that stack for two SMB neobanks live. Want to skip the build? Quick demo.",
      call_pitch: [
        "RTP + FedNow + ACH + cross-border in one orchestration layer",
        "AP auto-reconciliation already in production for two SMB neobanks",
        "Cuts the Business Plus build-out by 6 months",
      ],
      source_quote:
        "By the end of fiscal 2026 they will be able to issue virtual cards to employees with spend controls, run multi-rail payouts including RTP and FedNow, hold treasury balances in money market funds inside the same dashboard, and generate AP invoices that auto-reconcile",
    },
    {
      vendor_archetype: "Payments infrastructure",
      vendor_examples: "Stripe, Adyen, Checkout.com",
      prospect_role: "VP of Payments",
      hook: "$140M Business Plus capex includes payouts infra; growth from $32B deposits at 47% YoY.",
      email: {
        subject: "Payouts rails for the $140M Business Plus build",
        body: 'Anita — the $140M Business Plus commitment includes multi-rail payouts and embedded card spend. Adyen powers this layer for two neobanks at your deposit scale.\n\nWorth 15 minutes to compare your current rails vs the FY26 spec?',
      },
      voicemail_script:
        "Hi, Mira from Adyen. With Business Plus and the $140M commitment, your payments rails math just changed. We power similar layers for two neobanks. Quick chat?",
      call_pitch: [
        "Multi-rail payouts at SMB neobank scale — already live for two peers",
        "Native RTP + FedNow + cross-border in one integration",
        "Auth uplift averages +2.4 pts at your transaction profile",
      ],
      source_quote:
        "We are committing $140 million of capex this year to that buildout, and we are not building it alone",
    },
    {
      vendor_archetype: "Lending operations & servicing",
      vendor_examples: "Peach, Canopy, LoanPro",
      prospect_role: "VP of Lending / Credit Operations",
      hook: "SMB credit + spend controls + AP financing layered onto Business Plus needs servicing infrastructure.",
      email: {
        subject: "Servicing infra under Habor Business Plus credit",
        body: 'Anita — Business Plus implies SMB credit lines + spend-control receivables. Peach runs the servicing + collections back-end for two SMB neobanks live today, including the OCC reporting hooks you\'ll need at your second sponsor bank.\n\n15 min before the FY26 lock-in?',
      },
      voicemail_script:
        "Hi, Mira from Peach. SMB Business Plus implies credit + spend-controls servicing. We run that for two neobanks. Worth 15 minutes? Talk soon.",
      call_pitch: [
        "SMB receivables + spend-control servicing in production at two neobanks",
        "Native OCC reporting and BSA exception handling",
        "Drops per-loan ops cost 30% in our reference at your scale",
      ],
      source_quote:
        "We are committing $140 million of capex this year to that buildout, and we are not building it alone",
    },
    {
      vendor_archetype: "Fraud & risk decisioning",
      vendor_examples: "Sardine, Sift, Alloy",
      prospect_role: "Head of Risk / Fraud",
      hook: "9M customers + new card-issuer + SMB Business Plus = explosion in card-not-present and ACH fraud surface.",
      email: {
        subject: "Fraud surface as Business Plus scales SMB card volume",
        body: 'Marcus — replacing your issuer-processor while ramping Business Plus card volume materially expands your fraud surface. Sardine runs decisioning for two neobanks at your card-volume range.\n\n15 min to walk through the Business Plus risk profile?',
      },
      voicemail_script:
        "Hi Marcus, Mira from Sardine. With the new issuer + Business Plus card growth, fraud surface expands non-linearly. We help neobanks your size. Quick benchmark?",
      call_pitch: [
        "SMB card programs run 2x consumer fraud rate without tuning",
        "Decisioning live at two peer neobanks; rev-positive in 90 days",
        "We integrate with whichever issuer you pick in Q2",
      ],
      source_quote:
        "We currently process card transactions through a single legacy issuer-processor, and the limits of that stack are showing",
    },
    {
      vendor_archetype: "Data connectivity & open banking",
      vendor_examples: "Plaid, MX, Finicity",
      prospect_role: "VP of Underwriting / Credit Decisioning",
      hook: "SMB credit underwriting needs cash-flow + AR/AP data; Business Plus is the entry point.",
      email: {
        subject: "SMB cash-flow underwriting for Business Plus credit",
        body: 'Anita — extending credit through Business Plus needs SMB cash-flow + AR/AP signal. Plaid covers 70% of US SMB bank accounts and pipes into your existing decisioning stack in days.\n\nWorth 15 minutes before underwriting decisions lock in?',
      },
      voicemail_script:
        "Hi, Mira from Plaid. SMB cash-flow + AR/AP data is what Business Plus credit lines run on. We cover 70% of US SMB accounts. Quick demo?",
      call_pitch: [
        "70% US SMB account coverage; native AR/AP feeds",
        "Pipes directly into the underwriting stack you'll need to build",
        "Live at two peer neobanks doing SMB credit",
      ],
      source_quote:
        "Today an SMB customer can hold a deposit account, send ACH, and use a debit card. That is table stakes",
    },
    {
      vendor_archetype: "AI for collections",
      vendor_examples: "Callbook, Cresta, Salient",
      prospect_role: "Head of Collections / Customer Experience",
      hook: "Habor's CX rating dropped 4.8→4.5; collections AI compounds with onboarding fixes.",
      email: {
        subject: "Outbound voice for SMB collections + retention",
        body: 'Talia — fixing onboarding lifts top-of-funnel; outbound voice fixes the bottom. Callbook runs SMB customer outreach (collections, retention, win-back) for two neobanks; we hold rep cost ~1/5th human at scale.\n\n15 min after the onboarding work?',
      },
      voicemail_script:
        "Hi Talia, Mira from Callbook. Fixing onboarding + outbound voice = top-and-bottom of funnel. We do this for two neobanks. Quick chat?",
      call_pitch: [
        "AI voice for SMB collections + retention — 1/5th human cost",
        "Plays well with the Business Plus customer journey",
        "Live in 6 weeks at two peer neobanks",
      ],
      source_quote:
        "Our app store rating dropped from 4.8 to 4.5 last quarter, and we know exactly why",
    },
    {
      vendor_archetype: "Loan capital markets / asset-backed financing",
      vendor_examples: "Setpoint, Cascade",
      prospect_role: "Head of Capital Markets / Treasurer",
      hook: "$32B deposits + SMB credit + on-chain treasury creates real funding-mix complexity.",
      email: {
        subject: "Funding mix for Business Plus SMB credit",
        body: 'Marcus — $32B deposits + SMB credit through Business Plus + on-chain treasury exploration is a non-trivial funding mix. Setpoint automates borrowing-base + lender reporting for two SMB-credit neobanks live today.\n\nWorth 15 minutes?',
      },
      voicemail_script:
        "Hi Marcus, Mira from Setpoint. SMB credit on top of $32B deposits is a real funding mix. We automate the back-end at two neobanks. Quick chat?",
      call_pitch: [
        "Borrowing-base automation + lender ops for SMB credit programs",
        "Live at two SMB-credit neobanks at your scale",
        "Frees ~15bps of blended cost of funds in our reference",
      ],
      source_quote:
        "total deposits reached $32 billion, growth of 47%",
    },
    {
      vendor_archetype: "RevOps & GTM tooling for fintech",
      vendor_examples: "Hightouch, Default, Common Room",
      prospect_role: "Head of Growth / Revenue Operations",
      hook: "9M consumer + 18% SMB revenue + 312 hires in Q4 = data + sales orchestration is breaking.",
      email: {
        subject: "SMB pipeline orchestration as the team triples",
        body: 'Marcus — 312 net hires in Q4, SMB revenue at 18% and ramping, and a $140M product investment landing. Hightouch operationalizes warehouse data into the sales motion without engineering builds.\n\n15 min to see how peer neobanks route SMB pipeline?',
      },
      voicemail_script:
        "Hi, Mira from Hightouch. SMB ramp + 312 new hires = data orchestration debt. We help neobanks your size. Quick demo?",
      call_pitch: [
        "Operationalizes warehouse data into sales/CS without eng work",
        "Live at three peer neobanks routing SMB pipeline",
        "Cuts SMB GTM tooling buildout 60% vs in-house",
      ],
      source_quote:
        "Our SMB segment is now 18% of revenue, up from 11% last year, and that mix is what we are leaning into hardest",
    },
  ],
};

// ============================================================================
// Vellum Card — Q3 FY2026 — Card issuer + embedded payments expansion
// ============================================================================

export const MOCK_VELLUM: Analysis = {
  company: {
    name: "Vellum Card Solutions",
    ticker: "VLLM",
    period: "Q3 FY2026",
    industry: "Card issuing / embedded payments",
  },
  summary:
    "Vellum is investing $52M in a Data Platform while running an active fraud-vendor RFP and hunting a global KYB partner — every layer of their stack has a vendor decision in flight.",
  signals: [
    {
      type: "budget",
      quote:
        "We are spending $52 million this year to fix that. The platform exposes streaming transaction data via Kafka, real-time webhooks, and reverse-ETL connectors to Snowflake, Databricks, and Salesforce",
      speaker: "Jonas Becker",
      speaker_title: "CEO",
      insight:
        "$52M committed for the Vellum Data Platform — Kafka streams, real-time webhooks, reverse-ETL. Data infra and fintech-data vendors have a named integration target with budget already allocated.",
      urgency: "high",
    },
    {
      type: "pain_point",
      quote:
        "the false positive rate on our card-not-present authorizations, which is sitting at 6.1%. That is too high. Every false decline is a frustrated cardholder and lost interchange. We have evaluated four fraud decisioning vendors over the last quarter and expect to formalize a partnership in Q4",
      speaker: "Sara Liu",
      speaker_title: "CFO",
      insight:
        "Active fraud RFP with a Q4 partnership decision, 4 vendors already evaluated. Window to enter the shortlist is closing — vendors with sub-2% FPR claims at issuer scale need to be in the room this week.",
      urgency: "high",
    },
    {
      type: "pain_point",
      quote:
        "We currently use three different KYB providers across our 14 markets, and the operational overhead is real. We are actively looking for a single vendor that can give us global coverage with one integration",
      speaker: "Sara Liu",
      speaker_title: "CFO",
      insight:
        "Explicit consolidation play — Vellum wants to drop from three KYB providers to one. Global-coverage identity vendors have a named opportunity worth multi-year ARR.",
      urgency: "high",
    },
    {
      type: "expansion",
      quote:
        "we are now live in 14 markets, with EMEA processing volumes growing faster than the United States for the second consecutive quarter",
      speaker: "Jonas Becker",
      speaker_title: "CEO",
      insight:
        "EMEA outpacing US growth for two quarters in a row. Localized payments, fraud, and compliance vendors with EMEA depth have an open door right now.",
      urgency: "medium",
    },
    {
      type: "hiring",
      quote:
        "our internal compliance headcount grew from 54 to 88 over the last twelve months",
      speaker: "Sara Liu",
      speaker_title: "CFO",
      insight:
        "63% growth in compliance headcount over a year signals expensive linear scaling. Compliance automation + AML monitoring vendors should pitch a non-linear path.",
      urgency: "medium",
    },
    {
      type: "pain_point",
      quote:
        "We get roughly 1,400 inbound demo requests a month, and the routing logic to match those leads to the right segment AE is the bottleneck. We are evaluating a new revenue orchestration platform to fix that",
      speaker: "Devon Park",
      speaker_title: "CRO",
      insight:
        "1,400 monthly inbound demos with explicit lead-routing pain — RevOps + sales-orchestration vendors have a named RFP with the CRO leading.",
      urgency: "high",
    },
    {
      type: "product",
      quote:
        "Several of our customers are launching pay-in-four products on top of our card rails, and the underwriting decision they need to make at the point of sale requires real-time spending pattern data. Today they cannot get that data fast enough to make a clean decision in under 200 milliseconds",
      speaker: "Jonas Becker",
      speaker_title: "CEO",
      insight:
        "BNPL on top of Vellum's rails needs sub-200ms data access. This is a partnership wedge for real-time data + decisioning vendors targeting Vellum's customer programs.",
      urgency: "medium",
    },
  ],
  leads: [
    {
      vendor_archetype: "Fraud & risk decisioning",
      vendor_examples: "Sardine, Sift, Alloy",
      prospect_role: "Head of Fraud / VP of Risk",
      hook: "6.1% CNP false positive rate; Q4 partnership decision; 4 vendors already in the funnel.",
      email: {
        subject: "6.1% FPR — be in your Q4 shortlist",
        body: 'Sara — your "we have evaluated four fraud decisioning vendors" Q4 partnership note made the call the most actionable signal of the quarter. Sardine just took a peer card issuer from 5.8% to 1.4% CNP FPR in 90 days without raising approval thresholds.\n\nIf the shortlist is still open, 15 min before Q4 lock-in?',
      },
      voicemail_script:
        "Hi Sara, Mira from Sardine. Caught the 6.1% FPR + Q4 partnership note — we cut a peer issuer from 5.8 to 1.4 in 90 days. If the shortlist is still open, 15 minutes? I'll text the deck.",
      call_pitch: [
        "Sub-2% CNP FPR in production at peer card issuers your scale",
        "90-day shadow benchmark before Q4 lock-in",
        "Direct integration path to your Vellum Data Platform feeds",
      ],
      source_quote:
        "the false positive rate on our card-not-present authorizations, which is sitting at 6.1%. That is too high. Every false decline is a frustrated cardholder and lost interchange. We have evaluated four fraud decisioning vendors over the last quarter and expect to formalize a partnership in Q4",
    },
    {
      vendor_archetype: "Identity & compliance",
      vendor_examples: "Persona, Socure, Sumsub",
      prospect_role: "Head of Compliance / KYB",
      hook: "3 KYB providers across 14 markets — explicit consolidation RFP with the CFO.",
      email: {
        subject: "3 KYBs → 1 across 14 markets",
        body: 'Sara — your "single vendor that can give us global coverage with one integration" comment is exactly Sumsub\'s pitch. We provide KYB across all 14 of your live markets, including the EMEA + APAC corridors growing fastest.\n\nWorth 15 min to map your current 3-vendor footprint?',
      },
      voicemail_script:
        "Hi Sara, Mira from Sumsub. The 3-KYB-providers comment — that's our exact pitch. Coverage across all 14 of your markets in one integration. Quick demo? I'll text it.",
      call_pitch: [
        "Single integration, KYB live across all 14 of your markets",
        "EMEA + APAC depth where you're growing fastest",
        "Drops compliance ops cost 35-50% vs 3-vendor sprawl",
      ],
      source_quote:
        "We currently use three different KYB providers across our 14 markets, and the operational overhead is real. We are actively looking for a single vendor that can give us global coverage with one integration",
    },
    {
      vendor_archetype: "Data connectivity & open banking",
      vendor_examples: "Plaid, MX, Finicity",
      prospect_role: "Head of Data Platform",
      hook: "Vellum's customers want sub-200ms data for POS BNPL — Plaid is the partnership wedge.",
      email: {
        subject: "Sub-200ms cash-flow for the BNPL programs on Vellum",
        body: 'Jonas — your "they cannot get that data fast enough to make a clean decision in under 200 milliseconds" callout is the partnership story. Plaid Signal hits the sub-200ms SLA for cash-flow + spend pattern data.\n\nWorth 15 min to scope a co-launch with the BNPL programs riding on Vellum?',
      },
      voicemail_script:
        "Hi Jonas, Mira from Plaid. Your BNPL customer programs need sub-200ms data — that's exactly Plaid Signal. Co-launch wedge? Quick chat.",
      call_pitch: [
        "Sub-200ms cash-flow + spend-pattern data already in production",
        "Drop-in for the BNPL programs on Vellum's rails",
        "Partnership-friendly billing — pay only for activated programs",
      ],
      source_quote:
        "Several of our customers are launching pay-in-four products on top of our card rails, and the underwriting decision they need to make at the point of sale requires real-time spending pattern data. Today they cannot get that data fast enough to make a clean decision in under 200 milliseconds",
    },
    {
      vendor_archetype: "Payments infrastructure",
      vendor_examples: "Stripe, Adyen, Checkout.com",
      prospect_role: "VP of Acquiring / Payments",
      hook: "EMEA volume outpacing US for two quarters; localized acquiring becomes the moat.",
      email: {
        subject: "EMEA acquiring as you outpace US",
        body: 'Jonas — your "EMEA processing volumes growing faster than the United States for the second consecutive quarter" comment is a flag. Adyen runs local-acquiring across all 14 of your markets.\n\nWe lift authorization rates 2-4 pts when issuers consolidate to local acquiring vs cross-border routes.\n\n15 min to map?',
      },
      voicemail_script:
        "Hi Jonas, Mira from Adyen. EMEA outpacing US for two quarters means local acquiring is on the table. We do all 14 of your markets. Quick benchmark?",
      call_pitch: [
        "Local acquiring lifts auth rates 2-4 pts vs cross-border",
        "All 14 of your markets in one integration",
        "Native pay-in-four flow for the BNPL programs riding Vellum",
      ],
      source_quote:
        "we are now live in 14 markets, with EMEA processing volumes growing faster than the United States for the second consecutive quarter",
    },
    {
      vendor_archetype: "RevOps & GTM tooling for fintech",
      vendor_examples: "Hightouch, Default, Common Room",
      prospect_role: "VP of Revenue Operations",
      hook: "1,400 inbound demos/month; CRO has an explicit revenue-orchestration RFP open.",
      email: {
        subject: "1,400 inbound demos/mo — segment routing",
        body: 'Devon — your "1,400 inbound demo requests a month" + "evaluating a new revenue orchestration platform" comment is the cleanest signal of the call. Default does exactly this — real-time segment routing + AE matching from warehouse data.\n\nWorth 15 min before you formalize a vendor?',
      },
      voicemail_script:
        "Hi Devon, Mira from Default. 1,400 demos a month + your routing RFP is our exact playbook. Quick chat? I'll text the deck.",
      call_pitch: [
        "Real-time segment routing from warehouse data, no engineering",
        "Cuts demo-to-AE time from days to seconds at scale",
        "Live with three peer fintech sales orgs at your demo volume",
      ],
      source_quote:
        "We get roughly 1,400 inbound demo requests a month, and the routing logic to match those leads to the right segment AE is the bottleneck. We are evaluating a new revenue orchestration platform to fix that",
    },
    {
      vendor_archetype: "Treasury & embedded finance",
      vendor_examples: "Modern Treasury, Mercury, Bond",
      prospect_role: "VP of Treasury",
      hook: "$94B TPV across 14 markets needs multi-rail settlement orchestration.",
      email: {
        subject: "Multi-rail settlement at $94B TPV",
        body: 'Sara — $94B in TPV across 14 markets is a treasury orchestration problem masquerading as a payments one. Modern Treasury runs multi-rail settlement (RTP, FedNow, SEPA, Faster Payments, PIX) for two card issuers at your scale.\n\n15 min to map your settlement footprint?',
      },
      voicemail_script:
        "Hi Sara, Mira from Modern Treasury. $94B TPV across 14 markets is a settlement orchestration job. We do this for two card issuers your size. Quick demo?",
      call_pitch: [
        "Multi-rail across the 14 markets you operate in today",
        "Live at two card issuers at $50B+ TPV",
        "Auto-reconciliation cuts treasury team labor 40%",
      ],
      source_quote:
        "Vellum processed $94 billion in total payment volume in Q3, up 41% year-over-year",
    },
    {
      vendor_archetype: "AI for collections",
      vendor_examples: "Callbook, Cresta, Salient",
      prospect_role: "VP of Customer Operations",
      hook: "BNPL programs riding Vellum need collections support; voice-AI partnership wedge.",
      email: {
        subject: "Collections layer for BNPL on Vellum's rails",
        body: 'Jonas — the pay-in-four programs riding Vellum will need collections support. Callbook runs AI voice for BNPL recovery — could fit as a Vellum-bundled offering for those customer programs.\n\nWorth 15 min to scope?',
      },
      voicemail_script:
        "Hi Jonas, Mira from Callbook. Your BNPL customer programs will need collections — could be a bundled Vellum offering. Quick chat?",
      call_pitch: [
        "AI voice for BNPL recovery — partnership-friendly bundling",
        "Live at two BNPLs in production",
        "Plays well with the sub-200ms data signal you're building",
      ],
      source_quote:
        "Several of our customers are launching pay-in-four products on top of our card rails",
    },
    {
      vendor_archetype: "Lending operations & servicing",
      vendor_examples: "Peach, Canopy, LoanPro",
      prospect_role: "Head of Customer Programs",
      hook: "BNPL on Vellum needs servicing layer; bundling opportunity.",
      email: {
        subject: "Servicing layer for the BNPL programs on Vellum",
        body: 'Jonas — pay-in-four needs disclosures, payment hierarchies, and dispute workflows. Peach runs that for two BNPLs at the volume your customer programs are targeting; could ship as a Vellum-integrated offering.\n\n15 min?',
      },
      voicemail_script:
        "Hi, Mira from Peach. BNPL on Vellum's rails needs servicing — could be bundled. Quick scope chat?",
      call_pitch: [
        "Disclosures + payment hierarchies + dispute workflows at BNPL scale",
        "Pre-built integration patterns for card-rail BNPL",
        "Saves Vellum's customers 6+ months of build",
      ],
      source_quote:
        "Several of our customers are launching pay-in-four products on top of our card rails",
    },
    {
      vendor_archetype: "Loan capital markets / asset-backed financing",
      vendor_examples: "Setpoint, Cascade",
      prospect_role: "Head of Capital Markets at Customer Programs",
      hook: "BNPLs riding Vellum need warehouse + securitization infra to scale receivables.",
      email: {
        subject: "Warehouse infra for BNPLs on Vellum",
        body: 'Jonas — pay-in-four programs on Vellum will hit a warehouse + lender-ops ceiling fast. Setpoint automates borrowing-base reporting for BNPLs at the customer-program scale you\'re seeing.\n\nCould ship as a Vellum-aware partnership — worth 15 minutes?',
      },
      voicemail_script:
        "Hi, Mira from Setpoint. Your BNPL customer programs will hit the warehouse-ops ceiling fast. We can be a Vellum-bundled partner. Quick chat?",
      call_pitch: [
        "Warehouse + lender-ops automation for BNPLs at $1B+ receivables",
        "Vellum-bundled partnership wedge",
        "Saves 15-20bps off blended cost of funds for customer programs",
      ],
      source_quote:
        "Several of our customers are launching pay-in-four products on top of our card rails",
    },
    {
      vendor_archetype: "Core banking & card issuing",
      vendor_examples: "Marqeta, Lithic, Synctera",
      prospect_role: "Head of Platform Partnerships",
      hook: "Vellum competes here, but partnership wedge exists for niche programs (e.g. crypto cards, expense, payroll).",
      email: {
        subject: "Niche issuer partnership wedge",
        body: 'Jonas — Vellum runs the rails; some niche programs (crypto cards, payroll, expense) have specialty needs that pair well with focused issuer-processors. Lithic could be a complementary offering for the niche customer programs Vellum doesn\'t prioritize.\n\nWorth 15 min to scope?',
      },
      voicemail_script:
        "Hi Jonas, Mira from Lithic. Niche programs (crypto cards, expense) — partnership wedge with Vellum. Quick chat?",
      call_pitch: [
        "Niche-program issuer (crypto, expense, payroll) — non-competitive with Vellum core",
        "Co-sell motion with the Vellum sales team",
        "Saves your customer programs from re-platforming as they scale",
      ],
      source_quote:
        "We added 23 enterprise customers, including three in the top 100 of the Forbes Fintech 50",
    },
  ],
};

// ============================================================================
// Dispatch — pick the right mock based on transcript content
// ============================================================================

/**
 * Sniff the transcript for the company name; return the matching mock.
 * Falls back to the Northstream mock for unrecognized text so the demo flag
 * works even when a user pastes their own transcript.
 */
export function pickMockFor(transcript: string): Analysis {
  const t = transcript.toLowerCase();
  if (t.includes("habor financial") || t.includes("habor business plus")) {
    return MOCK_HABOR;
  }
  if (t.includes("vellum card") || t.includes("vellum data platform")) {
    return MOCK_VELLUM;
  }
  return MOCK_NORTHSTREAM;
}

/** Backwards-compat alias — older callers imported MOCK_ANALYSIS by name. */
export const MOCK_ANALYSIS = MOCK_NORTHSTREAM;
