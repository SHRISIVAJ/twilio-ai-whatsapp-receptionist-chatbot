import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const authToken = process.env.TWILIO_AUTH_TOKEN!;
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER!;
const humanAgentNumber = process.env.HUMAN_AGENT_NUMBER!;
const contentSid = process.env.TWILIO_CONTENT_SID;

const client = twilio(accountSid, authToken);

// Send a plain text reply (used by AI responses)
export async function sendWhatsAppMessage(to: string, body: string) {
  return client.messages.create({
    from: fromNumber,
    to,
    body,
  });
}

// Send a template message using ContentSid (used for first outbound / proactive messages)
export async function sendTemplateMessage(
  to: string,
  contentVariables: Record<string, string> = {}
) {
  return client.messages.create({
    from: fromNumber,
    to,
    contentSid: contentSid!,
    contentVariables: JSON.stringify(contentVariables),
  });
}

export async function escalateToHuman(from: string, userMessage: string) {
  // Notify the human agent
  await client.messages.create({
    from: fromNumber,
    to: humanAgentNumber,
    body: `🚨 *Escalation Request*\nFrom: ${from}\nLast message: "${userMessage}"\n\nPlease follow up with this customer.`,
  });

  // Tell the user
  return sendWhatsAppMessage(
    from,
    "I'm connecting you with our team right now. A human agent will reach out to you shortly. Thank you for your patience! 🙏"
  );
}

export function validateTwilioSignature(
  signature: string,
  url: string,
  params: Record<string, string>
): boolean {
  return twilio.validateRequest(
    process.env.TWILIO_AUTH_TOKEN!,
    signature,
    url,
    params
  );
}
