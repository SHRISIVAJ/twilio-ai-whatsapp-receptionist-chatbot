---
name: whatsapp-ai-receptionist
description: WhatsApp AI Receptionist demo for a client using Next.js + Twilio + Claude AI
metadata:
  type: project
---

# WhatsApp AI Receptionist

**Stack:** Next.js (TypeScript + Tailwind) + Twilio WhatsApp + Claude claude-sonnet-4-6

**Location:** /Users/shrisiva/whatsapp-ai-receptionist

**Features built:**
- Answer FAQs
- Book Appointments
- Collect Lead Info
- Escalate to Human Agent

**Why:** Client demo for WhatsApp automation. Chose Twilio first for quick setup, with option to migrate to Meta Cloud API for production.

**How to apply:** When adding features, keep conversation memory in lib/conversation.ts. AI logic in lib/claude.ts. Twilio calls in lib/twilio.ts.

**Status:** Project scaffolded, TypeScript clean. Needs .env.local filled with real keys + ngrok for local testing.

**Next steps:**
1. Fill .env.local with real Twilio + Anthropic keys
2. Run `npx ngrok http 3000` to get public URL
3. Set webhook URL in Twilio Sandbox Console
4. Test end-to-end
