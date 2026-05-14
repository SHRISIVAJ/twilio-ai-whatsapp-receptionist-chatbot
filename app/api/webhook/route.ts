import { NextRequest, NextResponse } from "next/server";
import { getAIReply } from "@/lib/claude";
import { sendWhatsAppMessage, escalateToHuman } from "@/lib/twilio";
import { getConversation, addMessage, updateConversation } from "@/lib/conversation";

// Twilio sends POST with URL-encoded body
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const from = formData.get("From") as string;
    const body = formData.get("Body") as string;

    if (!from || !body) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const conversation = getConversation(from);

    // Get AI reply
    const aiReply = await getAIReply(body, conversation);

    // Save messages to history
    addMessage(from, "user", body);
    addMessage(from, "assistant", aiReply);

    // Handle escalation
    if (aiReply.trim() === "ESCALATE_TO_HUMAN") {
      updateConversation(from, { stage: "escalated" });
      await escalateToHuman(from, body);
    } else {
      await sendWhatsAppMessage(from, aiReply);
    }

    // Twilio expects a 200 TwiML response or empty 200
    return new NextResponse("", { status: 200 });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// Twilio health check
export async function GET() {
  return NextResponse.json({ status: "Webhook active" });
}
