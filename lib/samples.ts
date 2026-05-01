import type { SampleTranscript } from "./types";

export const SAMPLE_TRANSCRIPTS: SampleTranscript[] = [
  {
    id: "northstream-bnpl",
    label: "Northstream Pay (BNPL)",
    company: "Northstream Pay, Inc.",
    ticker: "NSPY",
    period: "Q1 FY2026",
    blurb:
      "BNPL/lending platform — heavy AI-collections investment, fraud pain, international expansion. Most signal-rich for collections/risk vendors.",
    transcript: `Northstream Pay, Inc. — Q1 FY2026 Earnings Conference Call
April 15, 2026 — 5:00 PM ET

OPERATOR
Good afternoon, and welcome to Northstream Pay's first quarter fiscal 2026 earnings conference call. Today's speakers are Mara Levin, Founder and CEO; Daniel Choi, COO and CFO; and Priya Nair, SVP of Investor Relations.

PRIYA NAIR — SVP Investor Relations
Thanks operator. Statements made on today's call may include forward-looking statements subject to risks outlined in our 10-Q. With that, I'll turn it over to Mara.

MARA LEVIN — CEO
Thanks Priya. Q1 was the strongest quarter in our history. GMV grew 31% year-over-year to $7.4 billion, revenue of $740 million, and active consumers reached 22 million. But the number I am most proud of is our 90-plus delinquency rate, which dropped to 2.1% — the lowest in our history.

That number isn't an accident. We've spent the last 18 months overhauling how we collect. Every borrower who falls behind now gets reached by an AI agent within four hours of becoming delinquent. The agent listens, understands their situation, and offers personalized resolution paths before a human ever picks up the phone. We've found that 67% of our delinquent borrowers self-cure when contacted within that four-hour window with the right offer. The combination of speed and empathy at scale is the unlock.

We are doubling down. This year we are investing $85 million in our risk and collections technology stack, with a particular focus on what we call borrower understanding — using conversation AI to surface signals that traditional underwriting models miss. Why a borrower is late often matters more than the fact that they are late.

DANIEL CHOI — COO and CFO
Building on Mara's points: our cost-to-collect dropped 38% year-over-year. We hired 47 ML engineers and risk analysts in Q1 alone, and we are targeting 120 hires across risk and collections by year-end. Our compliance team is also expanding aggressively as we navigate the new state-level regulations on debt collection that came online in 11 states this year.

On the partnership front, we are particularly excited about the new Walmart relationship. We are now the exclusive BNPL provider at checkout for purchases above $200, which adds an estimated $1.2 billion in incremental GMV over the next 12 months. We are also seeing strong adoption of our card product, with 1.4 million new Northstream Card users this quarter alone.

A challenge worth flagging: we continue to see fraud attempts on our origination flow scaling faster than our underwriting velocity. We deflected $84 million in attempted fraud in Q1, but our false positive rate is still around 4.2%, meaning legitimate borrowers are getting blocked at checkout. We are actively evaluating new fraud decisioning vendors to bring that number down.

ANALYST — Jamie Patel, Wells Fargo
On the AI collections platform — is that a build or a buy?

MARA LEVIN
Mostly build, but we partner where the specialized expertise is real. Our voice and conversation AI stack is in-house, but we work with several vendors on the borrower data enrichment side. As we scale internationally — we are launching in the United Kingdom in Q3 and Mexico in Q4 — we will likely look at regional partners who understand local repayment culture. The collections playbook does not translate one-to-one across markets.

ANALYST — Robin Singh, Goldman Sachs
What's the biggest constraint right now on the lending side?

DANIEL CHOI
Honestly, it's data infrastructure. We're ingesting cash flow data from Plaid for about 60% of our applicants, but the remaining 40% — typically thin-file or recently immigrated — are where we lose the most to false declines. We're piloting two alternative data providers this quarter to close that gap, and we expect to make a vendor decision by Q3.

OPERATOR
Thank you for joining us today. This concludes the call.`,
  },
  {
    id: "habor-neobank",
    label: "Habor Financial (Neobank)",
    company: "Habor Financial",
    ticker: "HABR",
    period: "Q4 FY2025",
    blurb:
      "Digital bank scaling consumer + SMB. Big card issuing investment, treasury push, compliance hiring spree.",
    transcript: `Habor Financial — Q4 FY2025 Earnings Conference Call
February 28, 2026 — 4:30 PM ET

OPERATOR
Welcome to Habor Financial's fourth quarter fiscal 2025 earnings call. On the line today are Anita Roy, CEO; Marcus Owens, CFO; and Talia Brennan, Chief Product Officer.

ANITA ROY — CEO
Thank you. Fiscal 2025 was a year of inflection. We crossed 9 million primary banking customers — up from 6.1 million a year ago — and total deposits reached $32 billion, growth of 47%. Our SMB segment is now 18% of revenue, up from 11% last year, and that mix is what we are leaning into hardest.

The strategic priority for fiscal 2026 is what we are calling Habor Business Plus. Today an SMB customer can hold a deposit account, send ACH, and use a debit card. That is table stakes. By the end of fiscal 2026 they will be able to issue virtual cards to employees with spend controls, run multi-rail payouts including RTP and FedNow, hold treasury balances in money market funds inside the same dashboard, and generate AP invoices that auto-reconcile. We are committing $140 million of capex this year to that buildout, and we are not building it alone.

MARCUS OWENS — CFO
On hiring: we added 312 net new employees in Q4. Of those, 86 went into the compliance, BSA, and financial crimes function. We expect to add another 180 compliance and risk hires in fiscal 2026 as we onboard our second sponsor bank relationship and prepare for the OCC examination cycle. The cost of compliance has roughly doubled per active customer over the last 18 months — that's the honest reality of operating a chartered-equivalent product at our scale.

Card issuing is the largest single platform decision we are making this year. We currently process card transactions through a single legacy issuer-processor, and the limits of that stack are showing. Latency on authorization is averaging 380 milliseconds, which is too slow for the SMB use cases we are designing for. We have an active RFP out and expect to announce a partner in Q2.

TALIA BRENNAN — CPO
A quick word on customer experience. Our app store rating dropped from 4.8 to 4.5 last quarter, and we know exactly why. Our identity verification flow during onboarding is too friction-heavy — we ask 14 questions, request a selfie, and run a credit pull, and the median completion time is over 7 minutes. We're seeing a 22% drop-off in that flow alone. Fixing this is my top priority. We are evaluating identity orchestration platforms that let us match the level of verification to the risk of the account, instead of running every applicant through the same heavy flow.

ANALYST — Lily Wong, JPMorgan
What's your view on stablecoin-based settlement?

ANITA ROY
We're watching it closely but we are not first movers. Our SMB customers care more about predictable next-day ACH than they do about settlement speed measured in seconds. That said, our cross-border product roadmap for fiscal 2027 will almost certainly include stablecoin rails, and we have a small team — six engineers — exploring partnerships with stablecoin issuers and orchestration providers today.

MARCUS OWENS
I'd add — our treasury team is also actively looking at on-chain treasury tooling for our own corporate cash, which is now over $4 billion. We are evaluating two providers there.

OPERATOR
That concludes today's call.`,
  },
  {
    id: "vellum-issuer",
    label: "Vellum Card (Issuer/Payments)",
    company: "Vellum Card Solutions",
    ticker: "VLLM",
    period: "Q3 FY2026",
    blurb:
      "Card issuing & embedded payments. International rollout, fraud false positives, building data platform.",
    transcript: `Vellum Card Solutions — Q3 FY2026 Earnings Conference Call
March 7, 2026 — 5:00 PM ET

OPERATOR
Welcome to Vellum Card Solutions' third quarter earnings conference call. On the line today: Jonas Becker, CEO; Sara Liu, CFO; and Devon Park, Chief Revenue Officer.

JONAS BECKER — CEO
Thanks everyone. Vellum processed $94 billion in total payment volume in Q3, up 41% year-over-year. We added 23 enterprise customers, including three in the top 100 of the Forbes Fintech 50. The headline I want to lead with is geographic: we are now live in 14 markets, with EMEA processing volumes growing faster than the United States for the second consecutive quarter.

Our biggest investment area for the back half of 2026 is the Vellum Data Platform. Our customers — fintechs and embedded finance programs — keep telling us the same thing: card transaction data sitting in our system is some of the most valuable real-time signal in their stack, but they cannot operationalize it. They cannot route it to their fraud system, their CRM, their data warehouse, or their growth analytics tool without three months of engineering work. We are spending $52 million this year to fix that. The platform exposes streaming transaction data via Kafka, real-time webhooks, and reverse-ETL connectors to Snowflake, Databricks, and Salesforce. We expect general availability in Q1 fiscal 2027.

SARA LIU — CFO
On the cost side — we recorded $11 million in fraud losses this quarter, against $94 billion in volume, so the absolute number remains very low. The challenge is the false positive rate on our card-not-present authorizations, which is sitting at 6.1%. That is too high. Every false decline is a frustrated cardholder and lost interchange. We have evaluated four fraud decisioning vendors over the last quarter and expect to formalize a partnership in Q4.

We also continue to invest in our compliance and AML stack. The expansion into the United Kingdom and Singapore brought an additional 19 regulatory reporting obligations this year alone, and our internal compliance headcount grew from 54 to 88 over the last twelve months.

DEVON PARK — CRO
On the GTM front: we have grown our sales organization from 47 quota carriers a year ago to 102 today, and our average sales cycle for enterprise programs has come down from 9 months to 6.5 months. The biggest unlock has been a tighter integration between our solutions engineering team and our sales team — we hired a head of revenue operations from Stripe in February to drive that. One thing we are still working on: lead routing. We get roughly 1,400 inbound demo requests a month, and the routing logic to match those leads to the right segment AE is the bottleneck. We are evaluating a new revenue orchestration platform to fix that.

ANALYST — Peter Volz, Morgan Stanley
What's your read on the embedded BNPL space — are you seeing your fintech customers push into installment lending?

JONAS BECKER
Yes, and that's actually one of the use cases driving our data platform investment. Several of our customers are launching pay-in-four products on top of our card rails, and the underwriting decision they need to make at the point of sale requires real-time spending pattern data. Today they cannot get that data fast enough to make a clean decision in under 200 milliseconds, which is the SLA point-of-sale lending requires.

ANALYST — Helen Krause, BofA
On the international expansion — what's the biggest blocker?

SARA LIU
Local know-your-business workflows. Each market has different beneficial ownership requirements, different sanctions screening obligations, and different document standards. We currently use three different KYB providers across our 14 markets, and the operational overhead is real. We are actively looking for a single vendor that can give us global coverage with one integration.

OPERATOR
Thank you. This concludes the call.`,
  },
];

export function getSampleById(id: string): SampleTranscript | undefined {
  return SAMPLE_TRANSCRIPTS.find((s) => s.id === id);
}
