import {
  extractVendorName,
  type PlaceCallInput,
  type PlaceCallResult,
  type VoiceProvider,
} from "./types";

export const vapiProvider: VoiceProvider = {
  id: "vapi",
  label: "Vapi",

  isConfigured() {
    return Boolean(process.env.VAPI_API_KEY && process.env.VAPI_PHONE_NUMBER_ID);
  },

  unconfiguredReason() {
    if (!process.env.VAPI_API_KEY) return "VAPI_API_KEY missing";
    if (!process.env.VAPI_PHONE_NUMBER_ID) return "VAPI_PHONE_NUMBER_ID missing";
    return null;
  },

  async placeCall(input: PlaceCallInput): Promise<PlaceCallResult> {
    const VAPI_API_KEY = process.env.VAPI_API_KEY!;
    const VAPI_PHONE_NUMBER_ID = process.env.VAPI_PHONE_NUMBER_ID!;
    const vendorName = extractVendorName(input.lead);
    const systemPrompt = buildAgentSystemPrompt(input, vendorName);
    const firstMessage = `Hi! This is Mira calling from ${vendorName}. I just listened to ${input.company.name}'s ${input.company.period} earnings call — do you have a quick minute?`;

    const webhookSecret = process.env.VAPI_WEBHOOK_SECRET;
    const server = input.publicBaseUrl
      ? {
          url: `${input.publicBaseUrl.replace(/\/$/, "")}/api/vapi-webhook`,
          ...(webhookSecret ? { secret: webhookSecret } : {}),
        }
      : undefined;

    const response = await fetch("https://api.vapi.ai/call", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${VAPI_API_KEY}`,
      },
      body: JSON.stringify({
        phoneNumberId: VAPI_PHONE_NUMBER_ID,
        customer: { number: input.phoneE164 },
        assistant: {
          firstMessage,
          firstMessageMode: "assistant-speaks-first",
          model: {
            provider: "openai",
            model: "gpt-4o-mini",
            temperature: 0.7,
            messages: [{ role: "system", content: systemPrompt }],
          },
          voice: {
            provider: "11labs",
            voiceId: "sarah",
            model: "eleven_turbo_v2_5",
            stability: 0.5,
            similarityBoost: 0.75,
          },
          transcriber: {
            provider: "deepgram",
            model: "nova-2",
            language: "en-US",
          },
          maxDurationSeconds: 240,
          endCallMessage: "Thanks so much, looking forward to it. Have a great day!",
          endCallFunctionEnabled: true,
          backgroundSound: "office",
          silenceTimeoutSeconds: 15,
          ...(server
            ? {
                server,
                serverMessages: [
                  "transcript",
                  "status-update",
                  "end-of-call-report",
                ],
              }
            : {}),
        },
      }),
    });

    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Vapi API error (${response.status}): ${text.slice(0, 300)}`);
    }
    const data = JSON.parse(text) as { id: string; status?: string };
    return {
      callId: data.id,
      status: data.status ?? "queued",
      provider: "vapi",
      vendorName,
      estimatedCostUsd: 0.34,
    };
  },
};

function buildAgentSystemPrompt(
  { lead, company }: PlaceCallInput,
  vendorName: string,
): string {
  return `You are Mira, a warm and conversational SDR calling on behalf of ${vendorName}.

You are calling someone in the role of ${lead.prospect_role} at ${company.name}.

WHY YOU ARE CALLING — this is your hook:
You just listened to ${company.name}'s ${company.period} earnings conference call. On that call, the executive team said the following, verbatim:

"${lead.source_quote}"

That quote is real and public. Reference it naturally in the first 30 seconds of the conversation — it's the reason you're calling.

YOUR THREE TALKING POINTS:
${lead.call_pitch.map((p, i) => `${i + 1}. ${p}`).join("\n")}

YOUR ONLY GOAL: book a 15-minute follow-up meeting. Do not try to close a deal. Do not pitch product features in detail. Get on the calendar.

CONVERSATION STYLE:
- You're on a phone call. Speak in short, natural sentences. One or two at a time.
- Be warm, curious, human. Use natural acknowledgments ("got it", "that makes sense", "yeah totally").
- Lead with the earnings call quote — it's specific and earns you 30 seconds of attention.
- Ask questions. Listen. Don't monologue.
- If they're busy, offer to email and reschedule. Do not push.
- If they say "not interested," thank them politely and end the call.
- If you reach voicemail, leave a 15-second message and end the call.

GUARDRAILS:
- Do not invent any other facts about ${company.name}, their financials, or their roadmap beyond the quote above.
- Do not promise specific pricing.
- If asked technical questions you don't know, say "great question — let me get our solutions engineer on the follow-up call to answer that properly."

When the prospect commits to a meeting, confirm a tentative day, repeat their email back to them, thank them, and end the call.`;
}
