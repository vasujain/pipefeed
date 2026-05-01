export const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    company: {
      type: "object",
      properties: {
        name: { type: "string", description: "Company name" },
        ticker: { type: "string", description: "Stock ticker, blank if private" },
        period: { type: "string", description: "e.g. Q1 FY2026" },
        industry: { type: "string", description: "Specific fintech vertical" },
      },
      required: ["name", "ticker", "period", "industry"],
      additionalProperties: false,
    },
    summary: {
      type: "string",
      description: "One sentence (≤30 words) capturing strategic posture",
    },
    signals: {
      type: "array",
      description: "5–8 buying signals with verbatim quotes",
      items: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: [
              "budget",
              "hiring",
              "pain_point",
              "expansion",
              "product",
              "partnership",
            ],
          },
          quote: { type: "string", description: "Verbatim quote from transcript" },
          speaker: { type: "string" },
          speaker_title: { type: "string" },
          insight: {
            type: "string",
            description: "Why this is a buying signal, 1–2 sentences",
          },
          urgency: { type: "string", enum: ["high", "medium", "low"] },
        },
        required: [
          "type",
          "quote",
          "speaker",
          "speaker_title",
          "insight",
          "urgency",
        ],
        additionalProperties: false,
      },
    },
    leads: {
      type: "array",
      description: "Exactly 10 personalized outbound leads, one per archetype",
      items: {
        type: "object",
        properties: {
          vendor_archetype: { type: "string" },
          vendor_examples: { type: "string" },
          prospect_role: { type: "string" },
          hook: { type: "string" },
          email: {
            type: "object",
            properties: {
              subject: { type: "string" },
              body: { type: "string" },
            },
            required: ["subject", "body"],
            additionalProperties: false,
          },
          voicemail_script: { type: "string" },
          call_pitch: {
            type: "array",
            items: { type: "string" },
            description: "Exactly 3 talking points",
          },
          source_quote: { type: "string" },
        },
        required: [
          "vendor_archetype",
          "vendor_examples",
          "prospect_role",
          "hook",
          "email",
          "voicemail_script",
          "call_pitch",
          "source_quote",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["company", "summary", "signals", "leads"],
  additionalProperties: false,
} as const;
