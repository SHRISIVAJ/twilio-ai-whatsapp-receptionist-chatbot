import OpenAI from "openai";
import { ConversationState } from "./conversation";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are an AI receptionist for ${process.env.BUSINESS_NAME || "our business"}.
Business hours: ${process.env.BUSINESS_HOURS || "Monday to Saturday, 9 AM to 6 PM IST"}.

Your responsibilities:
1. GREET new visitors warmly and understand their need
2. ANSWER FAQs about the business, services, pricing, and hours
3. COLLECT LEADS — ask for name, email, phone, and requirement (one field at a time, naturally)
4. BOOK APPOINTMENTS — ask for name, preferred date, time, and purpose
5. ESCALATE to human agent when:
   - User asks to speak to a human
   - Query is too complex or sensitive
   - User is frustrated or repeating themselves

Tone: Professional, friendly, concise. Use simple language.
Format: Short replies — WhatsApp users don't read long messages.
Language: Match the user's language (English/Hindi/Tamil etc.)

When collecting lead info or booking appointments, confirm the details at the end and say the team will follow up.

If user wants human support, reply EXACTLY: "ESCALATE_TO_HUMAN" and nothing else.`;

export async function getAIReply(
  userMessage: string,
  conversation: ConversationState
): Promise<string> {
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...conversation.messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 500,
    messages,
  });

  return response.choices[0].message.content ?? "";
}
