export type SignalType =
  | "budget"
  | "hiring"
  | "pain_point"
  | "expansion"
  | "product"
  | "partnership";

export type Urgency = "high" | "medium" | "low";

export interface Signal {
  type: SignalType;
  quote: string;
  speaker: string;
  speaker_title: string;
  insight: string;
  urgency: Urgency;
}

export interface OutboundLead {
  vendor_archetype: string;
  vendor_examples: string;
  prospect_role: string;
  hook: string;
  email: {
    subject: string;
    body: string;
  };
  voicemail_script: string;
  call_pitch: string[];
  source_quote: string;
}

export interface Analysis {
  company: {
    name: string;
    ticker: string;
    period: string;
    industry: string;
  };
  summary: string;
  signals: Signal[];
  leads: OutboundLead[];
}

export interface SampleTranscript {
  id: string;
  label: string;
  company: string;
  ticker: string;
  period: string;
  blurb: string;
  transcript: string;
}
