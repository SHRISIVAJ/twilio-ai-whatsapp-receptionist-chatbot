import { NextRequest, NextResponse } from "next/server";
import { sendWhatsAppMessage, sendTemplateMessage } from "@/lib/twilio";

export async function POST(req: NextRequest) {
  try {
    const { to, message, useTemplate, contentVariables } = await req.json();

    if (!to) {
      return NextResponse.json({ error: "to is required" }, { status: 400 });
    }

    const formattedTo = to.startsWith("whatsapp:") ? to : `whatsapp:${to}`;

    let result;
    if (useTemplate) {
      result = await sendTemplateMessage(formattedTo, contentVariables ?? {});
    } else {
      if (!message) return NextResponse.json({ error: "message is required" }, { status: 400 });
      result = await sendWhatsAppMessage(formattedTo, message);
    }

    return NextResponse.json({ success: true, sid: result.sid });
  } catch (err) {
    console.error("Send error:", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
